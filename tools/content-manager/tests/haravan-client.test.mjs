import assert from "node:assert/strict";
import test from "node:test";

import {
  HaravanClient,
  RateLimiter,
  createSessionTokenProvider,
  readHaravanTokenFromEnvironment,
} from "../mcp/haravan-client.mjs";
import { jsonResponse } from "./helpers.mjs";

const immediateLimiter = { acquire: async () => {}, observe: () => {} };

test("rate limiter spaces requests to an average maximum of three per second", async () => {
  let now = 0;
  const sleeps = [];
  const limiter = new RateLimiter({
    maxPerSecond: 3,
    now: () => now,
    sleep: async (milliseconds) => {
      sleeps.push(milliseconds);
      now += milliseconds;
    },
  });

  await limiter.acquire();
  await limiter.acquire();
  await limiter.acquire();
  await limiter.acquire();
  assert.deepEqual(sleeps, [334, 334, 334]);
});

test("session token provider reads once per batch and clears on refresh", async () => {
  const temporaryTokens = ["temporary-token-a", "temporary-token-b"];
  let tokenIndex = 0;
  let readCount = 0;
  const provider = createSessionTokenProvider({
    environmentProvider: async () => {
      readCount += 1;
      return temporaryTokens[tokenIndex];
    },
  });

  assert.equal(await provider.getToken(), "temporary-token-a");
  assert.equal(await provider.getToken(), "temporary-token-a");
  assert.equal(readCount, 1);

  provider.clear();
  tokenIndex = 1;
  assert.equal(await provider.getToken(), "temporary-token-b");
  assert.equal(readCount, 2);
});

test("token resolver prefers the refreshed Windows user token", async () => {
  let registryRead = false;
  const token = await readHaravanTokenFromEnvironment({
    platform: "win32",
    processEnvironmentProvider: () => "process-token",
    execute: async () => {
      registryRead = true;
      return { stdout: "    HARAVAN_ACCESS_TOKEN    REG_SZ    registry-token\r\n" };
    },
  });

  assert.equal(token, "registry-token");
  assert.equal(registryRead, true);
});

test("token resolver falls back to the process token when the registry is unavailable", async () => {
  const token = await readHaravanTokenFromEnvironment({
    platform: "win32",
    processEnvironmentProvider: () => "process-token",
    execute: async () => { throw new Error("registry unavailable"); },
  });

  assert.equal(token, "process-token");
});

test("token resolver reads the Windows user environment without restarting Codex", async () => {
  const token = await readHaravanTokenFromEnvironment({
    platform: "win32",
    processEnvironmentProvider: () => "",
    execute: async (command, args) => {
      assert.equal(command, "reg.exe");
      assert.deepEqual(args, ["query", "HKCU\\Environment", "/v", "HARAVAN_ACCESS_TOKEN"]);
      return { stdout: "    HARAVAN_ACCESS_TOKEN    REG_SZ    registry-token\r\n" };
    },
  });

  assert.equal(token, "registry-token");
});

test("token resolver returns empty when no local value exists", async () => {
  assert.equal(await readHaravanTokenFromEnvironment({
    platform: "linux",
    processEnvironmentProvider: () => "",
  }), "");
  assert.equal(await readHaravanTokenFromEnvironment({
    platform: "win32",
    processEnvironmentProvider: () => "",
    execute: async () => { throw new Error("not found"); },
  }), "");
});

test("client retries 429 using Retry-After and observes Haravan call limits", async () => {
  let requestCount = 0;
  const sleeps = [];
  const observed = [];
  const client = new HaravanClient({
    tokenProvider: () => "secret-token",
    rateLimiter: { acquire: async () => {}, observe: (headers) => observed.push(headers.get("x-haravan-api-call-limit")) },
    sleep: async (milliseconds) => sleeps.push(milliseconds),
    fetch: async () => {
      requestCount += 1;
      if (requestCount === 1) {
        return jsonResponse(429, { errors: "Slow down" }, {
          "retry-after": "0.25",
          "x-haravan-api-call-limit": "79/80",
        });
      }
      return jsonResponse(200, { shop: { id: 1 } }, { "x-haravan-api-call-limit": "40/80" });
    },
  });

  const response = await client.get("/com/shop.json");
  assert.equal(response.status, 200);
  assert.equal(requestCount, 2);
  assert.deepEqual(sleeps, [250]);
  assert.deepEqual(observed, ["79/80", "40/80"]);
});

test("client classifies 401, 403, and 422 without exposing credentials", async () => {
  for (const status of [401, 403]) {
    const client = new HaravanClient({
      tokenProvider: () => "top-secret-token",
      rateLimiter: immediateLimiter,
      fetch: async () => jsonResponse(status, { error: "Invalid Bearer top-secret-token" }),
    });
    await assert.rejects(
      () => client.get("/com/shop.json"),
      (error) => error.code === "HARAVAN_AUTH_ERROR" && !error.message.includes("top-secret-token"),
    );
  }

  const validationClient = new HaravanClient({
    tokenProvider: () => "top-secret-token",
    rateLimiter: immediateLimiter,
    fetch: async () => jsonResponse(422, { errors: { handle: ["has already been taken"] } }),
  });
  await assert.rejects(
    () => validationClient.post("/com/products.json", { product: {} }),
    (error) => error.code === "HARAVAN_VALIDATION_ERROR" && error.status === 422,
  );
});

test("authentication failure clears an in-memory token", async () => {
  let clearCount = 0;
  const client = new HaravanClient({
    tokenProvider: {
      getToken: async () => "temporary-token",
      clear: () => { clearCount += 1; },
    },
    rateLimiter: immediateLimiter,
    fetch: async () => jsonResponse(401, { error: "Unauthorized" }),
  });

  await assert.rejects(() => client.get("/com/shop.json"), /Unauthorized/);
  assert.equal(clearCount, 1);
});

test("client reports timeout and redacts network error secrets", async () => {
  const timeoutClient = new HaravanClient({
    tokenProvider: () => "secret-token",
    rateLimiter: immediateLimiter,
    timeoutMs: 5,
    fetch: async (_url, options) => new Promise((_resolve, reject) => {
      options.signal.addEventListener("abort", () => {
        const error = new Error("aborted");
        error.name = "AbortError";
        reject(error);
      });
    }),
  });
  await assert.rejects(() => timeoutClient.post("/com/products.json", {}), /timed out/);

  const networkClient = new HaravanClient({
    tokenProvider: () => "secret-token",
    rateLimiter: immediateLimiter,
    fetch: async () => {
      throw new Error("Bearer secret-token failed");
    },
  });
  await assert.rejects(
    () => networkClient.get("/com/shop.json"),
    (error) => !error.message.includes("secret-token") && error.message.includes("[REDACTED]"),
  );
});

test("missing token fails before a network request", async () => {
  let called = false;
  const client = new HaravanClient({
    tokenProvider: () => "",
    rateLimiter: immediateLimiter,
    fetch: async () => {
      called = true;
      return jsonResponse(200, {});
    },
  });
  await assert.rejects(
    () => client.get("/com/shop.json"),
    (error) => error.code === "CONFIGURATION_ERROR" && error.retryable === false,
  );
  assert.equal(called, false);
});
