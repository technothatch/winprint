import { listPrinters, printFile } from "./ops.js";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args[0] === "list") {
    const printers = await listPrinters();
    process.stdout.write(`winprint: ${printers.length} printers\n`);
  } else if (args[0] === "print") {
    await printFile(args[1] ?? "");
    process.stdout.write(`winprint: printed ${args[1]}\n`);
  } else {
    console.error("usage: winprint <list|print> ...");
    process.exit(2);
  }
}

main().catch((err) => {
  console.error("winprint:", err);
  process.exit(1);
});
