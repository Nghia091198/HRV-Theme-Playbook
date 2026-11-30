import assert from "node:assert/strict";
import test from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { createServer } from "../mcp/server.mjs";

test("MCP initializes with four annotated tools and rejects invalid input", async () => {
  let connectionOptions = null;
  const service = {
    checkConnection: async (options) => {
      connectionOptions = options;
      return { connected: true, shop: { id: "1", name: "Demo", domain: "demo.example" } };
    },
    listBlogs: async () => [{ id: "10", name: "News", handle: "news" }],
    createArticle: async () => ({ status: "published", id: "20" }),
    createProduct: async () => ({ status: "published", id: "30" }),
  };
  const server = createServer({ service });
  const client = new Client({ name: "haravan-content-manager-test", version: "0.1.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await server.connect(serverTransport);
  await client.connect(clientTransport);
  try {
    const listed = await client.listTools();
    assert.deepEqual(listed.tools.map((tool) => tool.name).sort(), [
      "check_connection",
      "create_article",
      "create_product",
      "list_blogs",
    ]);
    const createProduct = listed.tools.find((tool) => tool.name === "create_product");
    assert.equal(createProduct.annotations.readOnlyHint, false);
    assert.equal(createProduct.annotations.openWorldHint, true);
    assert.equal(createProduct.annotations.destructiveHint, false);

    const connection = await client.callTool({ name: "check_connection", arguments: {} });
    assert.deepEqual(connectionOptions, { refreshToken: true });
    const serialized = JSON.stringify(connection);
    assert.match(serialized, /demo\.example/);
    assert.doesNotMatch(serialized, /HARAVAN_ACCESS_TOKEN|Bearer/i);

    await assert.rejects(
      () => client.callTool({ name: "create_product", arguments: {} }),
      /Invalid|validation|required/i,
    );
  } finally {
    await client.close();
    await server.close();
  }
});
