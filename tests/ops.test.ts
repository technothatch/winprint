import { describe, it, expect, vi, beforeEach } from "vitest";

const spawnMock = vi.fn();

vi.mock("node:child_process", () => ({
  spawn: (...args: unknown[]) => spawnMock(...args),
}));

import { listPrinters, printFile } from "../src/ops.js";

function makeFakeChild(opts: { stdout: string; stderr: string; exitCode: number }) {
  const listeners: Record<string, (...args: unknown[]) => void> = {};
  const child: unknown = {
    stdout: {
      on: (_ev: string, cb: (d: Buffer) => void) => cb(Buffer.from(opts.stdout, "utf8")),
    },
    stderr: {
      on: (_ev: string, cb: (d: Buffer) => void) => cb(Buffer.from(opts.stderr, "utf8")),
    },
    on: (ev: string, cb: (...args: unknown[]) => void) => {
      listeners[ev] = cb;
    },
    stdin: { write: vi.fn(), end: vi.fn() },
  };
  queueMicrotask(() => {
    listeners["close"]?.(opts.exitCode);
  });
  return child;
}

describe("winprint ops", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("listPrinters parses printers", async () => {
    spawnMock.mockImplementation(() =>
      makeFakeChild({ stdout: '[{"Name":"Microsoft Print to PDF","PrinterStatus":0,"Default":true}]', stderr: "", exitCode: 0 }),
    );
    const printers = await listPrinters();
    expect(printers).toHaveLength(1);
    expect(printers[0]).toEqual({ name: "Microsoft Print to PDF", status: "0", isDefault: true });
  });

  it("listPrinters returns empty array for empty output", async () => {
    spawnMock.mockImplementation(() => makeFakeChild({ stdout: "[]", stderr: "", exitCode: 0 }));
    const printers = await listPrinters();
    expect(printers).toHaveLength(0);
  });

  it("printFile resolves on zero exit", async () => {
    spawnMock.mockImplementation(() => makeFakeChild({ stdout: "", stderr: "", exitCode: 0 }));
    await expect(printFile("C:\\\\tmp\\\\x.txt")).resolves.toBeUndefined();
  });
});
