import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { listPrinters, printFile } from "./ops.js";

export function registerPrintTools(server: McpServer): void {
  server.tool(
    "list_printers",
    "List installed Windows printers.",
    async () => {
      const printers = await listPrinters();
      return { content: [{ type: "text", text: `winprint: ${printers.length} printers` }] };
    },
  );

  server.tool(
    "print_file",
    "Print a file via the default print verb.",
    { path: z.string() },
    async ({ path }) => {
      await printFile(path);
      return { content: [{ type: "text", text: `winprint: printed ${path}` }] };
    },
  );
}
