import express, { Request, Response } from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createPortfolioMcpServer } from "./mcp.js";
import { portfolioData } from "./data/portfolio.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../public");

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept", "Mcp-Session-Id", "MCP-Protocol-Version"],
    exposedHeaders: ["Mcp-Session-Id"],
  })
);
app.use(express.json());

// Health & latency check endpoint
app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "online",
    server: portfolioData.server.slug,
    version: portfolioData.server.version,
    timestamp: new Date().toISOString(),
  });
});

// Public portfolio config for the MCP page
app.get("/api/config", (_req: Request, res: Response) => {
  res.json({
    identity: portfolioData.identity,
    server: portfolioData.server,
    contact: portfolioData.contact,
  });
});

// Full portfolio data for the main portfolio page
app.get("/api/portfolio", (_req: Request, res: Response) => {
  res.json(portfolioData);
});

// Streamable HTTP MCP endpoint
app.post("/mcp", async (req: Request, res: Response) => {
  const server = createPortfolioMcpServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  res.on("close", () => {
    transport.close().catch(() => {});
    server.close().catch(() => {});
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error",
        },
        id: null,
      });
    }
  }
});

// Stateless GET/DELETE handlers for MCP HTTP spec compliance
app.get("/mcp", (_req: Request, res: Response) => {
  res.status(405).json({
    jsonrpc: "2.0",
    error: {
      code: -32000,
      message: "Method not allowed. Use POST /mcp for stateless JSON-RPC requests.",
    },
    id: null,
  });
});

app.delete("/mcp", (_req: Request, res: Response) => {
  res.status(405).json({
    jsonrpc: "2.0",
    error: {
      code: -32000,
      message: "Session termination is not required in stateless mode.",
    },
    id: null,
  });
});

// Serve static frontend
app.use(express.static(publicDir));

// Support /mcp.html route
app.get("/mcp.html", (_req: Request, res: Response) => {
  res.sendFile(path.join(publicDir, "mcp.html"));
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Portfolio MCP server running at http://localhost:${PORT}`);
    console.log(`MCP endpoint: http://localhost:${PORT}/mcp`);
  });
}

export default app;
