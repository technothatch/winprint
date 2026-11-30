# winprint

**Printing automation CLI/MCP for Windows (list printers, print files) for AI agents.**

When an AI agent needs to send a document to a printer on Windows, there was no first-class tool.

`winprint` exposes printer listing and file printing via MCP and a CLI (via Get-Printer / Start-Process -Verb Print).

## Install

```bash
npm install -g @technothatch/winprint
```

## MCP tools

- `list_printers` — list installed printers.
- `print_file` — print a file via the default print verb.

## CLI

```bash
winprint list
winprint print <file>
```

## Development

```bash
npm install
npm run build
npm test
npm run test:e2e
```

## License

MIT
