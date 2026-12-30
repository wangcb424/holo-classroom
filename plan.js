// 场景的尺子和布局。画面（world.js）、布局图（layout.html）、测试（test.mjs）都从这里取数，改尺寸只改这一处
// 尺子：1 格宽 16 像素，正好一个 Mio 宽。斜着往下看，往里 1 格在屏幕上是 8 像素，所以地上的圆都压成 2:1。高 16 像素算 1 格，不压
export const CELL = 16, DEEP = 8, FLAT = DEEP / CELL, WALL = 5 * CELL, FLOOR = WALL + 7 * DEEP; // WALL 也是墙脚在画面里的高度；FLOOR 是走廊地板的前沿
export const MIO = { w: 16, h: 17 }, PORTAL = { w: 36, h: 51, in: 28, ring: 28 }, DOORWAY = { w: 34, h: 43, in: 30 }, CORE = 2 * CELL, SLOT = 4 * CELL; // 大厅的门、走廊的门、大厅中间光圈的半径、走廊每扇门占的宽
const at = (c, r) => ({ x: c * CELL, y: WALL + r * DEEP });

// 大厅。竖着的屏幕（up）门排两行，横的排一行。线从门脚走到光圈边上。town：从启明市的学堂进来时，靠墙正中多一扇回镇上的门，跟别的门一样大
export function hallPlan(up) {
  const [cols, rows] = up ? [10, 27] : [24, 17], w = cols * CELL, h = WALL + rows * DEEP, core = up ? at(5, 23) : at(12, 12), gates = up ? [at(3, 6), at(7, 6), at(3, 17), at(7, 17)] : [at(4, 6), at(9, 4), at(15, 4), at(20, 6)];
  const foot = g => [g.x, g.y + PORTAL.ring * FLAT], edge = x => [x, Math.round(core.y - Math.sqrt(1 - ((x - core.x) / CORE) ** 2) * CORE * FLAT)], turn = at(0, up ? 8 : 9).y, flip = pts => pts.map(([x, y]) => [w - x, y]);
  const left = up ? [[foot(gates[0]), [gates[0].x, turn], [72, turn], edge(72)], [foot(gates[2]), [gates[2].x, core.y]]] : [[foot(gates[0]), [gates[0].x, core.y], [core.x - CORE, core.y]], [foot(gates[1]), [gates[1].x, turn], [core.x - CELL, turn], edge(core.x - CELL)]];
  return { w, h, core, gates, town: at(up ? 5 : 12, 2), wires: up ? [left[0], flip(left[0]), left[1], flip(left[1])] : [left[0], left[1], flip(left[1]), flip(left[0])] };
}
// 走廊。两头是回大厅的门；每个分组先空 2 格立一根柱子，再一课一扇门。门的中心都在格线上
export function corridorPlan(r) {
  let x = 6 * CELL; const lessons = [], posts = []; for (const s of r.groups) { const post = x + CELL; x += 2 * CELL; for (const l of s.lessons) { lessons.push({ ...l, x: x + SLOT / 2 }); x += SLOT; } posts.push({ x: post - 6, to: x, title: s.title }); }
  return { w: x + 6 * CELL, h: FLOOR + 10, home: [3 * CELL, x + 3 * CELL], lessons, posts };
}

// 大厅的门是立在地上的，门柱和门板挡人。SIDE 是半个门加上 Mio 的身子
export const FRONT = 2; const SIDE = PORTAL.w / 2 + 6; export const inside = (gates, x, y) => gates.find(g => Math.abs(x - g.x) < SIDE && y > g.y - DEEP && y < g.y + FRONT);
// 用方向键走：撞上门就贴着边滑过去。inward：滑向门洞，不然就往外绕
export function bump(gates, x, y, dx, dy, inward) {
  const g = inside(gates, x + dx, y + dy); if (!g) return [x + dx, y + dy]; const v = Math.hypot(dx, dy), off = x - g.x || 1;
  return Math.abs(off) < SIDE ? [x + Math.sign(off) * (inward ? -v : v), y] : [x, y + (dy || (y > g.y - DEEP / 2 ? v : -v))];
}
// 点地面走：先算好怎么绕开门，返回要依次走到的点。每扇门的四个角当路口，挑最短的一条
export function route(gates, a, b) {
  const g = inside(gates, ...b); if (g) b = [b[0], g.y + FRONT];
  const box = gates.map(o => [o.x - SIDE, o.y - DEEP, o.x + SIDE, o.y + FRONT]), clear = ([x, y], [u, v]) => box.every(([l, t, r, d]) => { let s = 0, e = 1; for (const [p, q, lo, hi] of [[x, u - x, l, r], [y, v - y, t, d]]) { if (!q) { if (p <= lo || p >= hi) return true; continue; } const m = (lo - p) / q, n = (hi - p) / q; s = Math.max(s, Math.min(m, n)); e = Math.min(e, Math.max(m, n)); } return e - s < 1e-6; });
  const at = [a, b, ...box.flatMap(([l, t, r, d]) => [[l, t], [r, t], [l, d], [r, d]])], far = at.map((_, i) => (i ? 1e9 : 0)), from = [], left = new Set(at.keys());
  while (left.size) { const i = [...left].reduce((m, k) => (far[k] < far[m] ? k : m)); left.delete(i); if (i === 1 || far[i] === 1e9) break; for (const k of left) { const d = far[i] + Math.hypot(at[k][0] - at[i][0], at[k][1] - at[i][1]); if (d < far[k] && clear(at[i], at[k])) { far[k] = d; from[k] = i; } } }
  const out = []; for (let i = 1; i; i = from[i]) { if (i === undefined) return [b]; out.unshift(at[i]); } return out;
}
