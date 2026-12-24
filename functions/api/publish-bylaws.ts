import { dispatchBylaws } from "../../server/bylaws-github.ts";

type Context = {
  request: Request;
  env: {
    BYLAWS_WEBHOOK_SECRET?: string;
    BYLAWS_APP_PRIVATE_KEY?: string;
  };
};

export async function onRequest({ request, env }: Context) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  const { BYLAWS_WEBHOOK_SECRET: secret, BYLAWS_APP_PRIVATE_KEY: privateKey } =
    env;
  if (!secret || secret.length < 32 || !privateKey) {
    return new Response(null, { status: 503 });
  }
  const encoder = new TextEncoder();
  const expected = encoder.encode(secret);
  const supplied = encoder.encode(request.headers.get("X-Bylaws-Secret") ?? "");
  // Cloudflare Workers extends SubtleCrypto with a constant-time comparison.
  const subtle = crypto.subtle as SubtleCrypto & {
    timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean;
  };
  if (
    expected.length !== supplied.length ||
    !subtle.timingSafeEqual(expected, supplied)
  ) {
    return new Response(null, { status: 403 });
  }

  // Never forward the webhook payload or let it choose the branch or workflow.
  try {
    await dispatchBylaws(privateKey);
    return new Response(null, { status: 202 });
  } catch {
    console.error("Bylaws dispatch unavailable");
    return new Response(null, { status: 502 });
  }
}
