// 使い方: node umi.mjs 出力先のフォルダー
import { writeFileSync } from 'node:fs'; import { join } from 'node:path';
import { fetchCommits, tally } from './lib/count.mjs'; import { seaSVG } from './lib/sea.mjs';
const LOGIN = process.env.LOGIN || 'YuugouOhno', NAMES = ['YuugouOhno', 'Yuugou Ohno'], dir = process.argv[2] || 'out';
const OWNERS = process.env.OWNERS === 'all' ? null : (process.env.OWNERS || LOGIN).split(',');        // all にすると、ほかの人の公開リポジトリに入れた分も数える
const wait = ms => new Promise(r => setTimeout(r, ms));
async function get(path, left = 3) {
  const h = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'umi' }; if (process.env.GH_TOKEN) h.authorization = `Bearer ${process.env.GH_TOKEN}`;
  const r = await fetch('https://api.github.com' + path, { headers: h, signal: AbortSignal.timeout(30e3) }).catch(e => ({ ok: false, status: e.message }));
  if (r.ok) { await wait(2200); return r.json(); }
  if (!left) throw new Error('GitHubから数を読めませんでした: ' + r.status); await wait(65e3); return get(path, left - 1);
}
const items = []; for (const who of [`author:${LOGIN}`, ...NAMES.map(n => `author-name:"${n}"`)]) items.push(...await fetchCommits(who, Date.now(), get));
const years = tally(items, { login: LOGIN, names: NAMES, owners: OWNERS });
if (!years.length) { console.log('コミットが見つからないので、前の絵を残します'); process.exit(0); }
writeFileSync(join(dir, 'umi.json'), JSON.stringify({ years }) + '\n'); writeFileSync(join(dir, 'sea.svg'), seaSVG(years)); console.log(years.map(r => `${r.year} ${r.commits}`).join(', '));
