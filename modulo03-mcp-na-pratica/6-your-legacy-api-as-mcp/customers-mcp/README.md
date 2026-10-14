# @silvavitor/customers-mcp

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server that wraps a legacy customers CRUD REST API ([`nodejs-fastify-mongodb-crud`](../nodejs-fastify-mongodb-crud)) and exposes it as tools, a resource and ready-to-use prompts — runnable directly inside VS Code Copilot Chat or any MCP-compatible agent.

The legacy API is not changed: the MCP server is a thin layer that talks to it over HTTP.

---

## What it does

| Capability | Name | Description |
|---|---|---|
| 🔧 Tool | `list_customers` | Lists all customers |
| 🔧 Tool | `get_customer` | Finds a customer by `_id`, `name` or `phone` (partial match on name/phone) |
| 🔧 Tool | `create_customer` | Creates a customer with `name` and `phone` |
| 🔧 Tool | `update_customer` | Updates a customer's `name` and/or `phone` by `_id` |
| 🔧 Tool | `delete_customer` | Deletes a customer by `_id` |
| 📄 Resource | `customers://api-info` | Describes the wrapped REST API: base URL, endpoints and customer shape |
| 💬 Prompt | `find_customer_prompt` | Asks the agent to find a customer by any combination of `_id`, `name` or `phone` |
| 💬 Prompt | `create_customer_prompt` | Asks the agent to create a customer |
| 💬 Prompt | `update_customer_prompt` | Asks the agent to update a customer |
| 💬 Prompt | `delete_customer_prompt` | Asks the agent to delete a customer |

### Wrapped API

| Method | Endpoint | Tool |
|---|---|---|
| `GET` | `/v1/customers` | `list_customers`, `get_customer` (by name/phone) |
| `GET` | `/v1/customers/:id` | `get_customer` (by `_id`) |
| `POST` | `/v1/customers` | `create_customer` |
| `PUT` | `/v1/customers/:id` | `update_customer` |
| `DELETE` | `/v1/customers/:id` | `delete_customer` |

The base URL is `http://localhost:9999/v1`, set in `src/mcp/server.ts`.

> **Note:** the legacy `PUT /customers/:id` requires **both** `name` and `phone`. When only one of them changes, the `update_customer_prompt` tells the agent to fetch the current value with `get_customer` first.

---

## Prerequisites

- **Node.js v24+** (see `engines` in `package.json`) — runs TypeScript natively, no build step
- **Docker** — to run MongoDB for the legacy API
- The legacy API running on `http://localhost:9999`

---

## Running

### 1. Start the legacy API

```bash
cd ../nodejs-fastify-mongodb-crud
npm ci
docker compose up -d --wait mongodb
DB_NAME=customers node config/seed.js   # optional: resets the collection with 3 sample customers
npm start
```

Check it is up:

```bash
curl http://localhost:9999/v1/health
```

### 2. Install the MCP server

```bash
cd ../customers-mcp
npm install
```

---

## Using in VS Code

The workspace already ships a `.vscode/mcp.json`:

```json
{
  "servers": {
    "customers-mcp": {
      "command": "node",
      "args": ["--experimental-strip-types", "./src/index.ts"]
    }
  }
}
```

Open the `customers-mcp` folder in VS Code, start the server from `.vscode/mcp.json` (or run **Developer: Reload Window**), then open Copilot Chat in Agent mode and try:

```
List all customers
```

```
Create a customer named "Ana Silva" with phone "11999999999"
```

```
Change the phone of Jane Doe to 11888888888
```

```
Show me the customers://api-info resource
```

---

## Running the MCP Inspector

The MCP Inspector lets you explore and test all tools, resources and prompts in a browser UI:

```bash
npm run mcp:inspect
```

It prints the local URL (with the session token) to open in the browser.

---

## Project structure

```
src/
  index.ts                              # entry point — connects the server to stdio transport
  domain/customer.ts                    # zod schemas and types (customer, query, update, mutation result)
  application/customerService.ts        # use cases (list, find, create, update, delete)
  infrastructure/customerHttpClient.ts  # HTTP client for the legacy API
  mcp/
    server.ts                           # creates the McpServer and registers everything
    tools/                              # one file per tool
    resources/apiInfo.ts                # customers://api-info
    prompts/                            # one file per prompt
```

---

## Available scripts

| Script | Description |
|---|---|
| `npm start` | Start the server (used by MCP clients) |
| `npm run dev` | Start with file-watch and Node.js inspector |
| `npm run mcp:inspect` | Open the MCP Inspector UI |
| `npm test` | Run tests in `tests/` (none yet) |
