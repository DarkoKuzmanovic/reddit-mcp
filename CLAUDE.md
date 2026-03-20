# reddit-mcp

Local MCP server that lets LLMs fetch and read Reddit content (posts, comments, subreddits).

## Tech Stack

- TypeScript (ES2022), Node.js 22+, ES Modules
- `@modelcontextprotocol/sdk` for MCP protocol
- `zod` for parameter validation

## Commands

- `npm run build` — compile TypeScript to `dist/`
- `npm run dev` — run directly with tsx (development)
- `npm start` — run compiled output (production)

## Project Structure

```
src/
  index.ts                  — entry point, server setup
  reddit-client.ts          — Reddit JSON API client + data models
  tools/fetch-reddit.ts     — MCP tool registration + output formatting
  utils/parse-reddit-url.ts — URL parsing and normalization
```

## Key Design Decisions

- Uses Reddit's public JSON API (no OAuth/authentication required)
- Communicates via stdio transport
- All Reddit content is prefixed with an untrusted-content disclaimer
- Text truncated at 20,000 chars; comments nested max 2 levels deep, 5 replies per comment
- 15-second fetch timeout
