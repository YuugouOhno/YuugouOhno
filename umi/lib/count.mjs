// 本人が書いた公開のコミットを、最初から全部、年ごとに数える。
//  日付:       コミットを書いた日（author date）。日本時間で年を分ける。後から取り込んだり並べ直したりしても年が変わらない
//  本人の分:   GitHubで本人のアカウントが作者のもの。アカウントにつながっていない昔のものは、名前が NAMES と同じ時だけ
//  数えない:   ほかの人やボットのコミット、マージのコミット、フォーク、非公開のリポジトリ
//  重複:       同じコミット（同じsha）は、どこにあっても1回だけ
const DAY = 864e5, day = t => new Date(t).toISOString().slice(0, 10);
export const jstYear = d => new Date(Date.parse(d) + 9 * 36e5).getUTCFullYear();

export function tally(items, { login, names = [], owners = null }) {
  const seen = new Set(), n = new Map(), lo = login.toLowerCase(), ok = owners && owners.map(o => o.toLowerCase());
  for (const c of items) {
    const r = c.repository; if (!r || r.private !== false || r.fork || seen.has(c.sha) || c.parents.length > 1) continue;
    const mine = c.author?.login ? c.author.login.toLowerCase() === lo : names.includes(c.commit.author.name); if (!mine) continue;
    if (ok && !ok.includes(r.full_name.split('/')[0].toLowerCase())) continue;
    seen.add(c.sha); const y = jstYear(c.commit.author.date); n.set(y, (n.get(y) || 0) + 1);
  }
  return [...n].map(([year, commits]) => ({ year, commits })).sort((a, b) => a.year - b.year);
}
/** 検索は1回1000件までなので、超えたら期間を半分に分けて集める */
export async function fetchCommits(who, now, get, a = Date.parse('2008-01-01'), b = now + DAY) {
  const url = p => `/search/commits?per_page=100&page=${p}&q=${encodeURIComponent(`${who} is:public author-date:${day(a)}..${day(b)}`)}`;
  const d = await get(url(1)); if (d.incomplete_results) throw new Error('検索が途中で切れました');
  if (d.total_count > 1000) { if (b - a < 2 * DAY) throw new Error('2日で1000件を超えています'); const m = a + Math.floor((b - a) / 2 / DAY) * DAY; return [...await fetchCommits(who, now, get, a, m), ...await fetchCommits(who, now, get, m, b)]; }
  const all = d.items; for (let p = 2; all.length < d.total_count && p <= 10; p++) { const e = await get(url(p)); if (e.incomplete_results) throw new Error('検索が途中で切れました'); if (!e.items.length) break; all.push(...e.items); }
  return all;
}
