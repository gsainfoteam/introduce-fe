import assert from "node:assert/strict";
import { timingSafeEqual } from "node:crypto";
import test from "node:test";

import { onRequest } from "../functions/api/publish-bylaws.ts";

Object.assign(crypto.subtle, { timingSafeEqual });
const env = {
  BYLAWS_WEBHOOK_SECRET: "a".repeat(64),
  BYLAWS_DISPATCH_TOKEN: "dispatch-test",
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
    Response.json({ id: 1 }),
  );
  const result = await onRequest({
    request: request(env.BYLAWS_WEBHOOK_SECRET),
    env,
  });
  assert.equal(result.status, 202);
  assert.equal(outbound.mock.callCount(), 1);
  const [url, init] = outbound.mock.calls[0].arguments;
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
  assert.equal(init.redirect, "error");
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
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("internal", { status: 403 }),
  );
  const result = await onRequest({
    request: request(env.BYLAWS_WEBHOOK_SECRET),
    env,
  });
  assert.equal(result.status, 502);
  assert.equal(await result.text(), "");
});
