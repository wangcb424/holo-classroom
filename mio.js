// Mio 悬浮助手。放进网页只要一行：<script src="mio.js"></script>，mio.css 放在它旁边。
// 网页想让它知道更多，就调 MIO.tell({...})，每一样都可以不给：
//   routes  课表，格式跟 全息课堂/routes.js 的 ROUTES 一样；给了才有「学哪一课」
//   done    学完的课号；学完一课再报一次，它就知道今天学了几课
//   at      现在这一课：{ id, title, hints }。hints 是由浅到深的几条提示，别写答案；也可以给一个函数，问的时候才算
//   go(id)  孩子点了「去这一课」，网页自己换过去
// 舱放哪儿：平时自己找左下角。网页给它留了位子，就写 <script src="mio.js" data-dock="#位子">：舱贴着那块地方的左下，位子藏起来它也跟着藏
// 网页的样式可以看 <mio-helper> 上的记号：awake 醒着，talking 正在说话或开着面板
(() => {
const { src, dataset: { dock: DOCK } } = document.currentScript, dock = DOCK && document.querySelector(DOCK), CSS_URL = new URL("mio.css", src).href, calm = matchMedia("(prefers-reduced-motion: reduce)"), narrow = matchMedia("(max-width: 600px), (max-height: 520px)");
const H = { routes: [], done: [], at: null, go: null };
const { sin, cos, abs, min, max, PI, sqrt, sign, round } = Math, RAD = PI / 180;

// ---------- 画 Mio ----------
// 尺寸照 全息课堂/art.js 的大头像：头宽 124，站着高 163，原点在两个轮子中间的地上。每个零件当成有厚度的盒子来画，所以能转身
const C = { head: "#2f4468", body: "#223253", neck: "#2a3c5c", chest: "#364a70", edge: "#46608c", slot: "#1c2942", dark: "#1b1b21", orange: "#fdb644", rust: "#d98a1c", cream: "#fdeadb", tire: "#232327", tread: "#4a4a55" };
// 一个姿势。x 往右、y 往上；yaw 整个人转身，head 头另外转；up 腿撑高多少；大写 L R 是左右手离肩膀（往外、往上、往前），小写 l r 是左右轮离原位；open 舱盖开多大，tuck 往屏幕边上缩多少
const REST = { x: 0, y: 0, rot: 0, sx: 1, sy: 1, yaw: 0, head: 0, tilt: 0, hx: 0, hy: 0, lean: 0, up: 0, Lx: 0, Ly: 0, Lz: 0, Rx: 0, Ry: 0, Rz: 0, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, roll: 0, look: 0, looky: 0, lid: 1, open: 1, tuck: 0 };
const box = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); };
const line = (g, d, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = "round"; g.stroke(typeof d === "string" ? new Path2D(d) : d); };
const dot = (g, x, y, r, f) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = f; g.fill(); };
// 屏幕上的脸，中心在 (0, 0)
const FACE = {
  o: (g, p) => { for (const x of [-17, 17]) box(g, x - 6, -10.5 * p.lid - 1, 12, max(3, 21 * p.lid), 1, "#fff"); },
  z: g => { box(g, -29, -3, 21, 6, 1, "#fff"); box(g, 8, -3, 21, 6, 1, "#fff"); },
  "^": g => line(g, "M-29 6q10-18 20 0M9 6q10-18 20 0", 6, "#fff"),
  ">": g => line(g, "M-27-10l14 9-14 9M27-10l-14 9 14 9", 6, "#fff"),
  O: g => { g.lineWidth = 5.5; g.strokeStyle = "#fff"; for (const x of [-18, 18]) { g.beginPath(); g.arc(x, -5, 10, 0, 7); g.stroke(); } dot(g, 0, 19, 5, "#fff"); },
  yawn: g => { line(g, "M-30-12q10 7 20 0M10-12q10 7 20 0", 5.5, "#fff"); g.beginPath(); g.ellipse(0, 13, 11, 12, 0, 0, 7); g.fillStyle = "#fff"; g.fill(); },
};
function drawMio(g, p) {
  const yaw = p.yaw * RAD, c = cos(yaw), s = sin(yaw), X = (x, z = 0) => x * c + z * s, near = (x, z = 0) => z * c - x * s;
  g.save(); g.translate(p.x, -p.y); if (p.rot) { g.translate(0, -82); g.rotate(p.rot * RAD); g.translate(0, 82); } g.scale(p.sx, p.sy);
  const legs = [["l", -1], ["r", 1]].map(([k, e]) => { const x = e * (53.5 + p[k + "x"]), z = p[k + "z"]; return { e, x: X(x, z), y: -24.5 - p[k + "y"], d: near(x, z) }; });
  const wheel = o => {
    line(g, `M${X(o.e * 28)} ${-32 - p.up}L${o.x} ${o.y}`, 12, C.chest); g.save(); g.translate(o.x, o.y); const w = 11.5 * abs(c) + 24.5 * abs(s); box(g, -w, -24.5, w * 2, 49, 6 + 18.5 * abs(s), C.tire);
    g.save(); g.clip(); for (let i = 0; i < 12; i++) { const a = p.roll / 24.5 + i * PI / 6; if (cos(a) > .1) line(g, `M${-w} ${24.5 * sin(a)}h${w * 2}`, 2.6 * cos(a) + .4, C.tread); } g.restore();
    if (abs(s) > .12) { g.translate(-sign(s) * 11.5 * c, 0); g.scale(abs(s), 1); dot(g, 0, 0, 22, C.tire); g.rotate(p.roll / 24.5 * (sign(s) || 1)); for (let i = 0; i < 5; i++) { g.rotate(PI * .4); line(g, "M0-9V-17", 5, C.tread); } dot(g, 0, 0, 9, C.orange); dot(g, 0, 0, 4, C.rust); } g.restore();
  };
  const fender = o => { const w = 16.5 * abs(c) + 25 * abs(s), x = o.x - o.e * 2 * c; g.beginPath(); g.moveTo(x - w, o.y - 17.5); g.lineTo(x - w, o.y - 28); g.ellipse(x, o.y - 28, w, 18.5, 0, PI, 0); g.lineTo(x + w, o.y - 17.5); g.closePath(); g.fillStyle = C.orange; g.fill(); };
  for (const o of legs) if (o.d < 8) { wheel(o); if (o.d < -8) fender(o); }
  // 身子、头、手一起跟着 lean 歪
  g.save(); g.translate(0, -24 - p.up); g.rotate(p.lean * RAD); g.translate(0, 24);
  const arms = [["L", -1], ["R", 1]].map(([k, e]) => { const x = e * (40 + p[k + "x"]), z = p[k + "z"]; return { k, sx: X(e * 40), sy: -77, x: X(x, z), y: -77 - p[k + "y"], d: near(x, z), e }; });
  const arm = a => {
    const dx = a.x - a.sx, dy = a.y - a.sy, d = sqrt(dx * dx + dy * dy); if (d < 5) return; const L = max(min(27, d * 1.1), d * .53), h = sqrt(max(0, L * L - d * d / 4)), side = (-dy * a.e + dx * .5) > 0 ? 1 : -1, ex = a.sx + dx / 2 - dy / d * h * side, ey = a.sy + dy / 2 + dx / d * h * side;
    line(g, `M${a.sx} ${a.sy}L${ex} ${ey}L${a.x} ${a.y}`, 11, C.orange); dot(g, ex, ey, 3.4, C.rust); const tool = p[a.k + "tool"]; if (tool) { g.save(); g.translate(a.x, a.y); tool(g); g.restore(); } dot(g, a.x, a.y, 9.5, C.rust); dot(g, a.x, a.y, 8, C.cream);
  };
  for (const a of arms) if (a.d < -12) arm(a);
  { const w = 42 * abs(c) + 28 * abs(s); box(g, -w, -73, w * 2, 58, [3, 3, 7, 7], C.body);
    g.save(); if (c > .04) { g.translate(28 * s, 0); g.scale(c, 1); box(g, -23, -76, 46, 31, 0, C.chest); box(g, -15, -67, 30, 11, 3, p.lamp ?? C.orange); g.fillStyle = C.cream; g.fill(new Path2D("M-18-43h36q3 0 4 3l6 19q1 5-4 5h-48q-5 0-4-5l6-19q1-3 4-3z")); for (const x of [-10.500, .5, 11.5]) line(g, `M${x + 1}-33l-2 8`, 5, C.body); } else if (c < -.04) { g.translate(-28 * s, 0); g.scale(-c, 1); box(g, -24, -62, 48, 34, 6, C.slot); for (const y of [-54, -45, -36]) line(g, `M-14 ${y}h28`, 4, C.edge); } g.restore(); }
  // 头，转轴在脖子上
  { const hyaw = (p.yaw + p.head) * RAD, c = cos(hyaw), s = sin(hyaw); box(g, -15, -93 - p.hy, 30, 22 + p.hy, 0, C.neck); g.save(); g.translate(p.hx, -89 - p.hy); g.rotate(p.tilt * RAD); const w = 62 * abs(c) + 42 * abs(s); box(g, -w, -74, w * 2, 74, 15, C.head); line(g, `M${15 - w} -72h${w * 2 - 30}`, 4, C.edge);
    if (abs(s) > .1) { g.save(); g.translate(-sign(s) * 62 * c, 0); g.scale(abs(s), 1); box(g, -14, -56, 28, 38, 9, C.orange); box(g, -7, -48, 14, 22, 5, C.rust); g.restore(); }
    if (c > .04) { g.save(); g.translate(42 * s, 0); g.scale(c, 1); box(g, -60.500, -47, 4.5, 20, 2, C.slot); box(g, 56, -47, 4.5, 20, 2, C.slot); box(g, -49, -68, 98, 62, 12, C.dark); for (const e of [1, -1]) { g.save(); g.scale(e, 1); line(g, "M-59-59v-4l10-11h17M-59-15v4l10 11h17", 9.5, C.orange); g.restore(); } g.beginPath(); g.roundRect(-49, -68, 98, 62, 12); g.clip(); g.translate(p.look * 9, -37 - p.looky * 9); FACE[p.face ?? "o"](g, p); g.restore(); }
    else if (c < -.04) { g.save(); g.translate(-42 * s, 0); g.scale(-c, 1); box(g, -44, -60, 88, 46, 10, C.slot); for (const x of [-26, 26]) box(g, x - 7, -44, 14, 14, 3, C.orange); g.restore(); } g.restore(); }
  for (const a of arms) if (a.d >= -12 && !p.low) arm(a);
  g.restore(); for (const o of legs) { if (o.d >= 8) wheel(o); if (o.d >= -8) fender(o); }
  if (p.low) { g.save(); g.translate(0, -24 - p.up); g.rotate(p.lean * RAD); g.translate(0, 24); for (const a of arms) arm(a); g.restore(); } // low：手伸到轮子前面
  g.restore();
}

// ---------- 画休眠舱 ----------
const POD = 74, NEXT_TO = 146; // 舱半宽；醒来站在离舱多远
function podBack(g, open) { if (open < 1) { g.save(); g.globalAlpha = 1 - open; box(g, -70, -50 - 68 * (1 - open), 140, 68 * (1 - open) + 8, [38 * (1 - open), 38 * (1 - open), 0, 0], "#d9d2f7"); g.restore(); } g.beginPath(); g.ellipse(0, -51, 71, 10, 0, 0, 7); g.fillStyle = "#3b3480"; g.fill(); }
function podFront(g, open, lamp) {
  g.beginPath(); g.moveTo(-POD, -52); g.quadraticCurveTo(0, -34, POD, -52); g.lineTo(POD, -30); g.quadraticCurveTo(POD, -4, 46, -4); g.lineTo(-46, -4); g.quadraticCurveTo(-POD, -4, -POD, -30); g.closePath(); g.fillStyle = "#f7f5ff"; g.fill(); g.save(); g.clip(); g.beginPath(); g.moveTo(-POD, -24); g.quadraticCurveTo(0, -6, POD, -24); g.lineTo(POD, 0); g.lineTo(-POD, 0); g.fillStyle = "#8f86e6"; g.fill(); line(g, `M${-POD} -52Q0 -34 ${POD} -52`, 7, C.orange); g.restore();
  line(g, `M${-POD} -50v20q0 26 28 26h92q28 0 28-26v-20`, 2.5, "#6a60c9"); box(g, -44, -5, 88, 6, 3, C.body); dot(g, 46, -31, 9, "#6a60c9"); dot(g, 46, -31, 6.5, lamp); /* 灯偏右，手机上只露出右半边也看得见 */
  if (open < 1) { const h = 68 * (1 - open), r = 38 * (1 - open); g.beginPath(); g.moveTo(-72, -51); g.lineTo(-72, -51 - h + r); g.quadraticCurveTo(-72, -51 - h, -72 + 38, -51 - h); g.lineTo(72 - 38, -51 - h); g.quadraticCurveTo(72, -51 - h, 72, -51 - h + r); g.lineTo(72, -51); g.quadraticCurveTo(0, -34, -72, -51); g.fillStyle = "rgba(150,200,255,.2)"; g.fill(); line(g, `M-72 -51V${-51 - h + r}Q-72 ${-51 - h} -34 ${-51 - h}H34Q72 ${-51 - h} 72 ${-51 - h + r}V-51`, 3, "#8f86e6"); if (h > 40) line(g, `M-58 ${-76}V${-51 - h + r + 6}Q-58 ${-40 - h} -44 ${-40 - h}`, 5, "rgba(255,255,255,.75)"); }
}

// ---------- 动作 ----------
// kf：关键帧，时间和数一对一对写，中间平滑过去。bump：在 c 前后 w 毫秒里鼓一下
const kf = (t, ...k) => { let i = 0; while (i + 2 < k.length && t >= k[i + 2]) i += 2; if (t <= k[0] || i + 2 >= k.length) return k[i + 1]; const u = (t - k[i]) / (k[i + 2] - k[i]); return k[i + 1] + (k[i + 3] - k[i + 1]) * u * u * (3 - 2 * u); };
const bump = (t, c, w) => (abs(t - c) < w ? .5 + .5 * cos((t - c) / w * PI) : 0), part = (t, a, b) => min(1, max(0, (t - a) / (b - a)));
const hands = (x, y, z = 0) => ({ Lx: x, Ly: y, Lz: z, Rx: x, Ry: y, Rz: z }), squash = k => ({ sy: 1 - k, sx: 1 + k * .7 });
// 东西在几个落点之间飞，时间隔得越久飞得越高。list：[毫秒, x, y]
const toss = (t, list) => { const i = max(0, list.findLastIndex(k => t >= k[0])), a = list[i], b = list[i + 1]; if (!b || t < a[0]) return [a[1], a[2]]; const u = (t - a[0]) / (b[0] - a[0]), d = (b[0] - a[0]) / 1000; return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + 190 * d * d * 4 * u * (1 - u)]; };
const ball = (g, x, y, a) => { g.save(); g.translate(x, -y); g.rotate(a); dot(g, 0, 0, 17, "#fff"); g.beginPath(); g.arc(0, 0, 17, 0, 7); g.clip(); g.fillStyle = "#8f58b8"; for (let i = 0; i < 3; i++) { g.rotate(PI * 2 / 3); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 18, 0, PI / 3); g.fill(); } g.restore(); g.beginPath(); g.arc(x, -y, 17, 0, 7); g.lineWidth = 2; g.strokeStyle = "#5a3b8c"; g.stroke(); };
const fly = (g, x, y, t) => { g.save(); g.translate(x, -y); g.rotate(-.2); const f = .25 + .75 * abs(sin(t / 60)); for (const e of [-1, 1]) { g.save(); g.scale(e * f, 1); g.fillStyle = "#b07be0"; g.beginPath(); g.ellipse(11, -7, 11, 9, -.5, 0, 7); g.fill(); g.fillStyle = "#fdb644"; g.beginPath(); g.ellipse(8, 7, 7, 7, .5, 0, 7); g.fill(); g.restore(); } line(g, "M0-8V9M0-8l-5-8M0-8l5-8", 2.6, "#3b2a63"); g.restore(); };
const spark = (g, x, y, k) => { if (k <= 0) return; g.save(); g.translate(x, -y); g.scale(k, k); g.fillStyle = "#ffd84d"; g.fill(new Path2D("M0-15Q2-2 15 0 2 2 0 15-2 2-15 0-2-2 0-15z")); g.restore(); };
const rag = g => { g.rotate(-.1); g.fillStyle = "#8ecbff"; g.fill(new Path2D("M-17-9q9-6 17-2t16-1l2 17q-8 6-17 2t-17 2z")); line(g, "M-9-3l3 9M2-4l2 9", 1.8, "#5fa5de"); };
const wrench = a => g => { g.rotate(a * RAD); line(g, "M0 12V-26", 8, "#a9b2c6"); g.lineWidth = 7; g.strokeStyle = "#a9b2c6"; g.beginPath(); g.arc(0, -36, 9, -.9, PI + .9); g.stroke(); };
const book = g => { g.translate(15, 0); g.fillStyle = "#5149d3"; g.fill(new Path2D("M-27-15h54v34h-54z")); g.fillStyle = "#fff"; g.fill(new Path2D("M0-12q-12-6-24-2v28q12-4 24 2 12-6 24-2v-28q-12-4-24 2z")); line(g, "M0-12v28M-18-6q6-2 12 0M-18 1q6-2 12 0M6-6q6-2 12 0M6 1q6-2 12 0", 1.8, "#b9b3e6"); };
const pad = g => { box(g, -15, -19, 30, 36, 3, "#fff"); box(g, -15, -19, 30, 7, 3, C.orange); line(g, "M-9-5h18M-9 2h18M-9 9h10", 2, "#b9b3e6"); }, pen = g => { g.rotate(-.6); line(g, "M0 10V-22", 5, "#5149d3"); line(g, "M0 10v5", 3, C.dark); };
const NOTE_BOOK = { Lx: -26, Ly: -30, Lz: 36, Ltool: pad };

// f(t, u)：演了多少毫秒、演到几分之几，返回跟 REST 不一样的地方。hold：演完停在最后，等人叫停。idle：没人理时轮着演。home：要在舱旁边演
const ACTS = {
  // —— 没人理时的八样 ——
  stretch: { idle: "伸懒腰", ms: 4000, f(t) { const pull = kf(t, 450, 0, 1000, 1, 3000, 1, 3250, 0), side = kf(t, 1200, 0, 1650, -11, 2050, -11, 2600, 11, 2950, 11, 3250, 0); return { up: kf(t, 0, 0, 380, -11, 1000, 26, 3000, 26, 3200, -9, 3500, 0), hy: 9 * pull, lean: side, tilt: side * .5, ...hands(kf(t, 0, 0, 400, -14, 1000, 4, 3000, 4, 3250, 46, 3600, 30, 3950, 0), kf(t, 0, 0, 400, -20, 1000, 104, 3000, 104, 3250, 16, 3600, -24, 3950, 0) + pull * sin(t / 24) * .8, kf(t, 0, 0, 400, 20, 900, 0)), face: t < 300 ? "o" : t < 3100 ? (t > 1000 ? ">" : "z") : "^", ...squash(bump(t, 3230, 190) * .08) }; } },
  ball: { idle: "踢小球", ms: 6500, f(t) {
    const at = [[0, 26, 62], [700, 26, 62], [1000, 70, 84], [1620, 72, 84], [2260, 70, 84], [3180, 0, 184], [3800, 4, 184], [4440, -2, 184], [5150, 0, 62]], [x, y] = toss(t, at), kick = [1000, 1620, 2260].reduce((s, c) => s + bump(t, c, 210), 0), nod = [3180, 3800, 4440].reduce((s, c) => s + bump(t, c, 150), 0), keep = t < 720 || t > 5100, k = part(t, 0, 350) * (1 - part(t, 5700, 6000));
    return { yaw: kf(t, 0, 0, 500, 24, 2300, 24, 2900, 0), rx: 10 * kick, ry: 25 * kick, rz: 14 * kick, lean: -7 * kick, up: kf(t, 2700, 0, 2950, -6, 3150, 5, 3400, 0) - 5 * nod, tilt: kf(t, 3000, 0, 3300, 4, 3900, -4, 4500, 3, 5000, 0), look: max(-1, min(1, x / 75)), looky: max(-1, min(1, (y - 120) / 65)), face: t > 5250 && t < 6100 ? "^" : "o", ...(keep ? { Lx: kf(t, 0, 0, 350, -20, 5150, -22, 5700, -22, 6100, 0), Rx: kf(t, 0, 0, 350, -8, 5150, -22, 5700, -22, 6100, 0), Ly: kf(t, 0, 0, 350, -22, 5700, -22, 6100, 0), Ry: kf(t, 0, 0, 350, -22, 5700, -22, 6100, 0), Lz: 30, Rz: 30 } : hands(kf(t, 720, 0, 1000, 34, 4700, 34, 5100, -20), kf(t, 720, -20, 1000, 4 , 4700, 8, 5100, -20) + 14 * kick, kf(t, 720, 26, 1000, 0, 4700, 0, 5100, 30))), prop: g => { g.globalAlpha = k; ball(g, x, y, t / 260); g.globalAlpha = 1; } }; } },
  headstand: { idle: "倒立", ms: 6000, f(t) { const down = part(t, 600, 800) * (1 - part(t, 4650, 4900)), on = t > 1150 && t < 4600, w = on ? sin((t - 1150) / 230) * 5 * kf(t, 1150, 1, 2600, .35, 3600, .8, 4500, .3) : 0, split = on ? sin((t - 1150) / 420) : 0;
    return { rot: kf(t, 480, 0, 1150, 180, 4600, 180, 5200, 360) + w, y: 34 * bump(t, 820, 330) + 38 * bump(t, 4900, 300), up: kf(t, 0, 0, 380, -12, 560, 4, 700, 0, 5150, 0, 5260, -11, 5500, 0), ...hands(kf(t, 0, 0, 380, 20, 900, 42, 4700, 42, 5150, 44, 5700, 44, 5980, 0), kf(t, 0, 0, 380, -40, 900, 86, 4700, 86, 5150, 30, 5700, 34, 5980, 0) - down * 2), lx: 8 * abs(split), rx: 8 * abs(split), ly: on ? -10 - 9 * split : 0, ry: on ? -10 + 9 * split : 0, roll: t > 1000 ? kf(t, 1000, 0, 2600, 260, 3600, 560, 4700, 680) : 0, face: t < 500 ? "o" : t < 1250 ? ">" : t < 4650 ? (t % 1700 < 900 ? "o" : "^") : t < 5150 ? ">" : "^", look: on ? -split * .7 : 0 }; } },
  wipe: { idle: "擦轮子", ms: 6400, f(t) { const right = t < 3100, q = right ? t : t - 2800, lift = kf(q, 300, 0, 750, 1, 2500, 1, 2900, 0), rub = q > 900 && q < 2100 ? 1 : 0, a = q / 95, side = right ? "r" : "l", H1 = right ? "R" : "L", H2 = right ? "L" : "R", e = right ? 1 : -1, shine = bump(q, 2330, 260);
    return { up: kf(t, 0, 0, 450, -15, 5800, -15, 6250, 0), yaw: -e * 24 * lift, tilt: e * 7 * lift, look: e * .5 * lift, looky: -.8 * lift, lx: 10 * part(t, 0, 450) * (1 - part(t, 5800, 6200)), rx: 10 * part(t, 0, 450) * (1 - part(t, 5800, 6200)), [side + "y"]: 24 * lift, [side + "z"]: 30 * lift, [H1 + "x"]: (22 + rub * cos(a) * 11) * lift, [H1 + "y"]: (-28 + rub * sin(a) * 12 + 26 * shine) * lift, [H1 + "z"]: 32 * lift, [H1 + "tool"]: lift > .3 ? rag : null, [H2 + "x"]: -14 * lift, [H2 + "y"]: -34 * lift, [H2 + "z"]: 34 * lift, low: lift > .05, roll: t * .05, face: shine > .3 ? "^" : "o", lid: rub ? .7 : 1, prop: g => { spark(g, e * 86, 82, shine); spark(g, e * 52, 100, bump(q, 2420, 200) * .6); } }; } },
  butterfly: { idle: "追蝴蝶", ms: 7200, f(t) {
    const perch = 172, bx = kf(t, 0, 190, 700, 96, 1100, 60, 1500, 2, 3150, 2, 3500, 70, 4100, 96, 4700, 150, 5300, 120, 6100, 230), by = kf(t, 0, 200, 700, 226, 1100, 190, 1500, perch, 3150, perch, 3500, 230, 4100, 190, 4700, 246, 5300, 214, 6100, 330) + (t > 1500 && t < 3150 ? 0 : sin(t / 110) * 7), px = kf(t, 3600, 0, 4500, 78, 5700, 78, 6900, 0), jump = max(0, sin(part(t, 4400, 5000) * PI)) * 46, dir = t > 5900 ? -1 : 1, going = max(bump(t, 4050, 480), bump(t, 6300, 620));
    return { x: px, y: jump, yaw: 52 * dir * going, lean: 6 * dir * going, roll: 0, look: max(-1, min(1, (bx - px) / 70)) * (t < 6000 ? 1 : 0), looky: t < 6000 ? kf(t, 400, .3, 1300, .9, 5200, .9, 5900, .5) : 0, tilt: t < 5900 ? kf(t, 0, 0, 600, 6, 1450, 0, 4400, 0, 4700, 7, 5800, 5, 6000, 0) : 0, hy: kf(t, 1400, 0, 1500, -4, 1700, 0) + jump * .12, up: kf(t, 4150, 0, 4350, -12, 4480, 8, 4980, 0, 5080, -10, 5350, 0), ...hands(kf(t, 1900, 0, 2900, 40, 3080, 40, 3170, -26, 3500, -20, 3800, 0, 4300, 0, 4600, 8, 5000, 8, 5300, 26, 5800, 24, 6100, 0), kf(t, 1900, 0, 2900, 92, 3080, 98, 3170, 106, 3500, 60, 3800, 0, 4300, 0, 4600, 112, 5000, 104, 5300, -20, 5800, -16, 6100, 0)), face: t > 3170 && t < 3600 ? "O" : t > 5300 && t < 5900 ? "z" : "o", lid: t > 1500 && t < 3150 ? .75 : 1, prop: g => t < 6100 && fly(g, bx, by, t > 1500 && t < 3150 ? t / 5 : t) }; } },
  sit: { idle: "坐在舱沿晃腿", home: true, ms: 7600, f(t) { const s = part(t, 420, 900) - part(t, 6700, 7180), up = 42 * s + 64 * (bump(t, 660, 260) + bump(t, 6940, 260)), on = kf(t, 950, 0, 1300, 1, 6300, 1, 6600, 0), w = t / 330;
    return { x: -NEXT_TO * kf(t, 420, 0, 900, 1, 6700, 1, 7180, 0), y: up, yaw: kf(t, 0, 0, 350, -40, 900, 0, 1300, 20, 6300, 20, 6650, 40, 7200, 0), up: kf(t, 0, 0, 280, -13, 420, 6, 560, 0, 6600, 0, 6680, 6, 6800, 0, 7180, 0, 7280, -11, 7580, 0), lx: on * 3, rx: on * 3, ly: on * (-27 + 9 * sin(w)), ry: on * (-27 - 9 * sin(w)), lz: on * (20 + 26 * sin(w)), rz: on * (20 - 26 * sin(w)), Lx: on * 14, Rx: on * 14, Ly: on * -52, Ry: on * -52, Lz: on * -4, Rz: on * -4, tilt: on * 6 * sin(w / 2), lean: on * -3 * sin(w / 2), look: on * sin(t / 900), looky: on * .4, face: t > 3300 && t < 5200 ? "^" : "o", ...squash(bump(t, 960, 130) * .06 + bump(t, 7260, 150) * .08) }; } },
  wrench: { idle: "拿扳手修自己", ms: 6600, f(t) { const turns = [2100, 2800, 3500], loose = 15 - turns.reduce((s, c) => s + 5 * part(t, c, c + 230), 0), drop = kf(t, 500, 0, 620, 1), swing = turns.reduce((s, c) => s + 46 * (part(t, c, c + 230) - part(t, c + 300, c + 620)), 0), work = kf(t, 1300, 0, 1750, 1, 4150, 1, 4500, 0), up = t > 4650 && t < 5450, [x, y] = toss(t, [[4650, 66, 96], [5450, 66, 96]]), nod = bump(t, 5850, 150) + bump(t, 6150, 150);
    return { tilt: loose * drop + 1.500 * sin(t / 50) * bump(t, 640, 140), hx: loose * .5 * drop, hy: -.35 * loose * drop - 5 * nod, looky: kf(t, 1000, 0, 1300, -.5, 4000, -.5, 4600, .9, 5400, .9, 5700, 0), look: kf(t, 900, 0, 1300, .8, 5400, .8, 5700, 0), Rx: kf(t, 900, 0, 1300, 22, 1750, 6, 4150, 6, 4600, 26, 5500, 26, 5750, 8, 6000, 0), Ry: kf(t, 900, 0, 1300, -30, 1750, -4, 4150, -4, 4600, 6, 4660, 24, 4900, 14, 5450, 14, 5750, -30, 6000, 0) - swing * .12, Rz: kf(t, 900, 0, 1300, 10, 1750, 22, 4150, 22, 4600, 0), Rtool: t > 1150 && t < 5800 && !up ? wrench(kf(t, 1300, 20, 1750, -62) + swing + kf(t, 4150, 0, 4600, 62)) : null, Lx: kf(t, 700, 0, 1000, 34, 4000, 34, 4400, 0), Ly: kf(t, 700, 0, 1000, 46, 4000, 46, 4400, 0), face: t > 540 && t < 1150 ? "O" : work > .5 && swing > 5 ? ">" : t > 5500 ? "^" : "o", prop: g => { if (up) { g.save(); g.translate(x, -y); wrench(t * .9)(g); g.restore(); } } }; } },
  dance: { idle: "跳舞", ms: 7000, f(t) { const b = t / 440, n = Math.floor(b), hit = 1 - (b - n), bop = -9 * hit * hit * part(t, 0, 200) * (1 - part(t, 6700, 7000)), P = [[30, -30, -40, 30], [-40, 30, 30, -30]]; let m;
    if (n < 4) m = { x: kf(t, 0, 0, 440, -26, 880, -26, 1320, 26, 1760, 26), yaw: kf(t, 0, 0, 300, -46, 760, -46, 1100, 46, 1600, 46, 1900, 0), roll: kf(t, 0, 0, 440, -26, 880, -26, 1320, 26), Lx: 34, Rx: 34, Ly: n % 2 ? 40 : -26, Ry: n % 2 ? -26 : 40 };
    else if (n < 8) m = { x: kf(t, 1760, 26, 2200, 0), Lx: 42, Rx: 42, Ly: n % 2 ? 58 : -42, Ry: n % 2 ? -42 : 58, lean: n % 2 ? 7 : -7, tilt: n % 2 ? -9 : 9, lx: 4, rx: 4 };
    else if (n < 11) m = { yaw: kf(t, 3520, 0, 4840, 720), Lx: 40, Rx: 40, Ly: 20, Ry: 20, up: 7 }; else if (n < 13) m = { up: kf(t, 4840, 0, 5100, -15), lx: 12, rx: 12, Lx: 14, Rx: 14, Ly: -40, Ry: -40, looky: -.6 }; else m = { up: kf(t, 5720, -15, 5900, 16, 6500, 12, 6900, 0), lean: kf(t, 5720, 0, 5900, -9, 6500, -9, 6900, 0), Lx: kf(t, 6500, 34, 6950, 0), Ly: kf(t, 6500, -36, 6950, 0), Rx: kf(t, 5720, 14, 5900, 40, 6500, 40, 6950, 0), Ry: kf(t, 5720, -40, 5900, 82, 6500, 82, 6950, 0), tilt: kf(t, 5720, 0, 5900, 8, 6500, 8, 6900, 0) };
    return { ...m, up: (m.up ?? 0) + bop, face: n < 4 || n > 12 ? "^" : "o" }; } },
  // —— 起身、回舱 ——
  wake: { ms: 3300, f(t) { const u = part(t, 2250, 2750), out = u > .35; return { x: -NEXT_TO * (1 - u), y: kf(t, 850, -55, 1450, 14, 1750, 6) * (1 - u) + 62 * 4 * u * (1 - u), inPod: !out, open: kf(t, 450, 0, 900, 1), tuck: kf(t, 0, 1, 450, 0), tilt: kf(t, 100, 4, 420, 0), ...hands(kf(t, 1000, 0, 1450, 8, 1850, 8, 2100, 24, 2750, 40, 3000, 34, 3280, 0), kf(t, 1000, 0, 1450, 100, 1850, 100, 2100, -10, 2450, 60, 2800, 14, 3280, 0)), hy: kf(t, 1100, 0, 1450, 9, 1850, 9, 2050, 0), yaw: kf(t, 2000, 0, 2250, 40, 2600, 40, 2850, 0), roll: 0, face: t < 300 ? "z" : t < 1150 ? "o" : t < 1850 ? "yawn" : t < 2700 ? "o" : "^", lid: kf(t, 300, .1, 600, .6, 1000, .5, 1900, .5, 2100, 1), up: kf(t, 2080, 0, 2200, -10, 2280, 6, 2600, 0, 2740, 0, 2830, -12, 3080, 0) }; } },
  sleep: { ms: 3900, f(t) { const u = part(t, 1500, 2000); return { x: -NEXT_TO * u, y: kf(t, 2100, 6, 2800, -55) * u + 62 * 4 * u * (1 - u), inPod: u > .62, open: kf(t, 2900, 1, 3350, 0), tuck: kf(t, 3400, 0, 3880, 1), Rx: kf(t, 0, 0, 380, -16, 950, -16, 1250, 0), Ry: kf(t, 0, 0, 380, 24, 950, 24, 1250, 0), Rz: 44, Lx: kf(t, 0, 0, 380, 16, 950, 22, 1250, 0), Ly: kf(t, 0, 0, 380, 92, 950, 92, 1250, 0), hy: kf(t, 0, 0, 380, 7, 950, 7, 1250, 0), tilt: kf(t, 0, 0, 380, -6, 950, -6, 1250, 0, 2500, 0, 2900, 4), yaw: kf(t, 1100, 0, 1400, -46, 1900, -46, 2150, 0), face: t < 200 ? "o" : t < 1050 ? "yawn" : t < 2150 ? "o" : "z", lid: .55, up: kf(t, 1300, 0, 1440, -11, 1540, 6, 1800, 0) }; } },
  breath: { ms: 1800, f: (t, u) => ({ ...ASLEEP, hy: 3.500 * sin(u * PI), tilt: 4 + 1.500 * sin(u * PI) }) },
  // —— 有人理的时候 ——
  hi: { ms: 700, f: (t, u) => ({ y: 20 * max(0, sin(part(t, 130, 480) * PI)), up: kf(t, 0, 0, 120, -9, 200, 4, 460, 0, 540, -7, 700, 0), ...hands(22 * sin(u * PI), 18 * sin(u * PI)), face: "^" }) },
  talk: { ms: 1100, f: (t, u) => { const k = sin(u * PI); return { Rx: 28 * k, Ry: -14 * k + 7 * sin(t / 90) * k, Rz: 22 * k, tilt: 3 * sin(t / 160) * k, looky: .5 * k }; } },
  point: { ms: 1500, f: (t, u) => { const k = kf(u, 0, 0, .25, 1, .8, 1, 1, 0); return { Rx: 30 * k, Ry: 82 * k + 5 * sin(t / 90) * k, tilt: -5 * k, looky: .9 * k, look: .5 * k, up: 5 * k }; } },
  shrug: { ms: 1300, f: (t, u) => { const k = kf(u, 0, 0, .25, 1, .7, 1, 1, 0); return { ...hands(36 * k, 4 * k), tilt: 10 * k, hy: -5 * k }; } },
  write: { ms: 2000, f: (t, u) => { const k = kf(u, 0, 0, .15, 1, .85, 1, 1, 0); return { ...(k > .3 ? NOTE_BOOK : {}), Rx: -24 * k + 5 * sin(t / 70), Ry: -24 * k + 3 * cos(t / 70), Rz: 40 * k, Rtool: k > .3 ? pen : null, looky: -.9 * k, tilt: -4 * k, face: u > .85 ? "^" : "o" }; } },
  cheer: { ms: 1300, f: (t, u) => { const k = sin(u * PI); return { y: 34 * abs(sin(u * PI * 2)), ...hands(18 * k, 92 * k), up: -9 * bump(u, .5, .1) - 9 * bump(u, .96, .08), face: "^" }; } },
  listen: { ms: 350, hold: true, f: t => { const k = kf(t, 0, 0, 350, 1); return { Rx: 30 * k, Ry: 34 * k, Rz: 6 * k, lean: 6 * k, tilt: 7 * k, look: .4 * k }; } },
  book: { ms: 450, hold: true, f: t => { const k = kf(t, 0, 0, 350, 1); return { Lx: -26 * k, Rx: -12 * k, Ly: -24 * k, Ry: -28 * k, Lz: 34 * k, Rz: 34 * k, Ltool: k > .4 ? book : null, looky: -.8 * k, look: kf(t, 0, 0, 450, -.4), tilt: 3 * k }; } },
  held: { ms: 200, hold: true, f: t => { const k = kf(t, 0, 0, 200, 1), s = calm.matches ? 0 : (drag.swing = max(-50, min(50, drag.swing + (drag.v = drag.v * .9 - drag.swing * .06)))); return { y: drag.y, rot: s, ...hands(26 * k, 40 * k), ly: -11 * k, ry: -11 * k, lx: -4 * k + s * .3, rx: -4 * k - s * .3, face: "O", looky: .7 * k }; } },
  // —— 跟我动一动 ——
  reach: { ms: 7000, f(t) { const k = kf(t % 3500, 0, 0, 900, 1, 2600, 1, 3400, 0); return { up: 24 * k, hy: 8 * k, ...hands(6 * k, 104 * k), looky: .8 * k, face: k > .9 ? "^" : "o" }; } },
  bend: { ms: 8000, f(t) { const s = sin(t / 8000 * PI * 4), k = part(t, 0, 500) * (1 - part(t, 7500, 8000)); return { up: 10 * k, lean: 17 * s, tilt: 7 * s, Lx: (s > 0 ? 6 : 20) * k, Ly: (s > 0 ? 104 : -34) * k, Rx: (s > 0 ? 20 : 6) * k, Ry: (s > 0 ? -34 : 104) * k }; } },
  circles: { ms: 8000, f(t) { const a = t / 1000 * PI, k = part(t, 0, 500) * (1 - part(t, 7500, 8000)); return { ...hands((22 + 26 * sin(a)) * k, (26 - 66 * cos(a)) * k), up: 3 * k - 3 * cos(a) * k }; } },
  squat: { ms: 10000, f(t) { const d = t / 10000 * 5 % 1, k = kf(d, 0, 0, .4, 1, .55, 1, .95, 0); return { up: 18 - 33 * k - 18 * (1 - part(t, 0, 400)) - 18 * part(t, 9600, 10000), lx: 9 * k, rx: 9 * k, ...hands(8 + 4 * k, -20 + 22 * k, 40 * k), face: k > .7 ? ">" : "o" }; } },
  far: { ms: 12000, f(t) { const k = kf(t, 0, 0, 600, 1, 11400, 1, 12000, 0); return { Rx: 12 * k, Ry: 78 * k, Rz: 30 * k, head: 26 * sin(t / 1900) * k, up: 8 * k, looky: .3 * k, lid: t % 1500 < 170 ? .1 : 1 }; } },
};
const IDLE = Object.keys(ACTS).filter(k => ACTS[k].idle), ASLEEP = { x: -NEXT_TO, y: -55, tilt: 4, face: "z", open: 0, tuck: 1, inPod: true };

// ---------- 查词用的解释，按课里讲的写。竖线隔开的是同一个词的几种叫法 ----------
const WORDS = [
  ["人工智能|AI", "能认图、聊天、翻译的电脑程序。这些事以前要靠人来做。它会做错。"], ["大模型|语言模型|模型", "读过很多很多文字，学会接着往下写的程序。"], ["提示词|prompt", "你写给 AI 的话。说清要做什么、给谁看，它才做得对。"], ["词元|token", "AI 把一句话切成的小块，有时是一个字，有时是一个词。"], ["概率|可能性", "一件事有多大可能发生。0 是不会发生，1 是一定发生。"], ["上下文", "这次聊天里，AI 现在看得到的那些话。太长了，前面的就会被挤掉。"], ["幻觉", "AI 说得很顺，内容却是假的。所以要查一查。"], ["依据|出处", "这句话是凭什么说的，比如哪份资料的哪一句。"],
  ["训练数据", "教 AI 用的例子。例子偏了，它学到的也会偏。"], ["训练", "给程序看很多例子，让它一点一点改自己，越做越准。"], ["神经元", "模型里的一个小计算：把几个数各乘一个权重，加起来，再决定输出多大。"], ["神经网络", "很多神经元，一层接一层连在一起。"], ["权重", "一个数，表示这条线索有多重要。"], ["损失|误差", "猜的和正确的差多远。差得越少越好。"], ["梯度下降|梯度", "像蒙着眼睛下山：每次朝最陡的下坡走一小步，误差就一点点变小。"], ["卷积", "拿一个小窗口，在图上一格一格地挪，每到一处算一算，找出边缘这样的线索。"], ["像素", "图片上的一个小格子，一格一种颜色。"], ["注意力", "处理一个词的时候，AI 算一算句子里别的词，哪个该多看一点。"], ["词向量|向量", "一串数字，用来表示一个词。意思近的词，数字也近。"], ["多模态", "不只会看文字，还能看图、听声音。"],
  ["深度伪造|换脸", "用 AI 造出来的假脸、假声音，看着像真人。"], ["智能体|agent", "不光会说，还能自己一步一步用工具做事的 AI。"], ["提示注入", "有人把命令藏在网页或文件里，想骗 AI 照着做。"], ["分词", "把一句话切成一块一块，电脑才好处理。"], ["情感分析", "判断一句话是在夸，还是在骂。"], ["平均数", "全部加起来，再除以个数。里面有一个特别大的数，它就会被带偏。"], ["中位数", "从小到大排好队，站在正中间的那个数。"], ["因果", "一件事引起了另一件事。两件事一起变，不一定就是因果。"], ["对照", "留一个比较对象：只有一个条件不一样，别的都一样，才看得出是谁起的作用。"], ["偏见", "对某些人不公平的看法。AI 会从例子里把它学过来。"], ["隐私", "不想让别人随便知道的事，比如住址、电话、密码。别告诉 AI。"],
  ["变量", "一个有名字的盒子，里面放一个值，可以换。"], ["赋值", "把一个值放进变量里。写成一个等号。"], ["循环", "让电脑把同一段事重复做几遍。"], ["累计|累加", "每一轮都往总数里加一点，最后得到全部的和。"], ["条件判断", "如果这样，就做这个；不然，就做那个。"], ["列表|数组", "一排编了号的格子，按顺序放东西。编号从 0 开始。"], ["字典", "按名字找东西的盒子，像查通讯录。"], ["函数", "一段起了名字的代码，叫一声名字就能用。"], ["参数", "交给函数的东西，它拿来算。"], ["返回值", "函数做完，交回来的结果。"], ["bug", "程序里的毛病，让它做的跟你想的不一样。"], ["测试用例|用例", "先写好给程序什么、该得到什么，再拿去试。"], ["边界", "刚好卡在分界上的数，比如「满 10 人」里的 10。程序常在这里出错。"], ["range", "Python 里的一串数。range(1, 4) 是 1、2、3，最后那个 4 不算。"], ["print", "让程序把结果显示出来。"],
  ["HTML", "写网页内容的语言：哪里是标题，哪里是图。"], ["CSS", "管网页长什么样的语言：颜色、大小、空隙。"], ["JavaScript", "让网页动起来的语言，比如点了按钮有反应。"], ["SQL", "跟数据库要数据时用的语言。"], ["JSON", "写数据的一种格式，人和程序都看得懂。"], ["数据库", "存很多数据的地方，像一柜子表格。"], ["算法", "解决一件事的一步一步的办法。"],
];

// ---------- 台子：一张画布，两个看不见的按钮（Mio 和空舱），一块面板 ----------
const root = document.createElement("mio-helper"), ui = root.attachShadow({ mode: "open" }), $ = id => ui.getElementById(id);
const pic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const TOOLS = { next: ["学哪一课", "M4 21V4M4 5h12l-2.500 4L16 13H4M20 21H4"], hint: ["给点提示", "M9 18h6M10 21h4M8 14.500A6 6 0 1 1 16 14.500c-.8.700-1 1.500-1 1.500H9s-.2-.8-1-1.500z"], read: ["读给我听", "M4 10v4h3.500L12 18V6l-4.500 4zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"], mean: ["什么意思", "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20M8.700 8.800a1.900 1.900 0 1 1 2.600 2c-.6.300-.8.600-.8 1.200M10.500 14v.1"], note: ["记下不懂", "M6 3h12v18l-6-4-6 4zM10 8.500a2 2 0 1 1 2.600 1.900c-.4.200-.6.500-.6 1M12 13.600v.1"], rest: ["歇一歇", "M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8 3v2.500M12.500 3v2.500"] };
ui.innerHTML = `<link rel="stylesheet" href="${CSS_URL}"><div id="all" hidden>
<div id="ring" hidden></div>
<section id="panel" role="dialog" aria-label="Mio 的小面板" aria-describedby="said" hidden><button id="shut" aria-label="收起面板">${pic("M6 6l12 12M18 6L6 18")}</button><p id="said" role="status"></p><div id="cite" hidden><q></q><button aria-label="不用这段话">${pic("M7 7l10 10M17 7L7 17")}</button></div><div id="more"></div><div id="acts"></div>
<div id="tools">${Object.entries(TOOLS).map(([k, [t, d]]) => `<button data-tool="${k}">${pic(d)}<span>${t}</span></button>`).join("")}</div>
<form id="talk"><input id="in" aria-label="跟 Mio 说话" placeholder="跟我说点什么" maxlength="80" autocomplete="off" enterkeyhint="send"><button type="button" id="mic" aria-label="开口说" aria-pressed="false">${pic("M12 15a3.500 3.500 0 0 0 3.500-3.500v-5a3.500 3.500 0 0 0-7 0v5A3.500 3.500 0 0 0 12 15zM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3")}</button><button id="send">说</button></form><button id="bye">回舱里睡</button></section>
<p id="chip" role="status"></p><p id="sr" role="status"></p><button id="bed" hidden aria-label="叫 Mio 回舱里睡"></button><button id="me"></button><canvas id="cv" aria-hidden="true"></canvas></div>`;
let dressed = false; const turnUp = () => { const off = !dressed || (DOCK && !dock?.offsetWidth); if (off) close(); else if ($("all").hidden) care(); $("all").hidden = off; if (!off) fit(); };
ui.querySelector("link").onload = () => { dressed = true; turnUp(); }; document.body.append(root); if (dock) new ResizeObserver(turnUp).observe(dock);
// 在这里按键、点按，网页自己的快捷键不该跟着动
for (const k of ["keydown", "keyup", "keypress", "pointerdown", "mousedown", "touchstart", "click"]) root.addEventListener(k, e => e.stopPropagation());
ui.addEventListener("mousedown", e => e.target.id !== "in" && e.preventDefault()); // 点按钮不要把网页上选中的字弄没

const cv = $("cv"), g = cv.getContext("2d"), me = $("me"), K = () => (narrow.matches ? .46 : .56), home = () => edge + POD * K();
let mode = "asleep", act = null, last = { ...REST, ...ASLEEP }, from = null, mixT = 0, raf = 0, base = 0, edge = 10, floor = 8, W = 0, HH = 0, drag = null, want = false, blink = 0;
let cared = 0, nextAct = 0, turn = Math.floor(Math.random() * IDLE.length), typed = -1e9, chipT = 0, told = false; const now = () => performance.now(), spot = () => home() + NEXT_TO * K();
function pose(t) {
  const at = act ? t - act.t0 : 0, a = act && ACTS[act.k], p = { ...REST, face: "o", ...(mode === "asleep" ? ASLEEP : null), ...(a ? a.f(min(at, a.ms), min(1, at / a.ms)) : null) };
  if (t < blink) p.lid = .1; if (from) { const u = calm.matches ? 1 : part(t, mixT, mixT + 240), k = u * u * (3 - 2 * u); if (u >= 1) from = null; else for (const n in REST) p[n] = from[n] + (p[n] - from[n]) * k; } return p;
}
function paint(t) {
  raf = 0; if (act && !ACTS[act.k].hold && (calm.matches || t - act.t0 >= ACTS[act.k].ms)) { const { then } = act; last = pose(act.t0 + ACTS[act.k].ms); last.rot %= 360; last.yaw %= 360; last.roll = 0; act = null; from = last; mixT = t; then?.(); }
  const p = (last = pose(t)), k = K(), d = devicePixelRatio || 1, lamp = mode !== "asleep" ? "#6fe0a0" : tired() ? C.orange : "#a8d8ff", tuck = narrow.matches && !dock ? p.tuck * (home() - 26 + POD * k) : 0;
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, HH); const at = (x, f) => { g.save(); g.translate(x, HH - floor); g.scale(k, k); f(); g.restore(); }, pod = f => at(home() - tuck, f);
  pod(() => podBack(g, p.open)); if (p.inPod) pod(() => { g.beginPath(); g.rect(-400, -500, 800, 455); g.rect(-71, -46, 142, 40); g.clip(); drawMio(g, { ...p, x: p.x + NEXT_TO }); }); pod(() => podFront(g, p.open, lamp));
  if (!p.inPod) at(base, () => { const h = max(0, 1 - p.y / 220); g.beginPath(); g.ellipse(p.x, 1, 62 * h + 6, 7 * h + 1, 0, 0, 7); g.fillStyle = `rgba(30,22,70,${.2 * h})`; if (!drag && !(p.y > 25 && p.x < -100)) g.fill(); drawMio(g, p); g.save(); p.prop?.(g); g.restore(); });
  const w = 124 * k, h = 166 * k; if (mode === "asleep") { const x = max(0, home() - tuck - POD * k); place(me, x, floor, home() - tuck + POD * k - x, 124 * k); } else place(me, base + p.x * k - w / 2, floor + max(0, p.y * k), w, h);
  if ((act && !(ACTS[act.k].hold && t - act.t0 > ACTS[act.k].ms)) || from || drag || t < blink) go();
}
const go = () => { raf ||= requestAnimationFrame(paint); }, place = (e, x, b, w, h) => { e.style.cssText = `transform:translate(${x.toFixed(1)}px,${(-b).toFixed(1)}px);width:${w.toFixed(1)}px;height:${h.toFixed(1)}px`; };
function run(k, then) { from = act || from ? last : { ...last }; mixT = now(); act = { k, t0: calm.matches && ACTS[k].hold ? -1e9 : now(), then }; go(); }
const stop = () => { if (act) { from = last; mixT = now(); act = null; go(); } };
// 换个地方站：原来的画面接着，不跳
const move = b => { const d = (base - b) / K(); for (const q of [last, from]) if (q) q.x += d; base = b; };
function roll(b, then) { const k = K(), d = (b - base) / k; if (abs(d) < 4) return then?.(); const ms = calm.matches ? 1 : 350 + abs(d) * 2.6, s = sign(d); move(b); ACTS.roll = { ms, f: (t, u) => { const v = kf(u, 0, 0, .25, 1, .8, 1, 1, 0), q = u * u * (3 - 2 * u); return { x: -d * (1 - q), yaw: 58 * s * v, lean: 7 * s * v, roll: d * q, look: .3, ...hands(12 * v, -30 * v, -8 * v) }; } }; run("roll", then); }

// ---------- 站哪儿、画布多大 ----------
// 休眠时画布只有舱那么大；醒着是贴着底边的一条；被拎起来才铺满
function fit() {
  const k = K(); park(); W = mode === "asleep" ? home() + POD * k + 4 : innerWidth; HH = drag ? innerHeight : min(innerHeight, floor + (mode === "asleep" ? 128 : 350) * k);
  const d = devicePixelRatio || 1; cv.width = W * d; cv.height = HH * d; cv.style.cssText = `width:${W}px;height:${HH}px`; const b = min(max(base || spot(), spot()), max(spot(), innerWidth - 66 * k)); if (base && b !== base && !drag) { from = last; mixT = now(); move(b); } else base = drag ? base : b; place($("bed"), home() - POD * k, floor, POD * 2 * k, 62 * k); lay(); paint(now());
}
// 舱底下压着网页固定住的按钮、链接，就往上挪，直到不压着。会跟着网页滚走的不算，整屏那么大的也不算
const fixed = e => { if (document.documentElement.scrollHeight <= innerHeight + 1) return true; for (; e; e = e.parentElement) if (/fixed|sticky/.test(getComputedStyle(e).position)) return true; };
function park() {
  if (dock) { const b = dock.getBoundingClientRect(); edge = b.left; floor = innerHeight - b.bottom; return; }
  const k = K(), r = narrow.matches ? 26 : home() + POD * k, l = narrow.matches ? 2 : 12, top = 122 * k, hit = b => [.05, .35, .65, .95].some(u => [l, (l + r) / 2, r - 2].some(x => document.elementsFromPoint(x, innerHeight - b - top * u).some(e => { const n = e !== root && e.closest("a[href],button,input,select,textarea,summary,label,[role=button],[onclick]"), q = n && n.getBoundingClientRect(); return q && q.width * q.height < innerWidth * innerHeight / 3 && fixed(n); })));
  let b = 8; while (b < innerHeight * .6 && hit(b)) b += 8; floor = b < innerHeight * .6 ? b : 8;
}
function lay() { // 面板在 Mio 头上；屏幕矮就放旁边
  const p = $("panel"), k = K(), w = min(330, innerWidth - 16), side = innerHeight < 560, x = side ? (base + w + 60 > innerWidth ? base - w - 44 : base + 48) : base - 125; const left = max(8, min(innerWidth - w - 8, x)); p.classList.toggle("side", side);
  p.style.cssText = `left:${left}px;width:${w}px;bottom:${side ? 8 : floor + 172 * k}px;max-height:${side ? innerHeight - 16 : innerHeight - floor - 172 * k - 12}px`; const c = $("chip"); c.style.cssText = `left:${max(8, min(innerWidth - 290, base - 125))}px;bottom:${floor + 176 * k}px`;
}
addEventListener("resize", fit); narrow.addEventListener("change", fit);

// ---------- 睡和醒 ----------
const label = () => { root.toggleAttribute("awake", mode !== "asleep"); talking(); me.setAttribute("aria-label", mode === "asleep" ? "Mio 在休眠舱里睡觉，按一下叫醒" + (tired() ? "。舱上亮着橙灯，想提醒你歇一歇" : "") : $("panel").hidden ? "点 Mio，打开它的小面板" : "收起 Mio 的小面板"); if (mode === "up") me.setAttribute("aria-expanded", !$("panel").hidden); else me.removeAttribute("aria-expanded"); };
const care = () => { cared = now(); nextAct = cared + 5000; };
const talking = () => root.toggleAttribute("talking", !$("panel").hidden || !!$("chip").textContent);
function chip(t) { $("chip").textContent = t; talking(); clearTimeout(chipT); if (t) chipT = setTimeout(chip, 6000, ""); }
function wake() { if (mode !== "asleep") return; mode = "waking"; base = spot(); label(); fit(); chip(""); run("wake", () => { mode = "up"; $("bed").hidden = false; care(); fit(); label(); if (want) { want = false; return open(); } chip(tired() ? "我醒了。你连着学了好一会儿，点我，一起歇一歇。" : "我醒了。点我，看看我能帮什么。"); }); }
function sleep() { if (mode !== "up") return; const back = ui.activeElement; close(); mode = "sleeping"; $("bed").hidden = true; chip(""); if (back) me.focus(); label(); roll(spot(), () => run("sleep", () => { mode = "asleep"; last = { ...REST, ...ASLEEP }; from = null; fit(); label(); })); }
function open() { if (mode !== "up") return; const p = $("panel"); if (!p.hidden) return; chip(""); p.hidden = false; care(); run("hi"); lay(); tools("要我做什么？"); label(); }
function close() { if ($("panel").hidden) return; const back = ui.activeElement; hush(); unpick(); quit(); $("panel").hidden = true; light(); if (["listen", "book"].includes(act?.k)) stop(); if (back && back !== me) me.focus(); care(); label(); }
// 每四分之一秒看一眼：该眨眼、该做动作，还是该睡了
setInterval(() => {
  const t = now(); if (document.hidden || $("all").hidden) return; if (mode === "asleep") { if (!calm.matches && !act && t > nextAct) { if (nextAct) run("breath"); nextAct = t + 10000; } return; } if (mode !== "up" || act || drag || !$("panel").hidden) return;
  if (t - cared > 120000) return sleep(); if (calm.matches || t - typed < 4000) return; if (t > nextAct) { const k = IDLE[turn++ % IDLE.length]; return play(k); } if (t > blink + 3600) { blink = t + 130; go(); }
}, 250);
const play = k => { chip(""); const f = () => run(k, () => { blink = now(); nextAct = blink + 7000 + Math.random() * 4000; }); ACTS[k].home ? roll(spot(), f) : f(); };
for (const k of ["keydown", "pointerdown", "input"]) document.addEventListener(k, e => { if (k !== "input") root.toggleAttribute("mouse", k === "pointerdown"); if (e.composedPath().includes(root)) care(); else { typed = now(); if (act && ACTS[act.k].idle && k !== "pointerdown") stop(); } }, true); // 孩子在网页上打字，就别闹

// ---------- 点它、拖它 ----------
me.addEventListener("click", () => { if (drag?.moved) return; if (mode === "asleep") wake(); else if (mode === "waking") want = true; else if (mode === "up") $("panel").hidden ? open() : close(); });
$("bed").addEventListener("click", sleep); $("bye").addEventListener("click", sleep); $("shut").addEventListener("click", close);
me.addEventListener("keydown", e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s && mode === "up" && act?.k !== "roll") { e.preventDefault(); roll(min(max(base + s * 90, spot()), innerWidth - 66 * K()), lay); } }); // 不能拖的人用左右键挪它
let swallow = false; me.addEventListener("click", e => swallow && e.stopImmediatePropagation(), true); // 拖完松手那一下不算点
me.addEventListener("pointerdown", e => {
  if (mode !== "up" || e.button) return; const x0 = e.clientX, y0 = e.clientY, b0 = base; let px = x0; me.setPointerCapture(e.pointerId);
  const on = e => {
    if (!drag) { if (Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return; close(); chip(""); $("bed").hidden = true; last.x = 0; from = null; drag = { y: 0, v: 0, swing: 0 }; fit(); run("held"); }
    base = min(max(b0 + e.clientX - x0, 40), innerWidth - 40); drag.y = max(0, (y0 - e.clientY) / K()); drag.v += (e.clientX - px) * .5; px = e.clientX;
  };
  const off = () => {
    me.removeEventListener("pointermove", on); if (!drag) return; const { y, swing } = drag, t1 = sqrt(2 * y / 2600) * 1000, bed = base < home() + POD * K() + 12; drag = null; swallow = true; setTimeout(() => (swallow = false));
    ACTS.fall = { ms: t1 + 520, f: t => ({ y: max(0, y - 1300 * (t / 1000) ** 2) + 9 * bump(t, t1 + 200, 100), rot: swing * (1 - part(t, 0, t1)), up: -14 * bump(t, t1 + 80, 110), ...squash(.1 * bump(t, t1 + 60, 90)), ...hands(kf(t, 0, 26, t1, 34, t1 + 400, 0), kf(t, 0, 40, t1, 60, t1 + 400, 0)), face: t < t1 ? "O" : "^" }) };
    run("fall", () => { $("bed").hidden = false; fit(); care(); if (bed) sleep(); else if (!told) { told = true; chip("好，我站这儿。拖回舱里，我就去睡。"); } }); from = null;
  };
  me.addEventListener("pointermove", on); me.addEventListener("pointerup", off, { once: true }); me.addEventListener("pointercancel", off, { once: true });
});

// ---------- 记在这台电脑里的东西 ----------
// 只有课号、分钟数和孩子记下的句子。每次都先读再写，别的标签页刚记的不会被盖掉
const KEY = "mio_save", day = () => new Date().toLocaleDateString("sv"); let memo = null;
function load() { let s = memo; try { s = JSON.parse(localStorage.getItem(KEY)); } catch {} s = { day: day(), min: 0, got: [], seen: null, notes: [], run: 0, last: 0, ...s }; return s.day === day() ? s : { ...s, day: day(), min: 0, got: [] }; }
function edit(f) { const s = load(); f(s); memo = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} return s; }
const LONG = 25; let run25 = load(); run25 = Date.now() - run25.last < 3e5 ? run25.run : 0; const tired = () => run25 >= LONG; // 连着学了多少分钟，歇过 5 分钟就从头算
let stirred = Date.now(); for (const k of ["pointerdown", "keydown", "wheel", "pointermove", "scroll"]) document.addEventListener(k, () => (stirred = Date.now()), { passive: true, capture: true });
setInterval(() => { const on = !document.hidden && Date.now() - stirred < 12e4, was = tired(); if (on) { run25++; edit(s => { s.min++; s.run = run25; s.last = Date.now(); }); } else if (Date.now() - stirred > 3e5) run25 = 0; if (tired() !== was) { label(); go(); if (tired() && mode === "up" && $("panel").hidden) chip(`你连着学了 ${run25} 分钟，点我，一起歇一歇。`); } }, 60000);
const rested = () => { run25 = 0; edit(s => (s.run = 0)); label(); };

// ---------- 面板上说什么 ----------
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// acts：[按钮上的字, 点了做什么]，第一个是主要的。tools：六个功能摆出来
function say(t, acts = [], { html = "", act: k = "talk", all = false } = {}) {
  const had = !!ui.activeElement?.closest("#panel") && ui.activeElement.id !== "in"; $("said").textContent = t; $("more").innerHTML = html; $("tools").hidden = !all; $("bye").hidden = !all; $("acts").replaceChildren(...[...acts, ...(all ? [] : [["‹ 别的", () => tools("还要我做什么？")]])].map(([t, f], i) => { const b = document.createElement("button"); b.textContent = t; if (!i && acts.length) b.className = "main"; b.onclick = () => f(); return b; }));
  if (k && ACTS[k]) run(k); if (had) (ui.querySelector("#acts button") ?? ui.querySelector("#tools button:not([hidden])")).focus({ preventScroll: true }); lay();
}
function tools(t) { hush(); unpick(); quit(); ui.querySelector("[data-tool=next]").hidden = !ALL().length; say(t, [], { all: true, act: null }); if (ui.activeElement?.id !== "in") ui.querySelector("#tools button:not([hidden])").focus({ preventScroll: true }); }
$("tools").addEventListener("click", e => { const k = e.target.closest("[data-tool]")?.dataset.tool; if (k) DO[k](); });
ui.addEventListener("keydown", e => { if (e.key === "Escape" && !$("panel").hidden) { e.preventDefault(); close(); } });

// ---------- 网页上的一段话：选中的，或者点一下选的 ----------
const BLOCK = "p,li,h1,h2,h3,h4,td,th,dt,dd,pre,blockquote,figcaption,label,legend"; let quote = null, picking = null;
// 一段范围里的字，和每个字在网页上的位置
function words(range) { const at = [], top = range.commonAncestorContainer, w = document.createTreeWalker(top.nodeType === 3 ? top.parentNode : top, NodeFilter.SHOW_TEXT); let text = "", was = null; while (w.nextNode()) { const n = w.currentNode, p = n.parentElement; if (!range.intersectsNode(n) || p.closest("script,style,noscript") || !p.checkVisibility()) continue; const a = n === range.startContainer ? range.startOffset : 0, b = n === range.endContainer ? range.endOffset : n.length, k = p.closest(BLOCK) ?? p; if (b <= a) continue; if (was && k !== was) text += "\n"; was = k; at.push([text.length, n, a]); text += n.data.slice(a, b); } return { text, cut(i, j) { const f = x => at.findLast(k => k[0] <= x) ?? at[0], r = document.createRange(), a = f(i), b = f(j - 1); r.setStart(a[1], min(a[1].length, a[2] + i - a[0])); r.setEnd(b[1], min(b[1].length, b[2] + j - b[0])); return r; } }; }
const light = r => { if (!globalThis.CSS?.highlights) return; r ? CSS.highlights.set("mio", new Highlight(r)) : CSS.highlights.delete("mio"); }; document.head.append(Object.assign(document.createElement("style"), { textContent: "::highlight(mio){background:#ffe08a;color:#26262e}" }));
const cite = q => { quote = q; $("cite").hidden = !q; if (q) $("cite").querySelector("q").textContent = q.text.replace(/\s+/g, " ").trim(); light(!$("panel").hidden && q?.range); }; $("cite").querySelector("button").addEventListener("click", () => { cite(null); tools("好，不看那段了。"); });
document.addEventListener("selectionchange", () => { const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return document.activeElement !== root && !picking && quote?.mine && cite(null); const range = s.getRangeAt(0).cloneRange(), { text } = words(range); if (text.trim()) cite({ text, range, mine: true }); });
const ofBlock = e => { const range = document.createRange(); range.selectNodeContents(e); return { text: words(range).text, range }; };
// 没选中什么，就请孩子点一段。鼠标、手指点；键盘用上下键挑，回车定
function pick(t, then) {
  if (quote) return then(quote); const all = () => [...document.querySelectorAll(BLOCK)].filter(e => e.checkVisibility() && e.textContent.trim() && !e.querySelector(BLOCK)), show = e => { picking.e = e; const r = $("ring"); r.hidden = !e; if (!e) return; const b = e.getBoundingClientRect(); r.style.cssText = `left:${b.left - 6}px;top:${b.top - 4}px;width:${b.width + 12}px;height:${b.height + 8}px`; };
  const over = e => show(e.composedPath().includes(root) ? null : e.target.closest?.(BLOCK)), take = e => { const q = ofBlock(e); unpick(); cite(q); then(q); };
  const click = e => { if (e.composedPath().includes(root)) return; e.preventDefault(); e.stopPropagation(); const b = e.target.closest(BLOCK); if (b?.textContent.trim()) take(b); };
  const key = e => { const s = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); const l = all(), i = l.indexOf(picking.e), n = l[i < 0 ? max(0, l.findIndex(b => b.getBoundingClientRect().bottom > 0)) : min(l.length - 1, max(0, i + s))]; if (!n) return; n.scrollIntoView({ block: "center" }); show(n); $("sr").textContent = n.textContent.trim().slice(0, 60); } else if (e.key === "Enter" && picking.e) { e.preventDefault(); e.stopPropagation(); take(picking.e); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); tools("好，不选了。"); } };
  const hide = () => show(null); picking = { off() { document.removeEventListener("pointermove", over); document.removeEventListener("click", click, true); removeEventListener("keydown", key, true); removeEventListener("scroll", hide, true); $("ring").hidden = true; } };
  document.addEventListener("pointermove", over); document.addEventListener("click", click, true); addEventListener("keydown", key, true); addEventListener("scroll", hide, true); say(t, [["不选了", () => tools("好，不选了。")]], { act: "point" });
}
function unpick() { picking?.off(); picking = null; }
// 回到记下的那句话：在网页上找，找到就滚过去、标黄
function find(text, tries = 12) { const range = document.createRange(); range.selectNodeContents(document.body); const all = words(range), i = all.text.indexOf(text); if (i < 0) return tries && setTimeout(find, 250, text, tries - 1); const r = all.cut(i, i + text.length); r.startContainer.parentElement.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" }); cite({ text, range: r }); light(r); }

// ---------- 六个功能 ----------
const ALL = () => (H.go ? H.routes : []).flatMap(r => r.groups.flatMap(g => g.lessons.map(l => ({ ...l, r, g })))), left = g => g.lessons.filter(l => !H.done.includes(l.id));
// 1 学哪一课：先把手上这课学完，再接着这一组，再去别的路线。孩子问了才说
function suggest() {
  const all = ALL(), here = all.find(l => l.id === H.at?.id), was = here ?? all.findLast(l => H.done.includes(l.id)), out = [], add = (l, why) => l && !out.some(o => o.l.id === l.id) && out.push({ l, why }), part = g => { const n = g.lessons.length - left(g).length; return n ? `「${g.title}」这组有 ${g.lessons.length} 课，你学了 ${n} 课。接着学这一课。` : `「${g.title}」这组你还没学过，从这一课开始。`; };
  if (here && !H.done.includes(here.id)) add(here, "你正在学这一课，还没学完。先把它学完。");
  for (const r of [...H.routes].sort((a, b) => (b === was?.r) - (a === was?.r))) { const gs = r.groups.filter(g => left(g).length), g = (r === was?.r && gs.find(g => g === was.g)) || gs.find(g => left(g).length < g.lessons.length) || gs[0]; if (g) add({ ...left(g)[0], r, g }, part(g)); } return out;
}
const visit = l => { say(`好，去《${l.title}》。`, []); H.go?.(l.id, l.r.id); };
function next(i = 0) { const list = suggest(); if (!list.length) return say(`${ALL().length} 课你都学完了。想再看哪一课，打字告诉我。`, [], { act: "cheer" }); const { l, why } = list[i % list.length], here = l.id === H.at?.id; say(why, [here ? ["好，接着学", close] : ["去这一课", () => visit(l)], ...(list.length > 1 ? [["换一个", () => next(i + 1)]] : [])], { html: `<p class="card"><small>${esc(l.r.title)} · ${esc(l.g.title)}</small><b>${esc(l.title)}</b></p>`, act: "point" }); }
// 2 给点提示：一次一条，只提示，不给答案。网页没给提示，就用做哪道题都用得上的办法
const ANY_HINT = ["先数一数，这道题要你做几件事。一件一件写下来。", "把已经知道的写下来，看看还缺哪一样。", "挑最小的一步先做。做错了，也看得出错在哪一步。", "回到上面那一段，找一找哪一句跟这道题有关。"];
let gave = 0, hinted = ""; function hint() { const h = H.at?.hints ?? [], mine = typeof h === "function" ? h() : h, list = mine.length ? mine : ANY_HINT; if (hinted !== list.join()) { hinted = list.join(); gave = 0; } if (gave >= list.length) { gave = 0; return say("提示就这些。还是不会，就记下来，去问老师或者同学。", [["记下来", note], ["从头再看一遍", hint]], { act: "shrug" }); } say(list[gave++], [["还是不会", hint], ["我会了", () => { close(); run("cheer"); }]], { html: `<p class="dim">${mine.length ? "提示" : "这一页没有写好的提示，先用通用的办法"} ${gave} / ${list.length}</p>`, act: "point" }); }
// 3 读给我听：浏览器自带的声音，一句一句读，读到哪句标哪句。先挑电脑里装好的，不用联网
let reading = null, rate = .95; const zh = () => { const l = globalThis.speechSynthesis?.getVoices().filter(v => /^(zh|cmn)/i.test(v.lang)) ?? []; return l.find(v => v.localService && /CN|Hans/i.test(v.lang)) ?? l.find(v => v.localService) ?? l[0]; };
globalThis.speechSynthesis?.getVoices(); // 第一次问常常是空的，先问一声让它去找
function hush() { if (!reading) return; clearTimeout(reading.wait); reading = null; speechSynthesis.cancel(); if (act?.k === "book") stop(); light(quote?.range); }
const read = () => pick("点一下你想听的那一段。", q => {
  const voice = zh(); if (!voice) return say("这台电脑里没有中文的声音，我读不出来。", [], { act: "shrug" });
  const all = words(q.range), list = [...all.text.matchAll(/[^。！？!?；;\n]*[^。！？!?；;\n\s][^。！？!?；;\n]*[。！？!?；;]*[”」』"]?/g)], me = (reading = { i: 0 });
  const one = i => { if (reading !== me) return; me.i = i; if (i >= list.length) { hush(); return say("读完了。", [["再读一遍", read], ["哪个词不懂", mean]]); } const m = list[i], u = (me.u = new SpeechSynthesisUtterance(m[0])); Object.assign(u, { voice, lang: voice.lang, rate, onstart: () => clearTimeout(me.wait), onend: () => me.u === u && one(i + 1), onerror: () => me.u === u && bad() }); light(all.cut(m.index, m.index + m[0].length)); speechSynthesis.speak(u); clearTimeout(me.wait); me.wait = setTimeout(bad, 6000); };
  const bad = () => { if (reading !== me) return; hush(); say("我没读出声。看看电脑的声音开了没有。", [["再试一次", read]], { act: "shrug" }); };
  const show = () => say("我读，你看着标黄的那句。", [["停", () => tools("好，不读了。")], [rate < .9 ? "快一点" : "慢一点", () => { rate = rate < .9 ? .95 : .7; const i = me.i; me.u = null; speechSynthesis.cancel(); show(); one(i); }]], { act: "book" }); show(); one(0);
});
// 4 什么意思：课里的词，写好的解释。认不出的就说不认得，不瞎编
const known = t => { const low = t.toLowerCase(), hit = WORDS.flatMap(([names, say]) => { const n = names.split("|").filter(n => (/^[\x00-\x7f]+$/.test(n) ? new RegExp(`(^|[^a-z])${n.toLowerCase()}($|[^a-z])`).test(low) : low.includes(n))).sort((a, b) => b.length - a.length)[0]; return n ? [{ n, say }] : []; }).sort((a, b) => b.n.length - a.n.length); return hit.filter((h, i) => !hit.slice(0, i).some(o => o.n.includes(h.n))).slice(0, 3); };
const tell = hits => say(hits.length > 1 ? "这里面有几个词，我认得。" : `「${hits[0].n}」是这个意思：`, [["懂了", () => tools("好。还要我做什么？")], ["还是不懂，记下来", note]], { html: `<dl>${hits.map(h => `${hits.length > 1 ? `<dt>${esc(h.n)}</dt>` : ""}<dd>${esc(h.say)}</dd>`).join("")}</dl>` });
const mean = () => pick("点一下不懂的那一段，我找找里面有没有我认得的词。", q => { const h = known(q.text); h.length ? tell(h) : say("这里面没有我认得的词，我不瞎猜。要不要记下来，去问老师？", [["记下来", note]], { act: "shrug" }); });
// 5 记下不懂：记那句话和是哪一课，以后能回去看
const keep = q => { edit(s => s.notes.unshift({ t: q.text.trim().slice(0, 160), id: H.at?.id, title: H.at?.title ?? document.title, url: location.href, day: day() })); cite(null); say("记下了。想看的时候，点「记下不懂」。", [["看看都记了什么", notes]], { act: "write" }); };
const note = () => (quote ? keep(quote) : load().notes.length && !picking ? notes() : fresh()), fresh = () => pick("点一下你不懂的那一段，我帮你记着。", keep);
function notes() {
  unpick(); const list = load().notes; say(list.length ? `我帮你记着 ${list.length} 条。` : "现在一条也没有。", [["再记一条", fresh]], { act: null, html: `<ul>${list.map((n, i) => `<li><q>${esc(n.t)}</q><small>${esc(n.title)} · ${esc(n.day.slice(5).replace("-", " 月 "))} 日</small><button data-back="${i}">回去看</button><button data-ok="${i}">弄懂了</button></li>`).join("")}</ul>` });
  $("more").onclick = e => { const b = e.target.dataset, n = list[b.back ?? b.ok]; if (!n) return; if (b.back) { close(); if (n.id && n.id !== H.at?.id && H.go) H.go(n.id, ALL().find(l => l.id === n.id)?.r.id); else if (!n.id && n.url !== location.href) return void (location.href = n.url); return find(n.t); } edit(s => (s.notes = s.notes.filter(m => m.t !== n.t || m.id !== n.id))); say("弄懂了，这条划掉。", [["再看看别的", notes], ["点错了，放回去", () => { edit(s => s.notes.unshift(n)); notes(); }]], { act: "cheer" }); };
}
// 6 歇一歇：今天学了多少，再跟着它动 45 秒
const MOVES = [["reach", "两只手往上伸，够天花板。"], ["bend", "往左弯一弯，再往右弯一弯。"], ["circles", "两只手臂画大圈。"], ["squat", "蹲下去，站起来，做五次。"], ["far", "看窗外最远的东西，眨眨眼。"]]; let moving = 0;
const quit = () => { clearInterval(moving); moving = 0; if (MOVES.some(m => m[0] === act?.k)) stop(); };
const rest = () => { const s = load(); say(`今天${s.got.length ? `学完了 ${s.got.length} 课，` : ""}在这儿学了 ${s.min} 分钟。${tired() ? "该歇一歇了。" : "要不要动一动？"}`, [["跟我动一动", moves]]); };
function moves(i = 0) { quit(); if (i >= MOVES.length) { rested(); return say("做完了。喝口水，再接着学。", [["好", close]], { act: "cheer" }); } const [k, t] = MOVES[i], end = now() + ACTS[k].ms, n = () => Math.ceil((end - now()) / 1000); say(t, [["下一个", () => moves(i + 1)], ["不做了", () => tools("好，那就不做了。")]], { act: k, html: `<p class="dim">第 ${i + 1} 个，一共 ${MOVES.length} 个 · 还有 <b id="sec">${n()}</b> 秒</p>` }); moving = setInterval(() => { if (n() <= 0) return moves(i + 1); if ($("sec")) $("sec").textContent = n(); }, 250); }
const DO = { next: () => next(), hint, read, mean, note, rest };

// ---------- 跟它说话：打字或者开口。认得几种意思，认不得就老实说 ----------
// 找课：问的话里，跟课名、组名连着重合最长的那几课，至少两个字
const same = (a, b) => { for (let n = a.length; n > 1; n--) for (let i = 0; i + n <= a.length; i++) { const k = a.slice(i, i + n); if (!/^(怎么|什么|意思|一个)$| /.test(k) && b.includes(k)) return n; } return 0; };
const seek = t => { const id = ALL().find(l => l.id.toLowerCase() === t.toLowerCase()); if (id) return [id]; const q = t.toLowerCase().replace(/哪一?课|第几课|下一课|这一课|想学|要学|该学|哪里|[？?。，,！!\s]/g, " "), list = ALL().map(l => ({ l, n: max(same(q, l.title.toLowerCase()), same(q, l.g.title.toLowerCase())) })), top = max(0, ...list.map(k => k.n)); return top ? list.filter(k => k.n === top).slice(0, 4).map(k => k.l) : []; };
const found = list => say(list.length > 1 ? "这几课里有。要去哪一课？" : "是这一课。", [...list.map(l => [l.title, () => visit(l)])], { act: "point" });
const TRICK = [[/伸懒腰/, "stretch"], [/球/, "ball"], [/倒立/, "headstand"], [/擦/, "wipe"], [/蝴蝶/, "butterfly"], [/坐/, "sit"], [/扳手|修/, "wrench"], [/跳舞|跳个舞|转圈|转个圈/, "dance"]];
function hear(t) {
  t = t.trim(); if (!t) return; cared = now(); const trick = TRICK.find(k => k[0].test(t)), hits = known(t), some = seek(t);
  if (/回去睡|睡觉|睡吧|晚安|再见|拜拜/.test(t)) return sleep(); if (/答案|帮我写|帮我做|替我|直接告诉/.test(t)) return say("答案要你自己想出来，我不替你写。提示我可以给。", [["给点提示", hint]], { act: "shrug" });
  if (hits.length && /意思|是什么|什么是|是啥|不懂|解释/.test(t)) return tell(hits); if (/意思|是什么|什么是|是啥/.test(t)) return some.length ? found(some) : say("这个词我不认得，不瞎猜。要不要记下来，去问老师？", [["记下来", () => keep({ text: t })]], { act: "shrug" }); if (/哪一?课|第几课|下一课|学什么|学哪|该学/.test(t)) return some.length ? found(some) : ALL().length ? next() : say("这个网页没告诉我有哪些课。", [], { act: "shrug" });
  if (/累|休息|歇|动一动|眼睛酸/.test(t)) return rest(); if (/提示|卡住|不会|怎么做|想不出/.test(t)) return hint(); if (/记下|记住|记一下|记了|不懂/.test(t)) return note(); if (/读|念/.test(t)) return read(); if (trick) { close(); return play(trick[1]); }
  if (/你好|嗨|在吗/.test(t)) return say("你好，我在。", [], { act: "hi", all: true }); if (/谢谢/.test(t)) return say("不客气。", [], { act: "cheer", all: true }); if (/你是谁|你叫|名字/.test(t)) return say("我叫 Mio。你学的时候，我在旁边帮点小忙。", [], { all: true }); if (/会什么|能做|干什么|做什么/.test(t)) return tools("我会下面这几样。");
  if (hits.length && hits[0].n.length + 2 >= t.length) return tell(hits); if (some.length) return found(some); if (hits.length) return tell(hits); say("这句我没听懂。我会的是下面这几样。", [], { act: "shrug", all: true });
}
$("talk").addEventListener("submit", e => { e.preventDefault(); const t = $("in").value; $("in").value = ""; hear(t); });
// 开口说：浏览器自带的识别，录音会传给浏览器厂商，第一次用先讲清楚
const SR = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition; let rec = null, agreed = false; if (!SR) $("mic").hidden = true;
$("mic").addEventListener("click", () => {
  if (rec) return rec.stop(); if (!agreed) return say("开口说，录音会传到浏览器厂商那里转成字（Edge 是微软，Chrome 是谷歌），我不存。不想传就打字。", [["用语音", () => { agreed = true; tools("你说，我听着。"); $("mic").click(); }], ["我打字", () => { tools("好，你打字。"); $("in").focus(); }]]);
  hush(); rec = new SR(); rec.lang = "zh-CN"; rec.interimResults = true; let got = "", bad = ""; $("mic").setAttribute("aria-pressed", "true"); run("listen");
  rec.onresult = e => { $("in").value = got = [...e.results].map(r => r[0].transcript).join(""); }; rec.onerror = e => { bad = { "not-allowed": "麦克风没打开。你打字，我也听得懂。", "no-speech": "我没听到声音，再说一次？" }[e.error] ?? "语音识别连不上，先打字吧。"; };
  rec.onend = () => { rec = null; $("mic").setAttribute("aria-pressed", "false"); $("in").value = ""; if (act?.k === "listen") stop(); if ($("panel").hidden) return; if (got.trim()) hear(got); else if (bad) say(bad, [], { act: "shrug" }); }; rec.start();
});

// ---------- 给网页用的 ----------
globalThis.MIO = {
  cheer() { if (mode === "up" && !drag && $("panel").hidden && act?.k !== "roll") run("cheer"); }, // 答对了：醒着就跳一下，睡着不动
  tell(o) { Object.assign(H, o); if (o.at) { gave = 0; if (!$("panel").hidden && picking) tools("换了一课。要我做什么？"); } if (o.done) edit(s => { if (s.seen) s.got = [...new Set([...s.got, ...o.done.filter(k => !s.seen.includes(k))])]; s.seen = [...o.done]; }); if (!$("all").hidden) requestAnimationFrame(fit); },
  // 下面三个给试玩页和走查用
  idle: Object.fromEntries(IDLE.map(k => [k, ACTS[k].idle])), play: k => { if (mode === "up") { close(); play(k); } }, state: () => ({ mode, act: act?.k ?? null, open: !$("panel").hidden, reading: !!reading, floor, x: base, frames: !!raf }), skip: { bored: () => (cared -= 1e6), tired: () => { run25 = LONG; edit(s => (s.min += LONG)); label(); go(); if (mode === "up" && $("panel").hidden) chip(`你连着学了 ${LONG} 分钟，点我，一起歇一歇。`); } },
};
label();
})();
