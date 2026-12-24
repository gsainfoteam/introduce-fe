import assert from "node:assert/strict";
import { generateKeyPairSync, timingSafeEqual, verify } from "node:crypto";
import test from "node:test";

import { onRequest } from "../functions/api/publish-bylaws.ts";

Object.assign(crypto.subtle, { timingSafeEqual });
const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const env = {
  BYLAWS_WEBHOOK_SECRET: "a".repeat(64),
  BYLAWS_APP_PRIVATE_KEY: privateKey
    .export({ format: "der", type: "pkcs8" })
    .toString("base64"),
};
function request(secret?: string) {
  return new Request("https://example.org/api/publish-bylaws", {
    method: "POST",
    headers: secret ? { "X-Bylaws-Secret": secret } : {},
    body: JSON.stringify({ ref: "other", inputs: { requested_at: "2099" } }),
  });
}

test("설정 누락, 잘못된 메서드, 인증 실패 시 GitHub 요청을 보내지 않는다", async (t) => {
  const outbound = t.mock.method(globalThis, "fetch", async () =>
    Response.error(),
  );
  assert.equal((await onRequest({ request: request(), env: {} })).status, 503);
  assert.equal(
    (await onRequest({ request: new Request("https://example.org"), env }))
      .status,
    405,
  );
  for (const key of [undefined, "short", "x".repeat(64)]) {
    assert.equal((await onRequest({ request: request(key), env })).status, 403);
  }
  assert.equal(outbound.mock.callCount(), 0);
});

test("인증된 요청은 고정된 세칙 워크플로만 실행하며 외부 입력을 전달하지 않는다", async (t) => {
  const outbound = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ token: "dispatch-test" }),
  );
  const result = await onRequest({
    request: request(env.BYLAWS_WEBHOOK_SECRET),
    env,
  });
  assert.equal(result.status, 202);
  assert.equal(outbound.mock.callCount(), 2);
  const [authUrl, auth] = outbound.mock.calls[0].arguments;
  assert.equal(
    authUrl,
    "https://api.github.com/app/installations/196455924/access_tokens",
  );
  assert(auth && typeof auth.body === "string");
  assert.equal(auth.redirect, "manual");
  assert.deepEqual(JSON.parse(auth.body), {
    repositories: ["introduce-fe"],
    permissions: { actions: "write" },
  });
  const jwt = new Headers(auth.headers).get("Authorization");
  assert(jwt && jwt.startsWith("Bearer "));
  const [header, claims, signature] = jwt.slice(7).split(".");
  assert(
    verify(
      "RSA-SHA256",
      Buffer.from(header + "." + claims),
      publicKey,
      Buffer.from(signature, "base64url"),
    ),
  );
  const { iss, iat, exp } = JSON.parse(
    Buffer.from(claims, "base64url").toString(),
  );
  assert.equal(iss, "Iv23liOkUmu2P49uI3e6");
  const now = Math.floor(Date.now() / 1000);
  assert(iat <= now && exp > now && exp - iat <= 600);
  assert(!JSON.stringify(auth).includes(env.BYLAWS_APP_PRIVATE_KEY));
  const [url, init] = outbound.mock.calls[1].arguments;
  assert.equal(
    url,
    "https://api.github.com/repos/gsainfoteam/introduce-fe/actions/workflows/sync-bylaws.yml/dispatches",
  );
  assert(init && typeof init.body === "string");
  assert.equal(init.method, "POST");
  assert.equal(
    new Headers(init.headers).get("Authorization"),
    "Bearer dispatch-test",
  );
  assert.equal(init.redirect, "manual");
  const payload = JSON.parse(init.body);
  assert.equal(payload.ref, "master");
  assert.equal(
    new Date(payload.inputs.requested_at).toISOString(),
    payload.inputs.requested_at,
  );
  assert.ok(Date.parse(payload.inputs.requested_at) <= Date.now());
  assert.ok(!JSON.stringify(init).includes(env.BYLAWS_WEBHOOK_SECRET));
});

test("GitHub 오류 응답은 노출하지 않고 실패로 전달한다", async (t) => {
  const calls = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("internal", { status: 403 }),
  );
  const result = await onRequest({
    request: request(env.BYLAWS_WEBHOOK_SECRET),
    env,
  });
  assert.equal(calls.mock.callCount(), 1);
  assert.equal(result.status, 502);
  assert.equal(await result.text(), "");
});

test("만료된 개인 토큰에 의존하지 않고 요청마다 새 설치 토큰을 쓴다", async (t) => {
  let count = 0;
  const calls = t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.endsWith("/access_tokens"))
      return Response.json({ token: "temporary-" + ++count });
    return new Response(null, { status: count === 1 ? 204 : 403 });
  });
  for (const status of [202, 502]) {
    const res = await onRequest({
      request: request(env.BYLAWS_WEBHOOK_SECRET),
      env,
    });
    assert.equal(res.status, status);
    const [, options] = calls.mock.calls[count * 2 - 1].arguments;
    assert.equal(
      new Headers(options?.headers).get("Authorization"),
      "Bearer temporary-" + count,
    );
  }
  assert.equal(count, 2);
});

test("GitHub 리디렉션에 인증 정보를 전달하지 않는다", async (t) => {
  const calls = t.mock.method(globalThis, "fetch", async () =>
    Response.redirect("https://example.org/redirect", 307),
  );
  const result = await onRequest({
    request: request(env.BYLAWS_WEBHOOK_SECRET),
    env,
  });
  assert.equal(result.status, 502);
  assert.equal(calls.mock.callCount(), 1);
  assert.equal(calls.mock.calls[0].arguments[1]?.redirect, "manual");
});
