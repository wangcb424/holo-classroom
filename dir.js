// 左边中间的目录：点一张课的名片，就传送到那扇门前。默认折着，换场景时自动折回去
import { ROUTES } from "./routes.js"; import { HUE, ready, where } from "./world.js";
const $ = id => document.getElementById(id); let tab = ROUTES[0].id, done = [], jump = () => {};
const state = id => (done.includes(id) ? "学完了" : ready(id) ? "能学" : "还没做");
function paint() {
  const near = where().near; $("list").style.setProperty("--c", HUE[tab]); for (const b of $("tabs").children) b.setAttribute("aria-pressed", b.dataset.tab === tab);
  $("cards").innerHTML = ROUTES.find(r => r.id === tab).groups.map(s => `<section><h3>${s.title}</h3>${s.lessons.map(l => `<button data-id="${l.id}" class="${ready(l.id) ? "" : "shut"}"${near === `${tab}/${l.id}` ? ' aria-current="location"' : ""}><b>${l.title}</b><span>${state(l.id)}</span></button>`).join("")}</section>`).join("");
  $("cards").scrollTop = 0; $("cards").querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
}
function open(yes) { const back = $("dir").contains(document.activeElement); $("list").hidden = !yes; $("fold").setAttribute("aria-expanded", yes); if (yes) paint(); else if (back) $("cv").focus({ preventScroll: true }); }
export function setup(f) {
  jump = f; $("tabs").innerHTML = ROUTES.map(r => `<button data-tab="${r.id}" style="--c:${HUE[r.id]}">${r.title}</button>`).join("");
  $("fold").addEventListener("click", () => open($("list").hidden));
  $("list").addEventListener("click", e => { const d = e.target.closest("button")?.dataset; if (d?.tab) { tab = d.tab; paint(); } else if (d?.id) { const o = { c: HUE[tab], to: tab, at: d.id }; open(false); jump(o); } });
  addEventListener("keydown", e => { if ($("list").hidden) return; if (e.key === "Escape") { e.stopImmediatePropagation(); open(false); } else if ($("list").contains(e.target)) e.stopImmediatePropagation(); }, true); // 在目录里按键，Mio 不跟着走
}
export function at(route, finished) { if (route) tab = route; done = finished; open(false); }
