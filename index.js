// Google Docs helper using gauth@latest and Docs API.
//
// API (selected):
// - info({ docId, scope? })
// - cat({ docId, maxBytes?, scope? })
// - create({ title, scope? })
// - copy({ docId, title?, driveScope? })
// - exportDoc({ docId, format, outPath, driveScope? })

(function() {
  const httpx = require('http@latest');
  const auth = require('auth@latest');
  const gauth = require('gauth@latest');
  const b64 = require('b64@latest');

  const DOCS_BASE = 'https://docs.googleapis.com/v1';
  const DRIVE_BASE = 'https://www.googleapis.com/drive/v3';
  const DEFAULT_SCOPE = ['docs'];

  function resolveScope(opts) {
    return (opts && (opts.scope || opts.scopes || opts.services)) || DEFAULT_SCOPE;
  }

  async function tokenFor(scope) {
    try { return await gauth.auth({ scope }); } catch { return ''; }
  }

  async function request({ path, method, bodyObj, scope }) {
    const token = await tokenFor(resolveScope({ scope }));
    if (!token) return { ok: false, error: 'no access token (configure gauth)' };
    const url = DOCS_BASE + '/' + String(path || '').replace(/^\//, '');
    const headers = Object.assign({ 'Content-Type': 'application/json' }, auth.bearer(token));
    const res = await httpx.json({ url, method: method || 'GET', headers, bodyObj });
    const status = res && res.status;
    const ok = res && (typeof res.ok === 'boolean' ? res.ok : !(status >= 400));
    return { ok, status, data: (res && (res.json || res.raw)) || null, raw: res && res.raw };
  }

  async function info({ docId, scope } = {}) {
    if (!docId) return { ok: false, error: 'gdocs.info: docId required' };
    return await request({ path: 'documents/' + encodeURIComponent(docId), scope });
  }

  function extractText(doc, maxBytes) {
    const content = doc && doc.body && Array.isArray(doc.body.content) ? doc.body.content : [];
    let out = '';
    for (const block of content) {
      const paragraph = block && block.paragraph;
      const elements = paragraph && Array.isArray(paragraph.elements) ? paragraph.elements : [];
      for (const el of elements) {
        const text = el && el.textRun && el.textRun.content ? String(el.textRun.content) : '';
        if (!text) continue;
        out += text;
        if (maxBytes && out.length >= maxBytes) return out.slice(0, maxBytes);
      }
    }
    return out;
  }

  async function cat({ docId, maxBytes, scope } = {}) {
    const res = await info({ docId, scope });
    if (!res.ok) return res;
    const text = extractText(res.data || {}, maxBytes ? Number(maxBytes) || 0 : 0);
    return { ok: true, data: text };
  }

  async function create({ title, scope } = {}) {
    if (!title) return { ok: false, error: 'gdocs.create: title required' };
    return await request({ path: 'documents', method: 'POST', bodyObj: { title: String(title) }, scope });
  }

  async function copy({ docId, title, driveScope } = {}) {
    if (!docId) return { ok: false, error: 'gdocs.copy: docId required' };
    const token = await tokenFor(driveScope || 'drive');
    if (!token) return { ok: false, error: 'no access token (configure gauth)' };
    const url = DRIVE_BASE + '/files/' + encodeURIComponent(docId) + '/copy';
    const headers = Object.assign({ 'Content-Type': 'application/json' }, auth.bearer(token));
    const bodyObj = title ? { name: String(title) } : {};
    const res = await httpx.json({ url, method: 'POST', headers, bodyObj });
    const status = res && res.status;
    const ok = res && (typeof res.ok === 'boolean' ? res.ok : !(status >= 400));
    return { ok, status, data: (res && (res.json || res.raw)) || null, raw: res && res.raw };
  }

  function exportMime(format) {
    const fmt = String(format || '').toLowerCase();
    if (fmt === 'pdf') return 'application/pdf';
    if (fmt === 'docx') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (fmt === 'txt') return 'text/plain';
    if (fmt === 'html') return 'text/html';
    return '';
  }

  async function exportDoc({ docId, format, outPath, driveScope } = {}) {
    if (!docId) return { ok: false, error: 'gdocs.exportDoc: docId required' };
    if (!outPath) return { ok: false, error: 'gdocs.exportDoc: outPath required' };
    const mime = exportMime(format);
    if (!mime) return { ok: false, error: 'gdocs.exportDoc: unsupported format' };
    const token = await tokenFor(driveScope || 'drive.readonly');
    if (!token) return { ok: false, error: 'no access token (configure gauth)' };
    const url = DRIVE_BASE + '/files/' + encodeURIComponent(docId) + '/export?mimeType=' + encodeURIComponent(mime);
    const res = await sys.http.fetch({ url, method: 'GET', headers: auth.bearer(token) });
    const text = res && res.text || '';
    const status = res && res.status;
    const ok = status ? status >= 200 && status < 300 : true;
    if (!ok) return { ok, status, data: text };
    const storage = sys.storage.get('gdocs');
    await storage.save({ path: outPath, dataBase64: b64.encodeAscii(text) });
    return { ok: true, status, outPath };
  }

  module.exports = { info, cat, create, copy, exportDoc };
})();
