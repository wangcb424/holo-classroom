// 总管：存档、换画面。网址 # 后面写着在哪：空的是大厅，#code 是走廊，#code-V5 是一节课（中间不用斜杠，分享出去的网址才带得上），所以刷新和浏览器的后退键都能用
import * as world from "./world.js"; import * as lesson from "./lesson.js"; import * as dir from "./dir.js"; import { ROUTES } from "./routes.js"; import { LESSONS } from "./lessons.js"; import { mio } from "./art.js";
const $ = id => document.getElementById(id), KEY = "quanxi_save", EACH = 15, LEVEL = 30; // 一课 15 点，30 点升一级
const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(o?.done)) return { v: 1, done: o.done.filter(k => LESSONS[k]) }; } catch {} return { v: 1, done: [] }; };
const save = read(), level = () => { const exp = save.done.length * EACH, lv = Math.floor(exp / LEVEL) + 1; return { exp: exp % LEVEL, lv, next: LEVEL, part: (exp % LEVEL) / LEVEL }; };
let at = null, aim = null; // aim：从目录传送过来，要落在哪一课的门前
let said = "normal"; // 说话时的表情。做待机表情时头像跟着换，做完换回来
const face = f => { const s = $("strip"); if (s.dataset.f !== f) { s.dataset.f = f; s.querySelector(".who").innerHTML = mio(f); } };
const strip = (f, t, go, word) => { const s = $("strip"); s.hidden = !t; if (!t) return; face(said = f); s.querySelector("p").textContent = t; const b = s.querySelector("button"); b.hidden = !go; b.textContent = word ?? ""; b.onclick = go || null; };
const fade = (c, f) => { const o = $("fade"); o.style.setProperty("--c", c); o.className = "in"; setTimeout(() => { f(); o.className = "out"; }, 260); };
world.setup({ say: strip, face: f => face(f ?? said), enter: o => fade(o.c, () => { aim = o.at; const to = o.to.replace("/", "-"); if (location.hash.slice(1) === to) go(); else location.hash = to; }) }); dir.setup(world.go);
lesson.setup({ back: () => { location.hash = at.route; }, finish(id) { const fresh = !save.done.includes(id); if (fresh) { save.done.push(id); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} } return { gain: fresh ? EACH : 0, ...level() }; } });
function go() {
  const [r, l] = location.hash.slice(1).split(/[-/]/), route = ROUTES.find(x => x.id === r), was = at, x = level();
  if (route && LESSONS[l]?.route === r) { at = { route: r, lesson: l }; world.hide(); $("world").hidden = true; document.title = `${route.groups.flatMap(g => g.lessons).find(k => k.id === l).title} · 启明`; return lesson.open(l, route.title, route.groups.flatMap(g => g.lessons).find(k => k.id === l).title); }
  at = { route: route ? r : "" }; lesson.close(); $("world").hidden = false; document.title = route ? `${route.title}走廊 · 启明` : "启明 · 全息课堂"; $("home").hidden = !route; $("world").style.setProperty("--c", world.HUE[route ? r : "hall"]);
  $("place").innerHTML = `<b>${route ? route.title : "全息大厅"}</b><span>${route ? "启明素养课" : "启明素养课 · 四条路线"}</span>`; $("exp").innerHTML = `<b>LV${x.lv}</b><i style="--w:${x.part}"></i><span>${x.exp} / ${x.next}</span>`;
  world.show(route ? r : "hall", aim ?? (route ? was?.route === r && was.lesson : was?.route), save.done, !!aim); aim = null; dir.at(at.route, save.done); $("cv").focus({ preventScroll: true });
}
$("home").addEventListener("click", () => fade(world.HUE.hall, () => { location.hash = ""; })); addEventListener("hashchange", go); go();
globalThis.QX = { world, save }; // 给浏览器测试看状态用
