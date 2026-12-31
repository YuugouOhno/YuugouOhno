// 年ごとのコミット数から、群れとクジラの動く海をSVG1枚に書き出す。
// スクリプトも外部の読み込みも使わない。同じ数なら、いつ描いても同じ絵になる。
export const W = 1000, H = 560;
const TAU = Math.PI * 2, { sin, cos, sqrt, min, max, abs, hypot, round, floor, PI } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const rnd = (i, k) => { let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const nrm = (i, k) => max(-2, min(2, sqrt(-2 * Math.log(rnd(i, k) + 1e-9)) * cos(TAU * rnd(i, k + 50))));
const TT = [0, .03, .08, .16, .26, .38, .50, .62, .74, .86, .95, 1], TOP = [.012, .034, .056, .088, .124, .150, .156, .138, .102, .062, .042, .034], BOT = [.028, .084, .136, .194, .238, .240, .204, .148, .092, .052, .038, .030];
const itp = (x, X, Y) => { let i = 1; while (i < X.length - 1 && X[i] < x) i++; return lerp(Y[i - 1], Y[i], min(1, max(0, (x - X[i - 1]) / (X[i] - X[i - 1])))); };
const cat = p => { const o = [], k = p.length; for (let i = 0; i < k; i++) { const a = p[(i + k - 1) % k], b = p[i], c = p[(i + 1) % k], d = p[(i + 2) % k]; for (let s = 0; s < 8; s++) { const t = s / 8; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } return o; };
const FL1 = cat([[-.90, .035], [-1.02, .10], [-1.13, .235], [-1.27, .33], [-1.30, .315], [-1.215, .17], [-1.10, .055], [-1.055, 0], [-.93, -.01]]);
const FL2 = cat([[-.90, .03], [-1.03, 0], [-1.16, -.055], [-1.30, -.045], [-1.31, -.025], [-1.18, .02], [-1.08, .05], [-.95, .045]]);
const PEC = cat([[.46, -.15], [.40, -.23], [.28, -.38], [.13, -.545], [.02, -.62], [.005, -.60], [.07, -.47], [.17, -.31], [.26, -.17], [.33, -.10]]);
const PEC2 = cat([[.60, -.19], [.585, -.27], [.53, -.38], [.455, -.48], [.44, -.47], [.465, -.36], [.49, -.24], [.51, -.18]]);
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const bodyIn = (x, y) => { if (abs(x) > .99) return false; const t = (1 - x) / 2; return y < itp(t, TT, TOP) - .008 && y > -itp(t, TT, BOT) + .008; };
let slotCache = {};
function slots(total) {
  if (slotCache[total]) return slotCache[total];
  const share = { body: .74, f1: .075, f2: .045, p1: .10, p2: .04 }, box = { body: [-1, 1, -.25, .17], f1: [-1.31, -.9, -.02, .34], f2: [-1.32, -.9, -.06, .06], p1: [0, .47, -.63, -.1], p2: [.43, .61, -.49, -.17] };
  const test = { body: bodyIn, f1: (x, y) => inside(FL1, x, y), f2: (x, y) => inside(FL2, x, y), p1: (x, y) => inside(PEC, x, y), p2: (x, y) => inside(PEC2, x, y) }, an = { body: 2.4, f1: 1.4, f2: 2, p1: 1.2, p2: 1.2 };
  const out = []; let seed = 1, left = total;
  for (const k of ['f1', 'f2', 'p1', 'p2', 'body']) {
    const n = k === 'body' ? left : round(total * share[k]); left -= n;
    const b = box[k], q = [];
    for (let m = 0; m < n; m++) {                     // 既にある点からいちばん遠い候補を選ぶ
      let best = null, bd = -1;
      for (let c = 0, tr = 0; c < 26 && tr < 900; tr++) { const x = lerp(b[0], b[1], rnd(seed, 1)), y = lerp(b[2], b[3], rnd(seed, 2)); seed++; if (!test[k](x, y)) continue; if (k === 'body' && hypot(x - .70, (y + .045) * 1.4) < .035) continue; c++; let d = 9; for (const p of q) d = min(d, hypot(p[0] - x, (p[1] - y) * an[k])); if (d > bd) { bd = d; best = [x, y]; } }
      q.push(best);
    }
    for (const [x, y] of q) { const t = (1 - x) / 2; out.push({ x, y, k, dark: k === 'body' ? (y + itp(t, TT, BOT)) / (itp(t, TT, TOP) + itp(t, TT, BOT)) > .52 : k[0] === 'f' }); }
  }
  return slotCache[total] = out;
}
// ---- 動きを SVG の animateMotion に書き直す
const I = v => { const r = round(v); return r === 0 ? '0' : '' + r; };
const pack = a => a.map((v, i) => (i && v[0] !== '-' ? ' ' : '') + v).join('');
function motion(fn, t0, t1, step, { closed = false, keys = true } = {}) {
  const n = max(4, round((t1 - t0) / step)), P = [];
  for (let i = 0; i <= n; i++) P.push(fn(t0 + (t1 - t0) * i / n).map(round));
  if (closed) P[n] = P[0];
  const g = i => closed ? P[(i + n) % n] : P[max(0, min(n, i))]; let s = `M${P[0][0]} ${P[0][1]}`, L = [0], prev = '';
  for (let i = 0; i < n; i++) {
    const a = g(i - 1), b = P[i], c = P[i + 1], d = g(i + 2);
    const q = [(c[0] - a[0]) / 6, (c[1] - a[1]) / 6, c[0] - b[0] - (d[0] - b[0]) / 6, c[1] - b[1] - (d[1] - b[1]) / 6, c[0] - b[0], c[1] - b[1]].map(I);
    s += 'c' + pack(q);
    let l = 0, x0 = 0, y0 = 0; for (let k = 1; k <= 8; k++) { const u = k / 8, v = 1 - u, x = 3 * v * v * u * q[0] + 3 * v * u * u * q[2] + u ** 3 * q[4], y = 3 * v * v * u * q[1] + 3 * v * u * u * q[3] + u ** 3 * q[5]; l += hypot(x - x0, y - y0); x0 = x; y0 = y; } L.push(L[i] + l);
  }
  const num = v => ('' + round(v * 1e3) / 1e3).replace(/^0\./, '.');
  let kp = ''; if (keys) { const KP = L.map(l => num(l / (L[n] || 1))); KP[n] = '1'; kp = ` calcMode="linear" keyTimes="${KP.map((_, i) => num(i / n)).join(';')}" keyPoints="${KP.join(';')}"`; }
  return `path="${s}"${kp}`;
}
const anim = (m, dur, begin, loop) => `<animateMotion dur="${dur}s"${begin ? ` begin="${begin}s"` : ''} ${loop ? 'repeatCount="indefinite"' : 'fill="freeze"'} rotate="auto" ${m}/>`;

const SHAPE = w => `M.5 0C.34-.13.02-.17-.31${pack([I2(-.035 + w * .4)])}L-.5${pack([I2(-.15 + w)])}Q-.43${pack([I2(w * .9)], 1)}-.5${pack([I2(.15 + w)], 1)}L-.31${pack([I2(.035 + w * .4)], 1)}C.02.17.34.13.5 0Z`;
function I2(v) { const s = '' + round(v * 1e3) / 1e3; return s[0] === '-' ? s : ' ' + s; }

// ---- 色。青（古い年）→紫→ピンク→赤（新しい年）を、年の数で均等に割り振る。年が増えると、全体を分け直す
const RAMP = ['#4f9bff', '#8f8bff', '#c77dff', '#f26fc0', '#ff6b7d'];
const MAXFISH = 260, MAXYEARS = 5;
const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const hex = l => '#' + l.map(c => { c = min(1, max(0, c)); c = c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055; return round(c * 255).toString(16).padStart(2, '0'); }).join('');
export function colors(n) {
  if (n < 2) return RAMP.slice(-1);
  return Array.from({ length: n }, (_, i) => { const p = i / (n - 1) * (RAMP.length - 1), a = min(RAMP.length - 2, floor(p)), k = p - a, A = lin(RAMP[a]), B = lin(RAMP[a + 1]); return hex(A.map((v, j) => Math.cbrt(v) + (Math.cbrt(B[j]) - Math.cbrt(v)) * k).map(v => v ** 3)); });
}
/** 1匹を何コミットにするか。260匹までは1匹＝1コミット */
export function unit(total) { for (const u of [1, 2, 3, 5, 10, 20, 50, 100, 200, 500]) if (total / u <= MAXFISH) return u; return 1000; }

/** years: [{year, commits}] を、古い順の群れにする */
export function plan(years) {
  let r = years.filter(a => a.commits > 0).sort((a, b) => a.year - b.year).map(a => ({ label: String(a.year), commits: a.commits }));
  if (r.length > MAXYEARS) { const k = r.length - MAXYEARS + 1, o = r.slice(0, k); r = [{ label: `〜${o.at(-1).label}`, commits: o.reduce((s, a) => s + a.commits, 0) }, ...r.slice(k)]; }
  const total = r.reduce((s, a) => s + a.commits, 0), u = unit(total), c = colors(r.length);
  return { total, unit: u, groups: r.map((a, i) => ({ ...a, fish: max(1, round(a.commits / u)), hex: c[i] })) };
}

// ---- 動き。古い年から順に群れが来る → 全部でクジラになる → 右へ泳ぎ去る。50秒でひと回り
const T = 50, IN = 19;
// 群れごとの回遊の輪 [中心x, 中心y, 横, 縦, 周回, 向き, はじめの位置]
const ORBIT = [[500, 232, 335, 125, 2, 1, .52], [270, 150, 170, 78, 3, -1, .4], [735, 325, 170, 78, 3, 1, .5], [735, 135, 160, 68, 3, -1, .5], [265, 340, 160, 70, 3, 1, .5], [500, 380, 200, 48, 3, -1, .5], [500, 95, 200, 45, 3, 1, .5]];
const orbit = ORBIT.map(([cx, cy, rx, ry, m, d, p]) => {
  const N = 360, P = [], L = [0]; for (let i = 0; i <= N; i++) { const w = i / N * TAU * d; P.push([cx + rx * cos(w), cy + ry * sin(w) + ry * .22 * sin(2 * w + p * 9)]); if (i) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); }
  const at = u => { u = ((u % 1) + 1) % 1; const l = u * L[N]; let a = 0, b = N; while (b - a > 1) { const k = (a + b) >> 1; L[k] <= l ? a = k : b = k; } const k = (l - L[a]) / (L[b] - L[a]); return [lerp(P[a][0], P[b][0], k), lerp(P[a][1], P[b][1], k)]; };
  return { at, len: L[N], m, p };
});
function swim(f, t) {
  const o = orbit[f.o], w = TAU * t / T, r = 13 + 6.2 * sqrt(f.n);
  const along = f.j ? f.al * r * 1.7 + (f.al > 0 ? 14 : -14) : 0, u = o.p + o.m * (t - f.e) / T + (along + 12 * sin(4 * w + f.ph)) / o.len;
  const [x, y] = o.at(u), [x1, y1] = o.at(u + .004), [x0, y0] = o.at(u - .004), d = hypot(x1 - x0, y1 - y0), s = (f.j ? f.la * r * .66 : 0) + (6 + 4 * f.tone) * sin(3 * w + f.ph2);
  return [x - (y1 - y0) / d * s, y + (x1 - x0) / d * s];
}
const S = 288, wx = t => 372 + 14 * (t - 20) + 5.4 * max(0, t - 33) ** 1.72, wy = t => 246 + 8 * sin(t * .4);
function whaleAt(p, t) {
  let { x, y, k } = p; const ph = t * 1.05;
  if (k[0] === 'p') { const [px, py, am, o] = k === 'p1' ? [.38, -.13, .18, 0] : [.55, -.18, .14, .6], d = hypot(x - px, y - py), a = am * sin(t * .7 + o - d * 1.2), dx = x - px, dy = y - py; x = px + dx * cos(a) - dy * sin(a); y = py + dx * sin(a) + dy * cos(a); }
  if (k[0] === 'f') y += .14 * max(0, -.92 - x) * sin(ph - 3.1) * (k === 'f1' ? 1 : .6);
  const cl = x => { const w = 1 - ss(-1.15, .55, x); return .12 * max(0, -x - .15) ** 1.5 + (.012 + .05 * w * w) * sin(x * 2.3 + ph) - (x > 0 ? .05 * x * x : 0); };
  const th = Math.atan2(cl(x + 1e-3) - cl(x - 1e-3), 2e-3);
  return [wx(t) + S * (x - y * sin(th)), wy(t) - S * (cl(x) + y * cos(th))];
}
function pos(f, t) {
  const r = 13 + 6.2 * sqrt(f.n), k = ss(f.e + .6, f.e + 6.5, t), s = swim(f, t);          // 年の順に、左の外から入ってくる
  const lx = -25 - r * 1.7 * (2 - f.al) * .5 + 105 * max(0, t - f.e), ly = orbit[f.o].at(orbit[f.o].p)[1] + f.la * r * .7 + 12 * sin(t + f.ph);
  const a = [lerp(lx, s[0], k), lerp(ly, s[1], k)], q = (1 - f.slot.x) / 2.3, s0 = IN + 2.6 * q + 1.6 * f.tone, w = ss(s0, s0 + 4.2, t);
  if (w <= 0) return a;
  const b = whaleAt(f.slot, t), d = hypot(b[0] - a[0], b[1] - a[1]) + 1e-6, c = (rnd(f.i, 15) < .5 ? -1 : 1) * lerp(12, 52, rnd(f.i, 16)) * sin(PI * w) * min(1, d / 200);
  return [lerp(a[0], b[0], w) - (b[1] - a[1]) / d * c, lerp(a[1], b[1], w) + (b[0] - a[0]) / d * c];
}
const enter = (i, n) => .2 + i * min(3.2, 12 / max(1, n - 1));
function school(groups) {
  const F = [], big = groups.map((g, i) => i).sort((a, b) => groups[b].fish - groups[a].fish || a - b); let i = 0;
  groups.forEach((g, gi) => { const o = big.indexOf(gi) % ORBIT.length; for (let j = 0; j < g.fish; j++, i++) F.push({ i, j, o, e: enter(gi, groups.length), n: g.fish, hex: g.hex, al: nrm(j + gi * 997, 1), la: nrm(j + gi * 997, 2), ph: rnd(i, 3) * TAU, ph2: rnd(i, 4) * TAU, tone: rnd(i, 7), wag: floor(rnd(i, 6) * 3) }); });
  // クジラは年の地層。古い年が背と尾びれ、新しい年が腹と胸びれになる
  const up = s => s.k === 'body' ? (s.y + itp((1 - s.x) / 2, TT, BOT)) / (itp((1 - s.x) / 2, TT, TOP) + itp((1 - s.x) / 2, TT, BOT)) : s.k[0] === 'f' ? 1.05 : -.05;
  const sl = slots(F.length).map((s, k) => ({ s, v: up(s) + .1 * nrm(k, 22) })).sort((a, b) => b.v - a.v); F.forEach((f, k) => { f.slot = sl[k].s; });
  const base = max(27, min(50, 47 * sqrt(97 / F.length))); F.forEach(f => { f.size = base * (.9 + .22 * rnd(f.i, 5)); });
  return F;
}
const wide = s => [...s].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : .6), 0);

/** opt.still: 秒を渡すと、その瞬間の止まった絵。opt.start: 何秒目から見せるか */
export function seaSVG(years, opt = {}) {
  const { total, unit: u, groups } = plan(years), F = school(groups), still = opt.still ?? null, st = opt.start || 0, moving = still === null;
  const title = `これまでのコミット${total}個が魚になって泳ぐ海。${groups.map(g => `${g.label}年 ${g.commits}`).join('、')}。最後に集まってクジラになる`;
  const use = (f, inner, tr = '') => `<g${tr}><use href="#f${f.wag}" transform="scale(${round(f.size)})" fill="${f.hex}"/>${inner}</g>`;
  const at = t => F.map(f => { const [x, y] = pos(f, t), [x1, y1] = pos(f, t + .06), [x0, y0] = pos(f, t - .06); return use(f, '', ` transform="translate(${I(x)} ${I(y)}) rotate(${I(Math.atan2(y1 - y0, x1 - x0) * 180 / PI)})"`); }).join('');
  const body = moving ? F.map(f => use(f, anim(motion(t => pos(f, t), 0, T, 1, { keys: true }), T, -st, true))).join('') : at(still);
  let far = ''; for (let i = 0; i < 26; i++) far += `<circle cx="${I(rnd(i, 40) * W)}" cy="${I(rnd(i, 41) * H)}" r="${1 + round(rnd(i, 42) * 2)}" opacity=".${2 + round(rnd(i, 44) * 3)}">${moving ? `<animateTransform attributeName="transform" type="translate" dur="${30 + round(rnd(i, 43) * 40)}s" repeatCount="indefinite" values="0 0;-26 14;8 26;0 0"/>` : ''}</circle>`;
  const defs = [.62, .78, .7].map((d, i) => `<path id="f${i}" d="${SHAPE(0)}">${moving ? `<animate attributeName="d" dur="${d}s" repeatCount="indefinite" values="${SHAPE(-.07)};${SHAPE(.07)};${SHAPE(-.07)}"/>` : ''}</path>`).join('');
  // 下の凡例。その年の群れが来ると、年の字もはっきりする
  const FS = groups.length > 5 ? 22 : 26, note = `1匹 = ${u}コミット`; let x = 28, y = H - 24;
  const items = groups.map((g, i) => { const s = `${g.label} ${g.commits}`, w = 42 + wide(s) * FS + 22; if (x + w > W - 20) { x = 28; y += 34; } const o = [g, s, x, y, i]; x += w; return o; }), twoRows = y > H - 24, nw = wide(note) * 19;
  const up = x + nw + 30 > W ? 34 : 0, lift = (twoRows ? 34 : 0) + up;
  const legend = items.map(([g, s, x, y, i]) => { const k = (enter(i, groups.length) + 1) / T; return `<g transform="translate(${I(x)} ${y - lift})"${''}><use href="#k0" transform="translate(16 -9) scale(32)" fill="${g.hex}"/><text x="38">${s}</text>${moving ? `<animate attributeName="opacity" dur="${T}s"${st ? ` begin="${-st}s"` : ''} repeatCount="indefinite" values=".45;.45;1;1;.45" keyTimes="0;${k.toFixed(3)};${(k + .03).toFixed(3)};.97;1"/>` : ''}</g>`; }).join('')
    + `<text x="${W - 26}" y="${H - 24}" text-anchor="end" font-size="19" opacity=".85">${note}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${title}"><title>${title}</title>`
    + `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#5b48bb"/><stop offset=".5" stop-color="#37297f"/><stop offset="1" stop-color="#140d3a"/></linearGradient><radialGradient id="h" cx=".62" cy="0" r=".75"><stop stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="k"><rect width="${W}" height="${H}" rx="22"/></clipPath><path id="k0" d="${SHAPE(0)}"/>${defs}</defs>`
    + (moving ? `<style>.s{display:none}@media(prefers-reduced-motion:reduce){.m{display:none}.s{display:inline}}</style>` : '')
    + `<g clip-path="url(#k)"><rect width="${W}" height="${H}" fill="url(#g)"/><rect width="${W}" height="${H}" fill="url(#h)"/><g fill="#efe9ff">${far}</g>`
    + (moving ? `<g class="m">${body}</g><g class="s">${at(29)}</g>` : body)
    + `<g font-family="'Zen Kaku Gothic New','Hiragino Sans','Noto Sans JP',system-ui,sans-serif" font-size="${FS}" font-weight="500" fill="#fff">${legend}</g></g></svg>`;
}
