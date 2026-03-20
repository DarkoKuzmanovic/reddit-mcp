import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { RedditClient } from "./reddit-client.js";
import { registerFetchReddit } from "./tools/fetch-reddit.js";

const server = new McpServer({
  name: "reddit-mcp",
  version: "1.0.0",
});

const client = new RedditClient();

registerFetchReddit(server, client);

const transport = new StdioServerTransport();
await server.connect(transport);
