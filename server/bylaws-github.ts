// Public identifiers of the organization-owned app installed on introduce-fe.
const clientId = "Iv23liOkUmu2P49uI3e6";
const installationId = 196455924;

function base64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}

async function appJWT(privateKey: string) {
  const encoder = new TextEncoder();
  const encode = (data: object) =>
    base64url(encoder.encode(JSON.stringify(data)));
  const now = Math.floor(Date.now() / 1000);
  const header = encode({ alg: "RS256", typ: "JWT" });
  const claims = encode({ iss: clientId, iat: now - 60, exp: now + 300 });
  const message = header + "." + claims;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    Uint8Array.from(atob(privateKey), (c) => c.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    encoder.encode(message),
  );
  return message + "." + base64url(new Uint8Array(signature));
}

async function post(path: string, token: string, body: object) {
  const response = await fetch("https://api.github.com" + path, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "User-Agent": "infoteam-bylaws",
      "X-GitHub-Api-Version": "2026-03-10",
    },
    body: JSON.stringify(body),
    // Workers supports manual redirects. The response.ok check rejects 3xx.
    redirect: "manual",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok)
    throw new Error("GitHub request failed: " + response.status);
  return response;
}

export async function installationToken(privateKey: string) {
  const response = await post(
    "/app/installations/" + installationId + "/access_tokens",
    await appJWT(privateKey),
    { repositories: ["introduce-fe"], permissions: { actions: "write" } },
  );
  const { token } = (await response.json()) as { token?: unknown };
  if (typeof token !== "string" || !token)
    throw new Error("Missing installation token");
  return token;
}

export async function dispatchBylaws(privateKey: string) {
  const requestedAt = new Date().toISOString();
  const token = await installationToken(privateKey);
  await post(
    "/repos/gsainfoteam/introduce-fe/actions/workflows/sync-bylaws.yml/dispatches",
    token,
    { ref: "master", inputs: { requested_at: requestedAt } },
  );
}
