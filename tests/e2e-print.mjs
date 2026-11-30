import { execFileSync } from "node:child_process";

// End-to-end: list printers (works on any Windows host).
const out = execFileSync(
  "node",
  ["dist/cli.js", "list"],
  { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
);
if (!out.includes("winprint:")) {
  throw new Error(`unexpected output: ${out}`);
}

console.log("E2E OK: winprint list ran");
