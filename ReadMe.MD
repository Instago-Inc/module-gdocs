# module/gdocs - V8 module

Keep Google Docs close to your workflows with a small, focused helper that can read, create, copy, and export documents when you need them.

Use it wherever a flow needs to touch Docs without extra ceremony. Learn more at https://instago.ai.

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
- `env.json` defines no required or optional keys for this module.
- OAuth tokens are obtained via `gauth@latest`; configure it before calling these helpers.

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
