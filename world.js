// 会走路的那一层：全息大厅（四个门）和四条走廊（每课一个小门）。先画在一张小画布上再放大，字单独画在大画布上，才清楚
import { pose, mark, icon } from "./art.js"; import { ROUTES } from "./routes.js"; import { LESSONS } from "./lessons.js"; import { CELL, DEEP, FLAT, WALL, FLOOR, CORE, PORTAL, DOORWAY, FRONT, hallPlan, corridorPlan, bump, route } from "./plan.js";
const $ = id => document.getElementById(id), cv = $("cv"), g = cv.getContext("2d"), low = document.createElement("canvas"), q = low.getContext("2d");
export const HUE = { understand: "#5fd4ff", prompting: "#c0a2ff", build: "#ffb64a", code: "#5df0b4", hall: "#8fb4ff", town: "#ffd98a" };
const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const R = (o, x, y, w, h, c, a = 1) => { o.globalAlpha = a; o.fillStyle = c; o.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); o.globalAlpha = 1; };
const oval = (o, cx, cy, rx, ry, c, a) => { o.globalAlpha = a; o.fillStyle = c; for (let y = Math.ceil(-ry); y <= ry; y++) { const d = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); if (d) o.fillRect(Math.round(cx) - d, Math.round(cy) + y, d * 2, 1); } o.globalAlpha = 1; };
const ring = (o, cx, cy, rx, ry, c, a) => { o.globalAlpha = a; o.fillStyle = c; const n = Math.ceil(rx * 4); for (let i = 0; i < n; i++) { const t = i / n * 6.2832; o.fillRect(Math.round(cx + rx * Math.cos(t)), Math.round(cy + ry * Math.sin(t)), 1, 1); } o.globalAlpha = 1; };
const glow = (o, x, y, rx, ry, c, a) => { for (let i = 1; i <= 4; i++) oval(o, x, y, rx * i / 4, ry * i / 4, c, a / 4); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

// ---------- 数据传输 ----------
const calm = matchMedia("(prefers-reduced-motion: reduce)"), mod = (a, n) => ((a % n) + n) % n; // 系统里关了动画的人，数据就停着不动
// 写满 0 和 1 的长带子，横的或竖的。画一次，之后只平移
const tape = (n, seed, c, down) => { const o = down ? sheet(3, n * 7) : sheet(n * 5, 5), k = o.getContext("2d"); for (let i = 0; i < n; i++) { if (hash(i, seed) < .25) continue; const [x, y] = down ? [0, i * 7] : [i * 5, 0], a = .3 + .7 * hash(i, seed + 9); if (hash(seed, i) > .5) { R(k, x + 1, y, 1, 5, c, a); R(k, x, y + 1, 1, 1, c, a); } else { R(k, x, y, 3, 1, c, a); R(k, x, y + 4, 3, 1, c, a); R(k, x, y + 1, 1, 3, c, a); R(k, x + 2, y + 1, 1, 3, c, a); } } return o; };
const roll = (im, y, off, a) => { q.globalAlpha = a; for (let x = cam.x - mod(cam.x - off, im.width); x < cam.x + cam.w; x += im.width) q.drawImage(im, Math.round(x), y); q.globalAlpha = 1; };
const size = pts => pts.reduce((n, p, i) => (i ? n + Math.abs(p[0] - pts[i - 1][0]) + Math.abs(p[1] - pts[i - 1][1]) : 0), 0);
// 一包数据沿着线走了 s 这么远，后面拖着尾巴
function packet(pts, s, c, tail = 10) { for (let i = tail; i >= 0; i--) { let r = s - i; if (r < 0) continue; for (let k = 1; k < pts.length; k++) { const [ax, ay] = pts[k - 1], [bx, by] = pts[k], n = Math.abs(bx - ax) + Math.abs(by - ay); if (r <= n) { R(q, ax + Math.sign(bx - ax) * r, ay + Math.sign(by - ay) * r, 1, 1, i > 2 ? c : "#fff", 1 - i / (tail + 1)); break; } r -= n; } } }
// 一条横线上，隔一段一包，朝一个方向跑
function lane(y, v, gap, c, a, t) { const f = Math.sign(v); for (let x = cam.x - 20 - mod(cam.x - 20 - v * t, gap); x < cam.x + cam.w + 20; x += gap) for (let i = 0; i < 14; i++) R(q, x - f * i, y, 1, 1, i > 2 ? c : "#fff", a * (1 - i / 14)); }
function stream(t) {
  for (const [im, y, v, a] of M.tapes) roll(im, y, v * t, a);
  if (M.doors) { lane(51, .07, 118, M.c, .75, t); lane(64, -.05, 150, M.c, .6, t); lane(WALL + 2 * DEEP, -.04, 170, M.c, .5, t); lane(WALL + 4 * DEEP, .06, 210, M.c, .5, t); lane(WALL + 6 * DEEP, -.05, 190, M.c, .45, t); for (const s of M.segs) if (s.x > cam.x - 12 && s.x < cam.x + cam.w) for (let y = 20; y < WALL - 6; y += 6) R(q, s.x + 4, y, 4, 2, "#fff", .8 * Math.max(0, 1 - mod(y + t * .045, 34) / 14)); return; }
  for (let i = 0; i < 14; i++) { const u = t / (2400 + hash(i, 31) * 2200) + hash(i, 32), e = Math.floor(u), s = (u - e) * 80, y = WALL + DEEP * Math.floor(1 + hash(i, e) * ((M.h - WALL) / DEEP - 1)), x = CELL * Math.floor(hash(e, i + 40) * M.w / CELL), f = hash(e, i) > .5 ? 1 : -1; q.globalAlpha = 1; packet(i % 2 ? [[x, y], [clamp(x + f * 70, 0, M.w), y]] : [[x, y], [x, clamp(y + f * 35, WALL + 2, M.h - 4)]], i % 2 ? s : s * FLAT, "#7fb4ff", 8); }
  for (const w of M.wires) { const n = size(w.pts) + 24, back = [...w.pts].reverse(); for (const i of [0, .5]) packet(w.pts, mod(t * .055 + i * n, n), w.c); packet(back, mod(t * .04 + n * .25, n), w.c); }
}

// ---------- 场景 ----------
export const ready = id => !!LESSONS[id], tall = () => innerHeight > innerWidth * 1.1;
const count = r => r.groups.flatMap(x => x.lessons);
function hall() {
  const up = tall(), { w, h, core: { x: cx, y: cy }, gates: at, wires: lines } = hallPlan(up), core = [cx, cy];
  const gates = ROUTES.map((r, i) => { const all = count(r), n = all.filter(l => ready(l.id)).length; return { ...at[i], to: r.id, c: HUE[r.id], icon: icon(r.id, "#ffffff"), title: r.title, sub: `${all.length} 课`, open: 1, tell: ["lead", `这是「${r.title}」的门。里面有 ${r.groups.map(x => x.title).slice(0, 3).join("、")}${r.groups.length > 3 ? "……" : ""}一共 ${all.length} 课，现在能学 ${n} 课。`] }; });
  if (town) gates.push({ ...hallPlan(up).town, to: "town", c: HUE.town, icon: icon("town", "#ffffff"), title: "回镇上", sub: "旧货码头", open: 1, word: "回镇上", tell: ["lead", "从这儿出去，就回到镇上了。"] });
  // 每扇门到中间那圈光之间有一条线，数据在上面来回跑
  const wires = lines.map((pts, i) => ({ pts, c: gates[i].c }));
  const bg = sheet(w, h), o = bg.getContext("2d"); R(o, 0, WALL, w, h - WALL, "#100d33");
  const lit = o.createRadialGradient(0, 0, 6, 0, 0, up ? 230 : 250); lit.addColorStop(0, "rgba(96,110,255,.5)"); lit.addColorStop(.5, "rgba(70,70,200,.2)"); lit.addColorStop(1, "rgba(20,16,70,0)"); o.save(); o.translate(cx, cy); o.scale(1, FLAT); o.fillStyle = lit; o.fillRect(-cx, (WALL - cy) / FLAT, w, (h - WALL) / FLAT); o.restore();
  floor(o, w, h - WALL);
  for (let x = 0; x < w; x += CELL) for (let y = WALL + 2 * DEEP; y < h; y += 2 * DEEP) R(o, x - (hash(x, y) > .8 ? 1 : 0), y, hash(x, y) > .8 ? 3 : 1, 1, "#bcd0ff", .55);
  wall(o, w, WALL); for (const [x, a] of [[0, 1], [w - 1, 1]]) R(o, x, 0, 1, h, "#8fdcff", .8 * a); R(o, 0, h - 1, w, 1, "#8fdcff", .9); R(o, 0, h - 3, w, 2, "#5c7dff", .35);
  for (const x of gates) glow(o, x.x, x.y + 12, 40, 40 * FLAT, x.c, .42); for (const { pts, c } of wires) pts.forEach(([x, y], i) => { if (!i) return; const [a, b] = pts[i - 1]; R(o, Math.min(a, x), Math.min(b, y), Math.abs(x - a) || 1, Math.abs(y - b) || 1, c, .45); R(o, a - 1, b - 1, 3, 3, c, .8); }); oval(o, ...core, CORE, CORE * FLAT, "#1c1a5c", .9); for (const [r, a] of [[CORE, .9], [CORE - 4, .45], [CORE - 12, .7]]) ring(o, ...core, r, r * FLAT, "#9fe6ff", a);
  return { id: "hall", w, h, bg, gates, core, wires, tapes: [[tape(90, 1, "#9fc4ff"), 9, .012, .5], [tape(90, 2, "#9fe6ff"), 21, -.02, .7], [tape(90, 3, "#c0a2ff"), 33, .009, .45]], box: [CELL, WALL + 10, w - CELL, h - DEEP], c: HUE.hall, sky: 0, tell: ["happy", `这里有四道门，每道门后面是一条路线。${matchMedia("(pointer: coarse)").matches ? "点一下地面，我就走过去；按住不放，我跟着你的手指走。" : "用方向键带我走，点一下地面也行。"}想快点，就打开左边的目录。`] };
}
// 地格：横 1 格 16 像素，往里 1 格 8 像素，每 4 格一条亮线
function floor(o, w, h) { for (let x = 0; x < w; x += CELL) R(o, x, WALL, 1, h, "#8f9bff", x % (4 * CELL) ? .14 : .32); for (let y = DEEP; y < h; y += DEEP) R(o, 0, WALL + y, w, 1, "#8f9bff", y % (4 * DEEP) ? .1 : .32); }
function wall(o, w, h) { const f = o.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "#15124a"); f.addColorStop(1, "#2b2680"); o.fillStyle = f; o.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) R(o, x, 0, 1, h, "#8f9bff", x % 64 ? .1 : .26); for (let i = 0; i < w / 7; i++) R(o, hash(i, 3) * w, 4 + hash(i, 5) * (h - 14), 1 + hash(i, 9) * 5, 1, "#9fc4ff", .12 + hash(i, 7) * .22); R(o, 0, 0, w, 1, "#8fdcff", .85); R(o, 0, h - 2, w, 1, "#8fdcff", .9); R(o, 0, h - 1, w, 1, "#dff6ff", .75); }
function corridor(r) {
  const c = HUE[r.id], home = { title: "回大厅", to: "", word: "回大厅", open: 1, c: "#cfe0ff", tell: ["lead", "从这儿回大厅，去看看别的路线。"] }, { w, h, home: ends, lessons, posts: segs } = corridorPlan(r), doors = [{ ...home, x: ends[0] }];
  for (const l of lessons) { const ok = ready(l.id); doors.push({ x: l.x, id: l.id, to: `${r.id}/${l.id}`, title: l.title, open: ok, c, tell: ok ? ["happy", `「${l.title}」能学，进去看看？`] : ["dots", `「${l.title}」还没做，这扇门打不开。亮着的门才能进。`] }); }
  doors.push({ ...home, x: ends[1] }); const bg = sheet(w, h), o = bg.getContext("2d"), fg = sheet(w, h), p = fg.getContext("2d"); wall(o, w, WALL); R(o, 0, 13, w, 1, c, .5); R(o, 0, 1, w, 12, c, .1);
  const f = o.createLinearGradient(0, WALL, 0, FLOOR); f.addColorStop(0, "#1d1a58"); f.addColorStop(1, "#0f0c32"); o.fillStyle = f; o.fillRect(0, WALL, w, FLOOR - WALL);
  floor(o, w, FLOOR - WALL); R(o, 0, FLOOR, w, 1, "#dff6ff", .9); R(o, 0, FLOOR + 1, w, 2, c, .55); R(o, 0, FLOOR + 3, w, 7, "#17134a");
  for (const s of segs) { R(o, s.x, 0, 12, WALL, c, .16); R(o, s.x, 0, 1, WALL, c, .8); R(o, s.x + 11, 0, 1, WALL, c, .8); for (let y = 20; y < WALL - 6; y += 6) R(o, s.x + 4, y, 4, 2, c, .5); }
  // 门单独画一层（fg），数据从门后面过
  for (const d of doors) { const X = d.x - DOORWAY.in / 2, Y = WALL - DOORWAY.h + 2; if (d.open) { glow(p, d.x, WALL + 10, 30, 30 * FLAT, d.c, .6); R(p, X - 2, Y - 2, DOORWAY.w, DOORWAY.h, d.c); R(p, X - 1, Y - 1, 32, 42, "#fff", .85); R(p, X, Y, 30, 41, "#0d0a2c"); }
    else { R(p, X, Y, 30, 41, "#0c0a28", .72); for (let y = Y + 4; y < WALL; y += 5) R(p, X + 2, y, 26, 1, "#6a70b8", .4); for (let i = 0; i < 41; i += 4) { R(p, X, Y + i, 1, 2, "#7d84c8", .75); R(p, X + 29, Y + i, 1, 2, "#7d84c8", .75); } for (let i = 0; i < 30; i += 4) R(p, X + i, Y, 2, 1, "#7d84c8", .75); R(p, d.x - 7, WALL - 30, 14, 17, "#0c0a28"); R(p, d.x - 5, WALL - 22, 10, 8, "#7d84c8"); R(p, d.x - 1, WALL - 20, 2, 4, "#0c0a28"); for (const u of [-4, 2]) R(p, d.x + u, WALL - 27, 2, 5, "#7d84c8"); R(p, d.x - 3, WALL - 29, 6, 2, "#7d84c8"); } }
  const all = count(r); return { id: r.id, w, h, bg, fg, tapes: [[tape(110, 4, c), 42, .011, .34], [tape(110, 5, c), 55, -.017, .3], [tape(110, 6, c), 69, .008, .26]], rain: [7, 8, 9].map(i => tape(40, i, c, 1)), gates: [], doors, segs, box: [12, WALL + 5, w - 12, FLOOR - 3], c, sky: 1, title: r.title, tell: ["happy", `这是「${r.title}」的走廊，一共 ${all.length} 课，亮着的门现在就能进。一直往前走，我会越跑越快。`] };
}

// ---------- 状态 ----------
let M = null, cam = {}, on = false, busy = false, near = null, goal = null, hold = null, born = 0, done = [], last = 0, lift = 0; const P = { x: 0, y: 0, d: "d", go: 0, run: 0, n: 0 }, keys = [], trail = [];
let say = () => {}, enter = () => {}, face = () => {}, town = false; // town：是从启明市的学堂进来的
export const setup = f => { ({ say, enter, face, town } = f); requestAnimationFrame(loop); };
export const where = () => ({ scene: M?.id, x: P.x, y: P.y, d: P.d, near: near?.to ?? null, title: near?.title, moving: !!P.go, act: doing?.k ?? null, on, busy, w: M?.w, doors: M && (M.doors ?? M.gates).map(d => ({ to: d.to, x: d.x, y: d.y ?? WALL, open: !!d.open, id: d.id })), cam });
// 进一个场景。from：从哪儿出来的（路线名或课号），就站在那个门口。beam：从目录传送来的，落下一道光
export function show(id, from, finished, beam) {
  done = finished; M = id === "hall" ? hall() : corridor(ROUTES.find(r => r.id === id)); const o = (M.doors ?? M.gates).find(d => (M.doors ? d.id === from && from : d.to === from));
  if (id === "hall" && !o) { [P.x, P.y] = M.core; born = performance.now(); } else if (o) { P.x = o.x; P.y = o.y ? o.y + 18 : WALL + 20; } else { P.x = 88; P.y = WALL + 26; }
  if (beam) born = performance.now(); still = performance.now(); fresh = true; doing = !beam && done.includes(from) ? { k: "cheer", t: still + 350 } : null; greet = doing && o;
  P.d = o || id === "hall" ? "d" : "r"; P.go = P.run = 0; goal = hold = null; near = from === "town" ? o : null; /* 刚从镇上进来，先介绍大厅，别急着说怎么回去 */ keys.length = trail.length = 0; busy = false; on = true; say(...M.tell);
}
export const hide = () => { on = false; keys.length = 0; goal = hold = null; };
addEventListener("resize", () => { if (on && M?.id === "hall" && (M.w < 200) !== tall()) show("hall", null, done); });

// ---------- 走 ----------
const DIR = { ArrowUp: "u", ArrowDown: "d", ArrowLeft: "l", ArrowRight: "r", KeyW: "u", KeyS: "d", KeyA: "l", KeyD: "r" }, STEP = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
addEventListener("keydown", e => { if (!on || e.ctrlKey || e.metaKey || e.altKey) return; const d = DIR[e.code]; if (d) { e.preventDefault(); goal = null; if (!keys.includes(d)) keys.push(d); } else if ((e.code === "Space" || e.code === "Enter") && !e.target.closest?.("button, a")) { e.preventDefault(); if (!e.repeat) act(); } else if (e.code === "Escape" && M.id !== "hall") go({ to: "", c: HUE.hall }); });
addEventListener("keyup", e => { const i = keys.indexOf(DIR[e.code]); if (i >= 0) keys.splice(i, 1); }); addEventListener("blur", () => { keys.length = 0; hold = null; });
export const act = () => { if (near && !busy) near.open ? walkTo(near) : say(...near.tell); };
const front = o => [o.x, o.y ? o.y + 14 : WALL + 14], way = ([x, y]) => route(M.gates, [P.x, P.y], [clamp(x, M.box[0], M.box[2]), clamp(y, M.box[1], M.box[3])]), walkTo = o => { goal = { pts: [...way(front(o)), ...(o.open ? [[o.x, o.y ? o.y - 2 : WALL - 4]] : [])], o }; };
const spot = e => { const r = cv.getBoundingClientRect(), k = cam.d / cam.z; return [(e.clientX - r.left) * k + cam.x, (e.clientY - r.top) * k + cam.y]; };
cv.addEventListener("pointerdown", e => { if (!on || busy) return; const [x, y] = spot(e), o = M.doors ? M.doors.find(d => Math.abs(d.x - x) < 31 && y > 13 && y < WALL + 3) : M.gates.filter(d => Math.abs(d.x - x) < 26 && y > d.y - 74 && y < d.y + 4).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; keys.length = 0; if (o) return walkTo(o); try { cv.setPointerCapture(e.pointerId); } catch {} hold = { e, t: performance.now() }; goal = { pts: way([x, y]) }; });
cv.addEventListener("pointermove", e => { if (hold) hold.e = e; }); for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { if (hold && performance.now() - hold.t > 260) goal = null; hold = null; });
export function go(o) { if (busy) return; busy = true; goal = hold = null; keys.length = 0; enter(o); }
function step(dt) {
  if (busy || performance.now() - born < 700) { P.go = 0; return; } if (hold && performance.now() - hold.t > 200) goal = { pts: way(spot(hold.e)) };
  const [x0, y0, x1, y1] = M.box; let dx = 0, dy = 0, far = 1e9; for (const k of keys) { dx += STEP[k][0]; dy += STEP[k][1]; }
  if (!keys.length && goal) { const [gx, gy] = goal.pts[0]; dx = gx - P.x; dy = gy - P.y; far = Math.hypot(dx, dy); if (far < 1.5) { goal.pts.shift(); if (!goal.pts.length) { const o = goal.o; goal = null; if (o && !o.open) { P.d = "u"; say(...o.tell); } } P.go = goal ? 1 : 0; return; } }
  const n = Math.hypot(dx, dy); P.go = n ? 1 : 0; if (!n) { P.run = 0; return; } dx /= n; dy /= n; const want = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? "l" : "r") : dy < 0 ? "u" : "d"; if (want !== P.d) { P.d = want; P.run = 0; }
  P.run = M.doors && Math.abs(dx) > .8 ? Math.min(1, P.run + dt / 1500) : 0; const v = Math.min(far, (82 + 190 * P.run ** 2) * dt / 1000), o = M.doors ? M.doors.find(d => Math.abs(d.x - P.x) < 12) : null; P.n += v;
  const gate = dy < 0 && M.gates.find(d => Math.abs(d.x - P.x) < PORTAL.w / 2 && P.y > d.y && (!goal || goal.o === d)); if (gate && Math.abs(gate.x - P.x) < 10 && P.y + dy * v < gate.y + FRONT) return go(gate); // 门洞正前方往上走才算进门，碰到门柱往门洞滑
  const [nx, ny] = goal ? [P.x + dx * v, P.y + dy * v] : bump(M.gates, P.x, P.y, dx * v, dy * v, !!gate), into = o?.open && (!goal || goal.o === o); P.x = clamp(nx, x0, x1); P.y = clamp(ny, into ? WALL - 4 : y0, y1);
  if (into && P.y < y0) { P.x += clamp(o.x - P.x, -v, v); if (P.y < WALL + 2) return go(o); }
}
function look() { let b = null, m = 1e9; for (const o of M.doors ?? M.gates) { const dx = Math.abs(o.x - P.x), dy = P.y - (o.y ?? WALL); if (dx < (M.doors ? 24 : 27) && dy > -4 && dy < (M.doors ? 40 : 48) && dx < m) { m = dx; b = o; } } if (b === near) return; near = b; if (b) say(b.tell[0], !done.includes(b.id) ? b.tell[1] : b.open ? `「${b.title}」学过了，再进去看一遍也行。` : `「${b.title}」你在课程网站上学过了。这扇门里还没做。`, b.open && (() => walkTo(b)), b.word ?? "进去"); else if (P.go) say(); }

// ---------- 画 ----------
// 竖屏：从第一排门的名字到 Mio 脚下是 215 像素，上下的卡片和话框占 200，要都放得下
function view() { const d = devicePixelRatio || 1, W = Math.round(innerWidth * d), H = Math.round(innerHeight * d), z = Math.max(1, Math.min(Math.round(H / 186), Math.floor(W / (tall() ? 146 : 312)), tall() ? Math.floor((H - 200 * d) / 215) : 99)), w = Math.ceil(W / z), h = Math.ceil(H / z); if (low.width !== w || low.height !== h) { low.width = w; low.height = h; } if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const fit = (p, m, v, k = .5) => (m <= v ? Math.round((m - v) * k) : clamp(Math.round(p - v / 2), 0, m - v)); cam = { x: fit(P.x, M.w, w), y: M.doors ? Math.round((M.h - h) * (tall() ? .46 : .55)) : fit(P.y - 14, M.h, h, .4), z, d, w, h };
  const s = $("strip"), over = s.hidden ? 0 : Math.max(0, P.y + 7 - cam.y - s.offsetTop * d / z); lift += Math.abs(over - lift) < 1 ? over - lift : (over - lift) * .2; cam.y += Math.round(lift); } // Mio 走到话框底下，画面就往上让一让
function sky(t) { const { w, h } = cam, f = q.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "#060518"); f.addColorStop(1, "#0d0a2e"); q.fillStyle = f; q.fillRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) { const x = (hash(i, 1) * 900 - cam.x * .12) % (w + 20), tw = .25 + .5 * Math.abs(Math.sin(t / 1400 + i)); R(q, x < 0 ? x + w + 20 : x, hash(i, 2) * h, 1, 1, i % 5 ? "#9fb0ff" : "#fff", tw); }
  if (!M.sky) return; const base = -cam.y, T = calm.matches ? 0 : t; for (let i = -1; i < w / 22 + 1; i++) { const n = i + Math.floor(cam.x * .18 / 22), im = M.rain[mod(n, 3)], x = Math.round(n * 22 - cam.x * .18 + hash(n, 41) * 12); q.globalAlpha = .16 + .3 * hash(n, 42); for (let y = mod(T * (.012 + .02 * hash(n, 43)) + hash(n, 44) * 280, im.height) - im.height; y < h; y += im.height) q.drawImage(im, x, Math.round(y)); } q.globalAlpha = 1; for (let i = 0; i < 46; i++) { const bw = 14 + hash(i, 4) * 22, bh = 14 + hash(i, 6) * 76, x = i * 27 - cam.x * .3 % 1242, X = x < -40 ? x + 1242 : x; if (X > w) continue; R(q, X, base - bh, bw, bh, "#14114a", .95); R(q, X, base - bh, bw, 1, M.c, .5); R(q, X, base - bh, 1, bh, "#6a74e0", .35); for (let y = 5; y < bh - 3; y += 6) for (let u = 4; u < bw - 3; u += 5) if (hash(i * 31 + u, y) > .62) R(q, X + u, base - bh + y, 2, 2, M.c, .32); if (i % 2) { const s = mod(T * .035 + hash(i, 45) * 90, 90); for (let j = 0; j < 8; j++) R(q, X + (bw >> 1), base - bh - s + j, 1, 1, j > 1 ? M.c : "#fff", (1 - j / 8) * (1 - s / 90)); } }
  for (let x = 32 - cam.x % 64; x < w; x += 64) for (let y = 0; y < 60; y += 2) R(q, x, M.h - cam.y + y, 6, 1, M.c, .22 * (1 - y / 60)); }
// 门里的光：竖着流动的一片
function field(x, y, w, h, c, t) { for (let j = 0; j < h; j++) { const k = j / h; R(q, x, y + j, w, 1, c, .22 + .5 * k * k + .1 * Math.sin(j * .7 - t / 160)); } for (let i = 0; i < 7; i++) { const u = (t / 1500 + hash(i, 8)) % 1; R(q, x + 1 + hash(i, 2) * (w - 3), y + h - u * h, 1, 3, "#fff", .8 * (1 - u)); } R(q, x, y + (t / 28) % h, w, 1, "#fff", .5); }
function gate(o, t) { const { x, y, c } = o, X = x - PORTAL.w / 2 + 1, Y = y - PORTAL.h + 1, r = PORTAL.ring; oval(q, x, y, r, r * FLAT, "#1b1858", .9); ring(q, x, y, r, r * FLAT, c, .95); ring(q, x, y, r - 6, (r - 6) * FLAT, c, .5); field(X + 3, Y + 5, PORTAL.in, PORTAL.h - 6, c, t); for (const u of [X - 1, X + 31]) { R(q, u, Y + 4, 4, 47, "#dfe6ff"); R(q, u + 1, Y + 4, 2, 47, c); for (let j = 8; j < 44; j += 9) R(q, u, Y + j, 4, 1, "#fff"); } R(q, X + 1, Y + 1, 32, 4, "#dfe6ff"); R(q, X + 3, Y + 2, 28, 2, c); R(q, X + 5, Y - 1, 24, 2, c, .8); const b = Math.round(Math.sin(t / 500 + x)); q.globalAlpha = .4; q.drawImage(o.icon, x - 8, Y + 19 + b); q.globalAlpha = 1; q.drawImage(o.icon, x - 7, Y + 18 + b); }
// Mio 的动作。走路：轮子转、手摆、头一颠一颠。停在门口：能进就跳一下，进不去就摇头。停下两秒先转过来看看两边（fresh），再站着才照 TURN 的顺序一样一样演，被打断了下次接着往后。每次打开网页从随便哪一样开始
const ACT = { hop: 620, cheer: 1700, shake: 900, wave: 1500, look: 1800 }, TURN = ["joy", "love", "shock", "wave", "star", "ask", "dizzy", "angry", "cry", "sleepy"]; let doing = null, greet = null, still = 0, turn = Math.floor(Math.random() * TURN.length), fresh = true, shown = null;
const beat = (t, ms, ...v) => v[Math.floor(t / ms) % v.length], rise = (k, t, xs, high = 15) => xs.map((x, i) => { const s = mod(t / 1200 + i / xs.length, 1); return [k, x + Math.sin(s * 5 + i * 2) * 2, -3 - s * high, 1 - s * s]; });
// 待机表情，名字跟 art.js 的 LOOK 和 FACE 一样。ms 演多久；move 怎么动（t 是演了多少毫秒，u 从 0 到 1）；marks 头顶飘什么：[图案, 离头顶左右多远, 上下多远, 多清楚, 是不是在脑后]
const MOOD = {
  joy: { ms: 2400, move: (m, t) => { m.up = Math.abs(Math.sin(t / 255)) * 4; m.la = beat(t, 200, 2, 3); m.ra = beat(t, 200, 3, 2); }, marks: t => rise("note", t, [-12, 12]) },
  love: { ms: 2800, move: (m, t) => { m.hx = beat(t, 350, -1, 0, 1, 0); m.hy = beat(t, 175, 0, 1); }, marks: t => rise("heart", t, [-9, 8, 0], 18) },
  shock: { ms: 1900, move: (m, t, u) => { m.up = u < .2 ? Math.sin(u * 5 * Math.PI) * 7 : 0; m.la = m.ra = u < .7 ? 3 : 0; }, marks: t => [["bang", 0, -7 + 6 * Math.max(0, 1 - t / 160), 1]] },
  star: { ms: 2400, move: (m, t) => { m.la = m.ra = 2; m.up = beat(t, 300, 0, 1); }, marks: t => [[-13, -1], [12, -5], [-6, -9], [15, 6]].flatMap(([x, y], i) => (beat(t + i * 210, 210, 1, 1, 0, 0) ? [["star", x, y, 1]] : [])) },
  ask: { ms: 2300, move: (m, t, u) => { m.hx = u < .5 ? 1 : -1; }, marks: t => [["what", 9, -5 - beat(t, 350, 0, 1), 1]] },
  dizzy: { ms: 3200, move: (m, t) => { m.eyes = beat(t, 160, "dizzy", "dizzy2"); m.hx = beat(t, 260, -1, 0, 1, 0); m.hy = beat(t, 260, 0, 1); m.la = beat(t, 260, 1, 0, -1, 0); m.ra = -m.la; }, marks: t => [0, 1, 2].map(i => { const a = t / 270 + i * 2.094; return ["star", Math.cos(a) * 13, -5 + Math.sin(a) * 3, 1, Math.sin(a) < 0]; }) },
  angry: { ms: 2600, move: (m, t, u) => { m.hx = u < .8 ? beat(t, 60, 0, 1) : 0; m.up = u < .8 ? beat(t, 130, 0, 1) : 0; m.la = m.ra = beat(t, 130, 0, 1); }, marks: t => [["anger", 9, -3 - beat(t, 160, 0, 1), 1], ...[-1, 1].map(d => { const s = mod(t / 520 + d * .25, 1); return ["puff", d * (11 + s * 7), 5 - s * 4, 1 - s]; })] },
  cry: { ms: 2600, move: (m, t) => { m.hy = 1; m.hx = beat(t, 110, 0, 0, 1, 0, 0, 0); }, marks: t => [-1, 1].map(d => { const s = mod(t / 650 + (d > 0 ? .5 : 0), 1); return ["drop", d * (10 + s * 5), 8 + s * 8 - Math.sin(s * 3.14) * 3, 1 - s * s]; }) },
  sleepy: { ms: 4200, move: (m, t, u) => { m.hy = u > .9 ? -1 : beat(t, 800, 0, 1); if (u > .9) m.eyes = "o"; }, marks: (t, u) => (u > .9 ? [] : [0, 1, 2].map(i => { const s = mod(t / 2100 + i / 3, 1); return ["zed", 7 + s * 9, 1 - s * 15, Math.sin(s * 3.14)]; })) },
};
export const play = k => { still = performance.now(); P.d = "d"; doing = { k, t: still }; }; // 马上演一个，给浏览器测试用
function motion(t) {
  if (P.go) { doing = greet = null; still = t; fresh = true; const f = Math.floor(P.n / 5) % 4, s = [0, 1, 0, -1][f]; return { d: P.d, up: 0, tread: Math.floor(P.n / 3) % 2, la: s, ra: -s, hy: f % 2 ? -1 : 0, hx: P.run > .5 ? { l: -1, r: 1 }[P.d] ?? 0 : 0 }; }
  if (calm.matches) return { d: P.d, up: 0 }; const ms = () => ACT[doing.k] ?? MOOD[doing.k].ms; if (near && near !== greet) { greet = near; doing = { k: near.open ? "hop" : "shake", t }; } if (doing && t - doing.t >= ms()) { doing = null; still = t; }
  if (!doing && t - still > 2000) { P.d = "d"; doing = { k: fresh ? "look" : TURN[turn++ % TURN.length], t }; fresh = false; } const m = { d: P.d, up: 0 }, k = doing?.k, at = doing ? t - doing.t : -1, u = doing ? at / ms() : -1;
  if (u < 0) { m.hy = Math.floor(t / 700) % 2; if (t % 3300 < 130) m.eyes = "b"; return m; }
  if (MOOD[k]) { m.eyes = k; MOOD[k].move(m, at, u); m.marks = MOOD[k].marks(at, u).map(([p, x, y, a, back]) => [p, x, y, a * Math.min(1, u * 12, (1 - u) * 12), back]); } else if (k === "hop" || k === "cheer") { m.up = Math.abs(Math.sin(u * Math.PI * (k === "hop" ? 1 : 3))) * 6; m.la = m.ra = m.up > 1 ? 2 : 0; if (k === "cheer") m.eyes = "h"; } else if (k === "shake") m.hx = [-1, 0, 1, 0][Math.floor(u * 12) % 4]; else if (k === "wave") { m.ra = 2 + (Math.floor(u * 9) % 2); m.eyes = "h"; } else { m.hx = u < .45 ? -1 : u < .55 ? 0 : 1; m.eyes = "lor"[m.hx + 1]; }
  return m;
}
function me(t) { const age = (t - born) / 700, x = Math.round(P.x), y = Math.round(P.y), m = age < 1 ? { d: P.d, up: 0 } : motion(t), im = pose(m.d, m), iw = im.width, ih = im.height, up = Math.round(m.up), mood = MOOD[doing?.k] ? doing.k : null, marks = back => { for (const [k, dx, dy, a, b] of m.marks ?? []) if (!!b === back) { const o = mark(k); q.globalAlpha = Math.max(0, a); q.drawImage(o, Math.round(x + dx - o.width / 2), Math.round(y - 17 - up + dy - o.height / 2)); } q.globalAlpha = 1; }; if (mood !== shown) face((shown = mood)); glow(q, x, y - 1, 16, 16 * FLAT, M.c, .7); if (P.run > .5) { trail.forEach(([a, b, o], i) => { q.globalAlpha = .07 * (i + 1); q.drawImage(o, a - iw / 2, b - ih); }); for (let i = 0; i < 5; i++) R(q, x - Math.sign(P.x - trail[0]?.[0] || 1) * (9 + mod(t / 14 + i * 5, 24)), y - 1 - hash(i, Math.floor(t / 90)) * 5, 2, 1, i % 2 ? M.c : "#fff", .75); } q.globalAlpha = 1; trail.push([x, y, im]); if (trail.length > 5) trail.shift();
  if (age < 1) { const h = Math.round(ih * age); R(q, x - 11, 0, 22, y, "#9fe6ff", .28 * (1 - age)); R(q, x - 4, 0, 8, y, "#fff", .4 * (1 - age)); if (h) q.drawImage(im, 0, ih - h, iw, h, x - iw / 2, y - h, iw, h); R(q, x - 11, y - h, 22, 1, "#fff"); return; } R(q, x - 6 + (up >> 1), y - 1, 12 - (up >> 1) * 2, 2, "#060418", .55); marks(true); q.drawImage(im, x - iw / 2, y - ih - up); marks(false); }
const css = v => v * cam.d, X = x => (x - cam.x) * cam.z, Y = y => (y - cam.y) * cam.z, FONT = '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
function text(s, x, y, size, c, { w = 700, glow: b = 0, align = "center", max } = {}) { g.font = `${w} ${Math.round(css(size))}px ${FONT}`; g.textAlign = align; g.textBaseline = "middle"; let rows = [s]; if (max && g.measureText(s).width > max) { const cut = s.indexOf("：") + 1; let i = cut > 1 && g.measureText(s.slice(cut)).width <= max ? cut : s.length; while (i > 1 && g.measureText(s.slice(0, i)).width > max) i--; if (/^[，。、：？！]/.test(s.slice(i))) i--; rows = [s.slice(0, i), s.slice(i)]; } const lh = css(size) * 1.24; g.shadowColor = b; g.shadowBlur = b ? css(9) : 0; g.fillStyle = c; rows.forEach((r, i) => g.fillText(r, x, y + (i - (rows.length - 1) / 2) * lh)); g.shadowBlur = 0; return rows.length; }
function labels(t) {
  const k = cam.z / cam.d; if (!M.doors) { for (const o of M.gates) { const s = clamp(6.4 * k, 20, 38); text(o.title, X(o.x), Y(o.y - 65), s, "#fff", { w: 900, glow: o.c }); text(o.sub, X(o.x), Y(o.y - 55), clamp(3.2 * k, 13, 18), o.c); } return; }
  const size = clamp(4.2 * k, 13, 19); for (const o of M.doors) { const x = X(o.x); if (x < -css(200) || x > cv.width + css(200)) continue; const ok = done.includes(o.id); if (o.open) { g.fillStyle = "rgba(10,8,40,.78)"; g.strokeStyle = o.c; g.lineWidth = css(1.500); g.beginPath(); g.roundRect(X(o.x - 30), Y(15), 60 * cam.z, 17 * cam.z, css(8)); g.fill(); g.stroke(); } text(o.title, x, Y(23.5), size, o.open ? "#fff" : "#a9aee0", { w: o.open ? 800 : 500, max: 56 * cam.z, glow: o.open && o === near ? o.c : 0 }); if (ok) { text("学完了", x, Y(WALL - (o.open ? 30 : 7)), clamp(3 * k, 12, 16), "#ffd98a", { w: 800, glow: "#ffb64a" }); } }
  for (const s of M.segs) { const a = X(s.x), b = X(s.to); if (b < 0 || a > cv.width) continue; g.font = `800 ${Math.round(css(clamp(4 * k, 14, 21)))}px ${FONT}`; const w = g.measureText(s.title).width + css(28), x = Math.min(Math.max(a + 15 * cam.z, css(12)), b - w); text(s.title, x, Y(7), clamp(4 * k, 14, 21), M.c, { w: 800, align: "left", glow: M.c }); }
}
function loop(t) {
  const dt = Math.min(50, t - last); last = t; requestAnimationFrame(loop); if (!on || !M) return; step(dt); if (!on) return; look(); view(); q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingEnabled = false; sky(t); q.translate(-cam.x, -cam.y); q.drawImage(M.bg, 0, 0); stream(calm.matches ? 0 : t);
  if (M.doors) { q.drawImage(M.fg, 0, 0); for (const o of M.doors) if (o.open && Math.abs(o.x - cam.x - cam.w / 2) < cam.w) field(o.x - DOORWAY.in / 2, WALL - DOORWAY.h + 2, DOORWAY.in, DOORWAY.h - 2, o.c, t); for (let x = Math.floor(cam.x / 24) * 24; x < cam.x + cam.w; x += 24) R(q, x + (t / 40) % 24, FLOOR - 6, 6, 1, M.c, .55); me(t); }
  else { for (let i = 0; i < 3; i++) { const u = (t / 3600 + i / 3) % 1; ring(q, ...M.core, CORE + u * 95, (CORE + u * 95) * FLAT, "#9fe6ff", .4 * (1 - u)); } R(q, 0, WALL + (t / 26) % (M.h - WALL), M.w, 1, "#9fe6ff", .16); const all = [...M.gates.map(o => [o.y, () => gate(o, t)]), [P.y, () => me(t)]].sort((a, b) => a[0] - b[0]); for (const o of all) o[1](); }
  for (let i = 0; i < 26; i++) { const u = (t / (5200 + i * 130) + hash(i, 11)) % 1; R(q, hash(i, 12) * M.w * (M.doors ? .08 : 1) + (M.doors ? cam.x + hash(i, 13) * cam.w : 0), M.h - 6 - u * (M.h - 20), 1, 1, i % 3 ? M.c : "#fff", .7 * Math.sin(u * 3.14)); }
  g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); g.drawImage(low, 0, 0, cam.w * cam.z, cam.h * cam.z); labels(t);
}
