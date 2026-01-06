# module/gdocs - V8 module

Create, read, and export Google Docs content from within an Instago workflow. This module keeps the surface area small so you can focus on the document you care about without wiring lots of glue.

Pair it with your existing Google OAuth setup and call it wherever a lightweight Docs helper makes a flow easier to read. Learn more about the platform at https://instago.ai.

## Technical reference

Exports:
- `info({ docId, scope? })`
- `cat({ docId, maxBytes?, scope? })`
- `create({ title, scope? })`
- `copy({ docId, title?, driveScope? })`
- `exportDoc({ docId, format, outPath, driveScope? })`

Usage:
```js
const gdocs = require('gdocs@latest');
```

Configuration:
- No module-specific env keys are required or optional in `env.json`.
- OAuth tokens are obtained via `gauth@latest`; ensure it is configured before calling this module.

Examples:
```js
const gdocs = require('gdocs@latest');

await gdocs.info({ docId: 'abc123' });
await gdocs.cat({ docId: 'abc123', maxBytes: 5000 });
await gdocs.create({ title: 'Weekly Notes' });
await gdocs.copy({ docId: 'abc123', title: 'Copy of Weekly Notes' });
await gdocs.exportDoc({ docId: 'abc123', format: 'pdf', outPath: 'exports/weekly-notes.pdf' });
```

Notes:
- `scope` defaults to the Docs scope; `driveScope` defaults to `drive` for copy and `drive.readonly` for export.
- Supported export formats: `pdf`, `docx`, `txt`, `html`.
- `cat` returns plain text extracted from the document body.
