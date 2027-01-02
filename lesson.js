// 学习页：开场 → 任务 → 比较（三页）→ 自己试试 → 学习成果。内容都在 lessons.js，这里只管画和点
import { LESSONS, words } from "./lessons.js"; import { esc, plain } from "./kit.js"; import { dance, scene, GLYPH, desert, bot } from "./art.js"; import { mind, wake, ask } from "./mind.js";
const $ = id => document.getElementById(id), STEPS = ["开场", "任务", "比较", "自己试试", "学习成果"], STEP = [0, 1, 2, 2, 2, 3, 4], WAIT = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650;
let L, id, S, back, finish, busy = 0; const kept = new Map(); // 中途回走廊再进来，接着上次那一页
const pal = m => { $("said").textContent = m?.[1] ?? ""; }, cheer = () => globalThis.MIO.cheer(); // 左下角的 Mio 是 mio.js 里的助手。它睡着时，这些话就是留的字条；醒着，答对了就跳一下
const line = m => (typeof m === "function" ? m(S.sel) : m);

// ---------- 零件 ----------
const cd = t => (t[0] === "`" ? " cd" : ""), bare = t => esc(t[0] === "`" ? t.slice(1) : t); // 词块和句子用 ` 开头，就当代码显示
const chip = (t, attr = "", on, x) => `<button class="chip${cd(t)}${on ? " used" : ""}" ${attr}>${bare(t)}${x ? '<span aria-hidden="true">×</span><span class="sr">拿掉</span>' : ""}</button>`;
const checks = list => (list ? `<ul class="checks">${list.map(([t, ok]) => `<li class="${ok ? "ok" : "bad"}"><i aria-hidden="true">${ok ? "✓" : "✗"}</i><span class="sr">${ok ? "做到了" : "没做到"}：</span>${esc(t)}</li>`).join("")}</ul>` : "");
const tagged = (html, tag, live) => `<div class="ai">${bot}<div class="tx">${html}<small class="src${live ? " live" : ""}">${tag}</small></div></div>`;
const mine = t => `<div class="me${cd(t)}">${bare(t)}</div>`, wait = `<div class="ai wait">${bot}<div class="tx"><i></i><i></i><i></i></div></div>`;
const panel = (cls, t, inner) => `<section class="panel ${cls}"><h2>${t}</h2><div class="in">${inner}</div></section>`, reply = (inner, after = "") => panel("reply", "AI 回复区", `<div class="flow" id="log" aria-live="polite">${inner}</div>${after}`), one = () => innerWidth <= 720; // one：窄屏，上下排
const empty = `<div class="none"><p>- 开始和 AI 聊天 -</p>${desert}</div>`, legend = () => { const [a, b] = [L.compare.legend].flat().length > 1 ? L.compare.legend : ["资料里有", "AI 编的"]; return `<p class="legend"><mark class="ok">绿色</mark> ${a}　<mark class="bad">橙色</mark> ${b}</p>`; };
const paper = (f, on) => `<b class="lab">附件</b><button class="file${on ? " on" : ""}" data-file aria-pressed="${!!on}">${GLYPH.file}<span>${f[0]}</span><em>${on ? "已附上 ✓" : "点一下附上"}</em></button><div class="paper"><p>${esc(f[1]).replace(/\n/g, "<br>")}</p></div>`;
const answer = (sel, html) => tagged(html + (L.checks ? checks(L.checks(plain(html), sel)) : ""), L.tag ?? "写好的回答");
const quiz = z => `<fieldset class="quiz"><legend>想一想：${esc(z.q)}</legend><div>${z.o.map((o, i) => `<button class="opt${S.quiz === i ? (i === z.a ? " ok" : " bad") : ""}" data-quiz="${i}" aria-pressed="${S.quiz === i}">${esc(o)}</button>`).join("")}</div>${S.quiz >= 0 ? `<p role="status"><b>${S.quiz === z.a ? "答对了。" : "再想想。"}</b>${S.quiz === z.a ? esc(z.why) : ""}</p>` : ""}</fieldset>`;

// ---------- 七页 ----------
const PAGE = [
  () => `<h1 tabindex="-1">${L.ask}</h1><p class="lead">${L.lead}</p>${scene(L.prop)}`,
  () => `<h1 tabindex="-1">${L.task.title}</h1><p class="lead">${L.task.text}</p><div class="cards">${L.task.cards.map(([g, t, x]) => `<div class="card">${GLYPH[g]}<b>${t}</b><p>${x}</p></div>`).join("")}</div>`,
  () => `<h1 tabindex="-1">试着选择内容</h1><div class="two">${panel("mine", "我的输入区", `<b class="lab">${L.first.label}</b><div class="box">${S.put ? chip(L.first.chip, "data-unput", 0, !S.first) : '<p class="hint">点下面的词块，放进来</p>'}<button class="send" data-send ${S.put && !S.first ? "" : "disabled"}>送出</button></div>${chip(L.first.chip, S.put ? "disabled" : "data-put", S.put)}`)}${reply(S.first ? mine(L.first.chip) + answer({}, S.first) : empty)}</div>${S.first && /class="bad"/.test(S.first) && L.compare.legend ? legend() : ""}`,
  () => { const A = L.again, on = A.groups.filter(g => S.sel[g[0]] >= 0); return `<h1 tabindex="-1">再试一次，换个方式</h1><div class="two">${panel("mine", "我的输入区", `<div class="box">${chip(A.base ?? L.first.chip, "disabled")}${on.map(g => chip(g[2][S.sel[g[0]]], `data-pick="${g[0]},${S.sel[g[0]]}"`, 0, 1)).join("")}${S.sel.file ? `<span class="clip">${GLYPH.file}${A.file[0]}</span>` : ""}<button class="send" data-send ${on.length >= A.need * A.groups.length && (on.length || S.sel.file) ? "" : "disabled"}>送出</button></div><b class="lab">${A.label}</b>${A.file ? paper(A.file, S.sel.file) : ""}${A.groups.map((g, n) => `<div class="grp${g[2].length < 2 ? " one" : ""}"><span>${g[1]}</span>${(A.flip && n % 2 ? g[2].map((t, i) => [t, i]).reverse() : g[2].map((t, i) => [t, i])).map(([t, i]) => chip(t, `data-pick="${g[0]},${i}" aria-pressed="${S.sel[g[0]] === i}"`, S.sel[g[0]] === i)).join("")}</div>`).join("")}`)}${reply(S.sent ? mine(S.sent.say) + answer(S.sent.sel, S.sent.html) : empty)}</div>${L.compare.legend ? legend() : ""}`; },
  () => { const C = L.compare, sel = S.on ? C.on : C.off, k = S.on ? "on" : "off"; S.cmp[k] ??= L.again.reply(sel); return `<h1 tabindex="-1">比较看看，有何不同？</h1><p class="sw"><span id="swl">${C.toggle}：</span><button role="switch" aria-checked="${S.on}" aria-labelledby="swl" data-switch><i></i></button><b>${S.on ? "开" : "关"}</b></p><div class="two">${panel("mine", "我的输入区", `<b class="lab">我说的话：</b><div class="box">${chip(L.again.base ?? L.first.chip, "disabled")}${L.again.groups.filter(g => sel[g[0]] >= 0).map(g => chip(g[2][sel[g[0]]], "disabled")).join("")}${sel.file ? `<span class="clip">${GLYPH.file}${L.again.file[0]}</span>` : ""}</div>`)}${reply(mine(words(L, sel)) + answer(sel, S.cmp[k]))}</div>${C.legend ? legend() : ""}${C.quiz ? quiz(C.quiz) : ""}`; },
  () => { const T = L.trial, r = S.tr, ctl = `${r.chips ? `<div class="grp next">${r.chips.map(c => `<button class="chip${cd(c.t)}" data-say="${esc(c.t)}">${bare(c.t)}${c.tip ? `<small>${c.tip}</small>` : ""}</button>`).join("")}</div>` : ""}${r.input ? `<div class="box write"><textarea id="say" rows="${one() ? 3 : 4}" maxlength="400" aria-label="写给 AI 的话" placeholder="${esc(T.ph)}">${esc(r.draft ?? "")}</textarea><button class="send" data-send>送出</button></div>` : ""}${T.live ? '<div id="brain"></div>' : ""}`; return `<h1 tabindex="-1">自己试试</h1><div class="two">${panel("mine", "我的输入区", `<p class="job">${esc(T.task)}</p>${T.extra ?? ""}${T.file ? paper(T.file, r.file) : ""}${one() ? "" : ctl}`)}${reply(r.log.length ? r.log.join("") : empty, one() ? ctl : "")}</div>`; },
  () => { const x = S.won; return `<h1 tabindex="-1">恭喜完成！</h1><p class="lead">${L.finish.text}</p>${dance()}<p class="gain">${x.gain ? `获得 <b>${x.gain}</b> exp` : "这一课学过了，经验值不重复加"}</p><div class="lv"><svg viewBox="0 0 20 28" aria-hidden="true"><path d="M12 0L1 16h7l-2 12L19 11h-8z" fill="#fdb644"/></svg><b>LV${x.lv}.</b><div class="track"><i style="--w:${x.part}"></i></div><span>${x.exp} / ${x.next}</span></div><ul class="points">${L.finish.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`; },
];
const MIO = [() => L.mio, () => L.task.mio, () => L.first.mio[S.first ? 1 : 0], () => (S.sent ? line(L.again.mio[1]) : L.again.mio[0]), () => L.compare.mio[S.on ? 1 : 0], () => S.tr.mio, () => ["joy", "我们又会了一样！回走廊看看别的门？"]];
const OPEN = [() => 1, () => 1, () => S.first, () => S.sent, () => 1, () => S.tr.n, () => 1], NEXT = ["开始", "开始", "下一步", "下一步", "下一步", "下一步", "完成"];
// 问 Mio 要提示的时候，停在哪一步就说哪一步的，不说答案
const HINT = [
  () => ["先看图，再把上面那个问题读一遍。猜一猜，学完了再回来对。"],
  () => ["两张卡是两种做法。想一想，哪一种会做得更好，为什么？"],
  () => [S.first ? "看看 AI 的回答：缺了什么，哪里不对？记着这个，再去下一步。" : S.put ? "放好了。点「送出」，看看 AI 怎么答。" : "点一下词块，把它放进框里，再点「送出」。"],
  () => [L.again.need ? "每一行都挑一个词块，再点「送出」。" : "挑一个词块，再点「送出」。", L.again.file && "那份附件，附上和不附上，各送一次，比一比。", "换掉一个词块，再送一次。只变一处，才看得出是谁起的作用。"],
  () => ["把开关关上，再打开。两次的回答，差在哪一句？", L.compare.quiz && "拿题里的每个选项，跟上面的回答对一对。对不上的先划掉。"],
  () => { const T = L.trial, r = S.tr; if (r.done) return ["这一步做到了，点「下一步」。"]; if (!T.input) return ["把最后那个问题再读一遍。它问的是哪一件事？", "回到上面的任务和图里，找跟这件事有关的地方。", r.chips && "一个一个看选项，先去掉肯定不对的。"];
    const lack = T.needs?.filter(([re]) => !re.test((r.st.all ?? "") + (r.draft ?? ""))) ?? []; return ["数一数，任务里要你说几件事。一件一件写进去。", T.file && !r.file && "那份附件，AI 还没看到。", ...lack.map(n => `AI 会问你：${n[1]}？先写上。`), "对着任务念一遍你写的，漏了哪件补哪件。"]; },
  () => ["把学到的那几句，用你自己的话讲给别人听。讲不出来的那句，就再看一遍。"],
];
export const hints = () => HINT[S.page]().filter(Boolean);

function draw(fresh) {
  const p = S.page, y = $("page").scrollTop, was = $("log")?.scrollTop, hold = fresh ? null : document.activeElement?.closest?.("#page button")?.dataset, mk = hold && Object.entries(hold)[0];
  $("page").innerHTML = `<div class="col p${p}${fresh ? " new" : ""}">${PAGE[p]()}</div>`; $("steps").innerHTML = STEPS.map((t, i) => { const now = STEP[p], st = i < now || p === 6 ? "ok" : i === now ? "now" : ""; return `<li class="${st}"${i === now ? ' aria-current="step"' : ""}><i aria-hidden="true">${st === "ok" ? "✓" : ""}</i><span>${t}</span></li>`; }).join("");
  $("prev").hidden = p === 0 || p === 6; $("next").textContent = NEXT[p]; $("next").disabled = !OPEN[p](); $("lesson").dataset.page = p; pal(MIO[p]()); if (p === 5) brain();
  if (fresh) { $("page").scrollTop = 0; $("page").querySelector("h1").focus({ preventScroll: true }); } else { $("page").scrollTop = y; if ($("log")) $("log").scrollTop = was; if (mk) [...$("page").querySelectorAll(`button[data-${mk[0]}]`)].find(b => b.dataset[mk[0]] === mk[1])?.focus({ preventScroll: true }); }
}
const land = () => [...$("page").querySelectorAll(".reply .ai")].at(-1)?.classList.add("new"); // 只让新来的回答淡入
const show = () => { const r = $("page").querySelector(".reply"), log = $("log"), to = one() ? [...log.querySelectorAll(".me")].at(-1) : r; log.scrollTop = log.scrollHeight; if (one() || r.getBoundingClientRect().top < $("page").getBoundingClientRect().top) to.scrollIntoView({ block: "start", behavior: WAIT ? "smooth" : "auto" }); };
// 先显示「正在想」，再把回答放上来。途中换了页就算了
async function think(said, job) { busy = 1; const at = S, p = S.page, box = $("log"); if (box.querySelector(".none") || p !== 5) box.innerHTML = ""; box.insertAdjacentHTML("beforeend", mine(said) + wait); for (const b of $("page").querySelectorAll("[data-send], [data-say]")) b.disabled = true; pal(["dots", "它在想……"]); show(); const [r] = await Promise.all([job(), new Promise(f => setTimeout(f, WAIT))]); busy = 0; return [r, S === at && S.page === p && !$("lesson").hidden]; }

async function send(t) {
  if (busy) return; if (S.page === 2) { const s = S, [h, here] = await think(L.first.chip, async () => L.first.reply()); s.first = h; if (here) { draw(); land(); show(); } return; }
  if (S.page === 3) { const s = S, sel = { ...S.sel }, say = words(L, sel), [h, here] = await think(say, async () => L.again.reply(sel)); s.sent = { sel, say, html: h }; if (here) { draw(); land(); show(); } return; }
  t = t.trim(); if (!t) return $("say").focus(); const T = L.trial, r = S.tr, file = r.file; r.draft = t;
  const [o, here] = await think(t, async () => { const o = T.hear(r.st, t, file); if (!T.live || mind.at !== "on") return o; try { const a = T.live(r.st, file), text = await ask(a.system, a.user, a.max), bad = T.checks(text).find(c => !c[1]); return { ...o, html: `<p>${esc(text).replace(/\n/g, "<br>")}</p>`, text, live: 1, done: !bad, mio: !bad ? ["love", "四条都做到了！这是模型当场写的，不是写好的。"] : T.file && !file ? ["warn", "资料还没附上，它只能猜。附上再送一次。"] : ["ask", `「${bad[0]}」没做到。改改你的请求，再送一次。`] }; } catch { return { ...o, mio: ["warn", "模型没答上来，先用写好的回答。"] }; } });
  r.n++; r.log.push(mine(t), tagged(o.html + checks(o.text ? T.checks(o.text) : o.checks), o.live ? "模型现答，在这台设备上跑" : T.tag ?? "写好的回答", o.live)); r.chips = o.chips; r.input = o.input ?? (!!T.input || r.input); r.mio = o.mio; r.done = o.done; r.draft = o.keep ? t : ""; if (here) { draw(); land(); if (o.done) cheer(); const g = $("log"); g.scrollTop = g.scrollHeight; show(); if (r.input && innerWidth > 1000) $("say").focus({ preventScroll: true }); }
}
const BRAIN = { look: "正在看这台设备能不能跑小模型……", ask: "现在用的是写好的回答。想让 AI 当场回答，要下载一个小模型，352 MB，只在这台设备上跑，不花钱。", down: "正在下载……", open: "下好了，正在打开……", on: "小模型开着：回答由它当场写，可能会写错。", fail: "没下完。再点一次，会接着下。", weak: "这台设备跑得太慢，先用写好的回答。", off: "试玩版没带小模型，用的是写好的回答，一样能学完。" };
function brain() { const b = $("brain"); if (!b) return; if (mind.at === "look") wake(); b.className = "is-" + mind.at; b.innerHTML = `<p role="status">${BRAIN[mind.at]}${mind.at === "down" ? ` ${mind.pct}%` : ""}</p>${mind.at === "down" ? `<progress max="100" value="${mind.pct}"></progress>` : ["ask", "fail", "weak"].includes(mind.at) ? `<button data-wake>${mind.at === "ask" ? "下载小模型" : "再试一次"}</button>` : ""}`; }
mind.tell = () => { if (S?.page === 5) brain(); };

// ---------- 点 ----------
$("page").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled || busy) return; const d = b.dataset;
  if ("put" in d) { S.put = 1; draw(); $("page").querySelector("[data-send]").focus({ preventScroll: true }); } else if ("unput" in d) { if (!S.first) { S.put = 0; draw(); } } else if ("send" in d) send($("say")?.value ?? "");
  else if (d.pick) { const [k, i] = d.pick.split(","); S.sel[k] === +i ? delete S.sel[k] : (S.sel[k] = +i); draw(); } else if ("file" in d) { if ($("say")) S.tr.draft = $("say").value; const o = S.page === 5 ? S.tr : S.sel; o.file ? delete o.file : (o.file = 1); draw(); }
  else if ("switch" in d) { S.on = !S.on; if (L.tag) delete S.cmp[S.on ? "on" : "off"]; draw(); } else if (d.quiz) { S.quiz = +d.quiz; draw(); const ok = S.quiz === L.compare.quiz.a; pal(["", ok ? "答对了！" : "再想想？换一个试试。"]); if (ok) cheer(); } else if (d.say) send(d.say); else if ("wake" in d) wake(true);
});
$("page").addEventListener("keydown", e => { if (e.target.id === "say" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(e.target.value); } });
$("page").addEventListener("input", e => { if (e.target.id === "say") S.tr.draft = e.target.value; });
$("next").addEventListener("click", () => { if (busy) return; if (S.page === 6) { kept.delete(id); return back(); } S.page++; if (S.page === 6) S.won = finish(id); draw(1); });
$("prev").addEventListener("click", () => { if (busy) return; S.page--; draw(1); }); $("back").addEventListener("click", () => back());
addEventListener("message", e => { const f = [...document.querySelectorAll("iframe.web")].find(f => f.contentWindow === e.source); if (f && e.data?.h > 0) f.style.height = Math.min(e.data.h + 2, 1000) + "px"; }); // 小网页报上来的高
addEventListener("keydown", e => { if (e.key === "Escape" && !$("lesson").hidden) back(); });
export const setup = f => ({ back, finish } = f);
export function open(k, routeTitle, title) {
  id = k; L = LESSONS[k]; if (!kept.has(k)) { const o = L.trial.start(); kept.set(k, { page: 0, sel: {}, on: true, cmp: {}, quiz: -1, tr: { st: {}, log: o.html ? [tagged(o.html, L.trial.tag ?? "写好的回答")] : [], chips: o.chips, input: o.input ?? !!L.trial.input, mio: o.mio, n: 0 } }); } S = kept.get(k); if (S.page === 6) { kept.delete(k); return open(k, routeTitle, title); }
  $("ttl").textContent = `${routeTitle}：\u200b${title}`; $("lesson").hidden = false; busy = 0; draw(1);
}
export const close = () => { $("lesson").hidden = true; };
