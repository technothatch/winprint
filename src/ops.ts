import { spawn } from "node:child_process";

export interface PrinterInfo {
  name: string;
  status: string;
  isDefault: boolean;
}

function run(command: string, args: string[]): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => resolve({ stdout, stderr, exitCode: code ?? -1 }));
  });
}

/** List installed printers via Get-Printer. */
export async function listPrinters(): Promise<PrinterInfo[]> {
  const script = "$p = @(Get-Printer -ErrorAction SilentlyContinue | Select-Object Name, PrinterStatus, Default); if ($p.Count -eq 0) { Write-Output '[]' } else { $p | ConvertTo-Json -Compress | Write-Output }";
  const res = await run("powershell.exe", ["-NoProfile", "-Command", script]);
  if (res.exitCode !== 0) {
    throw new Error(`winprint: failed to list printers: ${res.stderr}`);
  }
  const parsed = JSON.parse(res.stdout.trim() || "[]");
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  return arr.map((e: Record<string, unknown>) => ({
    name: String(e.Name ?? ""),
    status: String(e.PrinterStatus ?? ""),
    isDefault: Boolean(e.Default ?? false),
  }));
}

/** Print a file via the default print verb. */
export async function printFile(path: string): Promise<void> {
  const script = "Start-Process -FilePath '" + path.replace(/'/g, "''") + "' -Verb Print -ErrorAction SilentlyContinue";
  const res = await run("powershell.exe", ["-NoProfile", "-Command", script]);
  if (res.exitCode !== 0) {
    throw new Error(`winprint: failed to print ${path}: ${res.stderr}`);
  }
}
