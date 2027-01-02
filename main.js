// 总管：存档、换画面。网址 # 后面写着在哪：空的是大厅，#code 是走廊，#code-V5 是一节课（中间不用斜杠，分享出去的网址才带得上），所以刷新和浏览器的后退键都能用
// 问号后面是启明市给的：town 从学堂的门进来的，大厅里多一扇回镇上的门；local 原样带回去；at 直接站到哪一课的门前。单独打开时都没有
import * as world from "./world.js"; import * as lesson from "./lesson.js"; import * as dir from "./dir.js"; import { ROUTES } from "./routes.js"; import { LESSONS } from "./lessons.js"; import { mio } from "./art.js"; const { MIO } = globalThis; // 左下角的助手，mio.js 里的
const $ = id => document.getElementById(id), KEY = "quanxi_save", EACH = 15, LEVEL = 30, ASKED = new URLSearchParams(location.search), TOWN = ASKED.has("town") && `../map.html${ASKED.has("local") ? "?local" : ""}`; // 一课 15 点，30 点升一级
const ALL = ROUTES.flatMap(r => r.groups.flatMap(g => g.lessons.map(l => l.id))), read = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(o?.done)) return { v: 1, done: ALL.filter(k => o.done.includes(k)) }; } catch {} return { v: 1, done: [] }; };
const save = read(), level = () => { const exp = save.done.length * EACH, lv = Math.floor(exp / LEVEL) + 1; return { exp: exp % LEVEL, lv, next: LEVEL, part: (exp % LEVEL) / LEVEL }; };
let at = null, aim = ASKED.get("at"); // aim：传送过来，要落在哪一课的门前
let said = "normal"; // 说话时的表情。做待机表情时头像跟着换，做完换回来
const face = f => { const s = $("strip"); if (s.dataset.f !== f) { s.dataset.f = f; s.querySelector(".who").innerHTML = mio(f); } };
const strip = (f, t, go, word) => { const s = $("strip"); s.hidden = !t; if (!t) return; face(said = f); s.querySelector("p").textContent = t; const b = s.querySelector("button"); b.hidden = !go; b.textContent = word ?? ""; b.onclick = go || null; };
const fade = (c, f) => { const o = $("fade"); o.style.setProperty("--c", c); o.className = "in"; setTimeout(() => { if (!f()) o.className = "out"; }, 260); }, leave = () => (location.href = TOWN); // 离开这一页，就一直盖着
world.setup({ say: strip, face: f => face(f ?? said), town: TOWN, enter: o => fade(o.c, () => { if (o.to === "town") return leave(); aim = o.at; const to = o.to.replace("/", "-"); if (location.hash.slice(1) === to) go(); else location.hash = to; }) }); dir.setup(world.go);
lesson.setup({ back: () => { location.hash = at.route; }, finish(id) { try { localStorage.getItem(KEY); save.done = read().done; } catch {} /* 别的标签页可能刚学完一课，或者清了存档，先看一眼 */ const fresh = !save.done.includes(id); if (fresh) { save.done.push(id); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} MIO.tell({ done: save.done }); } return { gain: fresh ? EACH : 0, ...level() }; } });
MIO.tell({ routes: ROUTES, done: save.done, go: (l, r) => { location.hash = `${r}-${l}`; } });
function go() {
  const [r, l] = location.hash.slice(1).split(/[-/]/), route = ROUTES.find(x => x.id === r), was = at, x = level();
  if (route && LESSONS[l]?.route === r) { at = { route: r, lesson: l }; world.hide(); $("world").hidden = true; const { title } = route.groups.flatMap(g => g.lessons).find(k => k.id === l); document.title = `${title} · 启明`; lesson.open(l, route.title, title); return MIO.tell({ at: { id: l, title, hints: lesson.hints } }); }
  at = { route: route ? r : "" }; lesson.close(); $("world").hidden = false; document.title = route ? `${route.title}走廊 · 启明` : "启明 · 全息课堂"; $("home").hidden = !route && !TOWN; $("home").textContent = route ? "‹ 回大厅" : "‹ 回镇上"; $("world").style.setProperty("--c", world.HUE[route ? r : "hall"]);
  $("place").innerHTML = `<b>${route ? route.title : "全息大厅"}</b><span>${route || TOWN ? "启明素养课" : "启明素养课 · 四条路线"}</span>`; $("exp").innerHTML = `<b>LV${x.lv}</b><i style="--w:${x.part}"></i><span>${x.exp} / ${x.next}</span>`;
  world.show(route ? r : "hall", aim ?? (route ? was?.route === r && was.lesson : was ? was.route : TOWN && "town"), save.done, !!aim); aim = null; dir.at(at.route, save.done); $("cv").focus({ preventScroll: true });
}
$("home").addEventListener("click", () => fade(world.HUE.hall, () => { if (!at.route) return leave(); location.hash = ""; })); if (LESSONS[aim] && !location.hash) history.replaceState(null, "", "#" + LESSONS[aim].route); addEventListener("hashchange", go); addEventListener("pageshow", e => e.persisted && location.reload()); go(); // 按后退键回来的是老画面，重开一次，才看得见镇上新学的
globalThis.QX = { world, save }; // 给浏览器测试看状态用
