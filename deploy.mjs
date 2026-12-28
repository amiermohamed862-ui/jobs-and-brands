// Publish the built site + sources to GitHub using the Git Data API (no git remote needed).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const OWNER = 'amiermohamed862-ui';
const REPO = 'jobs-and-brands';
const ROOT = '/workspace/app';
const TOKEN = readFileSync('/home/sandbox/.vault/github-token-amiermohamed862-5a8a6e/password', 'utf8').trim();

const SKIP = new Set(['node_modules', '.git', 'shots', '.DS_Store', 'live', 'live2', 'verify', 'probe-shots']);
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else files.push({ path: relative(ROOT, p).split('\\').join('/'), size: st.size });
  }
}
walk(ROOT);
console.log('files', files.length, 'bytes', files.reduce((a, f) => a + f.size, 0));

const api = async (path, method = 'GET', body) => {
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      Authorization: `token ${TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'instinct-agent',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = { raw: text.slice(0, 200) }; }
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text.slice(0, 300)}`);
  return json;
};

const blobFor = async file => {
  const content = readFileSync(join(ROOT, file.path));
  const b = await api(`/repos/${OWNER}/${REPO}/git/blobs`, 'POST', { content: content.toString('base64'), encoding: 'base64' });
  return { path: file.path, mode: '100644', type: 'blob', sha: b.sha };
};

const ensureInit = async () => {
  try { await api(`/repos/${OWNER}/${REPO}/git/ref/heads/main`); return; } catch {}
  await api(`/repos/${OWNER}/${REPO}/contents/README.md`, 'PUT', {
    message: 'بداية الريبو', content: Buffer.from('# اسم التطبيق\n').toString('base64'),
  });
  console.log('repo initialised');
};

const run = async () => {
  await ensureInit();
  // reuse blobs already in the current tree so we only upload what changed
  const existing = new Map();
  try {
    const ref = await api(`/repos/${OWNER}/${REPO}/git/ref/heads/main`);
    const head = await api(`/repos/${OWNER}/${REPO}/git/commits/${ref.object.sha}`);
    const old = await api(`/repos/${OWNER}/${REPO}/git/trees/${head.tree.sha}?recursive=1`);
    for (const e of old.tree) if (e.type === 'blob') existing.set(e.path, e.sha);
  } catch (e) { console.log('no previous tree', String(e).slice(0, 120)); }
  const { createHash } = await import('node:crypto');
  const localSha = f => {
    const buf = readFileSync(join(ROOT, f.path));
    return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
  };
  const tree = [];
  const todo = [];
  for (const f of files) {
    const sha = localSha(f);
    if (existing.get(f.path) === sha) tree.push({ path: f.path, mode: '100644', type: 'blob', sha });
    else todo.push({ ...f, sha });
  }
  console.log('reuse', tree.length, 'upload', todo.length);
  const chunk = 4;
  for (let i = 0; i < todo.length; i += chunk) {
    const batch = todo.slice(i, i + chunk);
    const done = [];
    for (const f of batch) done.push(await blobFor(f));
    tree.push(...done);
    process.stdout.write(`blobs ${i + done.length}/${todo.length}\r`);
    await new Promise(r => setTimeout(r, 400));
  }
  console.log('');
  const t = await api(`/repos/${OWNER}/${REPO}/git/trees`, 'POST', { tree });
  const commit = await api(`/repos/${OWNER}/${REPO}/git/commits`, 'POST', {
    message: 'تطبيق واحد: شغل وبراند (ستريت) + أشكال محفوظة',
    tree: t.sha,
    parents: [],
  });
  console.log('commit', commit.sha);
  try {
    await api(`/repos/${OWNER}/${REPO}/git/refs`, 'POST', { ref: 'refs/heads/main', sha: commit.sha });
    console.log('ref created');
  } catch (e) {
    await api(`/repos/${OWNER}/${REPO}/git/refs/heads/main`, 'PATCH', { sha: commit.sha, force: true });
    console.log('ref updated');
  }
  try {
    const pages = await api(`/repos/${OWNER}/${REPO}/pages`, 'POST', { source: { branch: 'main', path: '/docs' } });
    console.log('pages', JSON.stringify(pages.source ?? pages));
  } catch (e) {
    console.log('pages error', String(e).slice(0, 200));
    const pages = await api(`/repos/${OWNER}/${REPO}/pages`, 'PUT', { source: { branch: 'main', path: '/docs' } });
    console.log('pages put', JSON.stringify(pages.source ?? pages));
  }
  const info = await api(`/repos/${OWNER}/${REPO}/pages`).catch(e => ({ error: String(e) }));
  console.log('pages state', JSON.stringify(info).slice(0, 300));
};

run().catch(e => { console.error('FAIL', e.message); process.exit(1); });
