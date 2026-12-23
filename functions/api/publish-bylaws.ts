type Context = {
  request: Request;
  env: {
    BYLAWS_WEBHOOK_SECRET?: string;
    BYLAWS_DISPATCH_TOKEN?: string;
  };
};

const workflow =
  "https://api.github.com/repos/gsainfoteam/introduce-fe/actions/workflows/sync-bylaws.yml/dispatches";

export async function onRequest({ request, env }: Context) {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  }

  const { BYLAWS_WEBHOOK_SECRET: secret, BYLAWS_DISPATCH_TOKEN: token } = env;
  if (!secret || secret.length < 32 || !token) {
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
    const response = await fetch(workflow, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
        "User-Agent": "infoteam-bylaws",
        "X-GitHub-Api-Version": "2026-03-10",
      },
      body: JSON.stringify({
        ref: "master",
        inputs: { requested_at: new Date().toISOString() },
      }),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (response.ok) return new Response(null, { status: 202 });
    console.error("Bylaws dispatch failed", response.status);
  } catch {
    console.error("Bylaws dispatch unavailable");
  }
  return new Response(null, { status: 502 });
}
