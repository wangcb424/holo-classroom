// 网页课：HTML/CSS、JavaScript，和四个能用的小网页
import { p, dim, page, bars, asks, esc, mark, paper, table, code, cells, log } from "./kit.js";

// ---------- W03 值日抽签器 ----------
const NAMES = ["小林、小航、小雨、阿哲", "小禾、小澈、小岚、小周、阿木"];
// bug：少算一个，最后一个名字永远抽不到
const picker = (names, { bug, tip, who = "" } = {}) => page(`<style>body{background:#ecfccb;text-align:center}main{background:#fff;border-radius:16px;padding:14px 18px;max-width:380px;margin:auto}button{background:#4d7c0f}#r{font-size:28px;font-weight:700;margin:8px 0}small{color:#64748b}.t{background:#fef9c3;border-radius:8px;padding:4px 10px}</style><main><h1>${esc(who)}今天谁值日</h1><p>名单：${esc(names)}</p><button id="b">抽一个</button><p id="r">还没抽</p><small id="n"></small>${tip ? `<p class="t">${esc(tip)}</p>` : ""}</main><script>const a=${JSON.stringify(names.split("、"))},c=a.map(()=>0),s=()=>n.textContent=a.map((x,i)=>x+" "+c[i]).join(" · ");b.onclick=()=>{const i=Math.floor(Math.random()*${bug ? "(a.length-1)" : "a.length"});c[i]++;r.textContent=a[i];s()};s()</script>`, tip ? 292 : 250, "值日抽签器");
const sixty = (names, bug) => { const a = names.split("、"), c = a.map(() => 0); for (let i = 0; i < 60; i++) c[Math.floor(Math.random() * (a.length - (bug ? 1 : 0)))]++; return p("我替你连着抽了 60 次：") + bars(a.map((x, i) => [x, c[i] / 60, c[i] + " 次"])); };
const w03 = s => { const names = NAMES[s.names] ?? "同学甲、同学乙、同学丙", bug = s.rule !== 0; return p(s.names >= 0 ? "抽签器做好了，点一下试试。" : "抽签器做好了。你没给名单，我先编了三个名字。") + picker(names, { bug, tip: ["擦完黑板记得洗手", "放学前倒好垃圾"][s.tip], who: s.who === 0 ? "七年级二班" : s.who === 1 ? "观星社" : "" }) + sixty(names, bug); };
// ---------- 两种小网页 ----------
// both：左边那段代码，和照它画出来的画面。more 是代码里不写出来的那点帮手
const both = (src, more = "", swap = s => s) => code("html", src) + page(`<style>body{padding:8px}</style>${swap(src)}${more}`, 160, "这段代码画出来的网页");
// app：一张卡片样的小工具，js 里用 $("#x") 找东西。手机上框只有 270 宽，别放太宽的
const app = (title, [bg, ink], inner, js = "", css = "") => page(`<style>body{background:${bg};padding:10px;text-align:center}main{background:#fff;border-radius:16px;padding:14px 12px;max-width:380px;margin:auto}button{background:${ink}}button:disabled{opacity:.4}${css}</style><main>${inner}</main><script>const $=s=>document.querySelector(s);${js}</script>`, 260, title);
const lettered = rows => code("js", rows.map((t, i) => `${"ABCDE"[i]}  ${t}`).join("\n")); // 排顺序用：每行前面标个字母

// ---------- H1 网页的骨架 ----------
const bone = s => {
  const src = [["<h1>纸翼社的周末</h1>", "<p>纸翼社的周末</p>"][s.head] ?? "纸翼社的周末", s.body === 0 ? "<p>我们准备试飞两种纸飞机。</p>" : "我们准备试飞两种纸飞机。", ["<ul>\n  <li>宽翼号</li>\n  <li>细翼号</li>\n</ul>", "<p>宽翼号</p>\n<p>细翼号</p>", "        宽翼号\n        细翼号"][s.list] ?? "宽翼号\n细翼号"].join("\n"), n = t => src.split(`<${t}>`).length - 1;
  return both(src) + p(src.includes("<") ? `电脑认出来：大标题 ${n("h1")} 个，段落 ${n("p")} 段，清单 ${n("li")} 项。` : "一个标签也没有。换了行，电脑也不管，全挤在一起。");
};
const bag = line => both(`<h1>带上什么</h1>\n${line}\n<ul>\n  <li>彩笔</li>\n  <li>收纳袋</li>\n</ul>`), OPEN = "<p>请带 <strong>方形纸片。</p>", SHUT = "<p>请带 <strong>方形纸片。</strong></p>";

// ---------- H2 链接、图片和属性 ----------
// 代码里只写文件名，画的时候换成真的图。点链接不真的跳走，把要去的那一行点亮
const PICS = { plane: '<path d="M8 12L56 32 8 52l12-20z" fill="#6d28d9"/>', disc: '<circle cx="32" cy="32" r="22" fill="#b45309"/>', boat: '<path d="M4 38h56L48 56H16zM34 6v28H12z" fill="#dc2626"/>' };
const draw = src => src.replace(/(\w+)\.svg/g, (_, k) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${PICS[k]}</svg>`));
const HOP = `<style>p[id]{padding:2px 8px;border-radius:8px}.on{background:#fde047}</style><script>document.onclick=e=>{const a=e.target.closest("a");if(a){e.preventDefault();for(const x of document.querySelectorAll("p[id]"))x.className="#"+x.id===a.getAttribute("href")?"on":""}}</script>`, linked = src => both(src, HOP, draw);
const SPOT = { tools: "工具区：方形纸、彩笔。", notes: "记录区：宽翼号向左飞。", tips: "说明区：每轮只改一个折法。" }, spots = (...k) => k.map(x => `<p id="${x}">${SPOT[x]}</p>`).join("\n");
const TEXT = ["查看记录", "查看工具"], GO = ["notes", "tools"], FILES = ["plane", "disc"], ALT = ["紫色纸飞机图标", "橙色圆片图标"];
const h2 = ({ text = 0, href = 0, src = 0, alt = 0 }) => linked(`<a href="#${GO[href]}">${TEXT[text]}</a>\n${spots("tools", "notes")}\n<img src="${FILES[src]}.svg" alt="${ALT[alt]}" width="64">`) + dim("点一下链接，亮起来的那行就是它去的地方。") + table(["", "看得见的", "属性里写的"], [{ r: ["链接", TEXT[text], "去" + SPOT[GO[href]].slice(0, 3)], c: text === href ? "ok" : "bad" }, { r: ["图片", ["纸飞机", "圆片"][src], ALT[alt]], c: src === alt ? "ok" : "bad" }]);
const links = (to, more = "") => `<a href="#tools">查看工具</a>\n<a href="#${to}">查看记录</a>\n<a href="#tips">查看说明</a>\n${spots("tools", "notes", "tips")}${more}`;

// ---------- H3 给网页换颜色和留空隙 ----------
const tray = ({ who, pad, out, line }) => {
  const [P, M, B] = [pad === 0 ? 16 : 4, out === 0 ? 16 : 4, line === 0 ? 6 : 2], to = [".note", "p"][who];
  return both(`<style>\n.tray { display: flex; background: #cbd5e1; }\n.note { padding: ${P}px; margin: ${M}px; border: ${B}px solid #334155; background: #fff; }${to ? `\n${to} { color: #6d28d9; }` : ""}\n</style>\n<h1>纸翼社便签</h1>\n<div class="tray">\n  <p class="note">折法</p>\n  <p class="note">距离</p>\n</div>\n<p>每轮只改一个折法。</p>`) + table(["量一量", ""], [["字到边框", `${P}px`], ["边框粗细", `${B}px`], ["两张便签隔多远", `${M} + ${M} = ${2 * M}px`], ["变紫的字", ["两张便签", "两张便签，还有下面那句"][who] ?? "没有"]]);
};
const poster = (pad, who) => both(`<style>\n.poster { border: 4px solid #0f766e; margin: 8px; padding: ${pad}px; }\n${who} { color: #dc2626; }\n</style>\n<div class="poster">\n  <h1>试飞日</h1>\n  <p class="must">记得带收纳袋。</p>\n  <p>宽翼号和细翼号都要试。</p>\n</div>`);

// ---------- H4 读懂名片页面并找出问题 ----------
const light = c => [.2126, .7152, .0722].reduce((n, k, i) => { const v = parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16) / 255; return n + k * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); }, 0), apart = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); }; // 字和底色的明暗差几倍，网页的通行标准是 4.5 倍
const vcard = ({ ink, wide }) => {
  const color = ink === 0 ? "#1f2937" : "#e5e7eb", bg = ink === 1 ? "#e5e7eb" : "#ffffff", k = apart(color, bg);
  return both(`<style>\n.phone { width: 240px; border: 2px dashed #475569; overflow-x: ${wide === 1 ? "hidden" : "auto"}; }\n.card { width: ${wide === 0 ? "100%" : "420px"}; padding: ${ink === 2 ? 24 : 8}px;${wide === 2 ? " font-size: 12px;" : ""} background: ${bg}; color: ${color}; }\n</style>\n<div class="phone">\n  <div class="card">\n    <h1>阿岚的名片</h1>\n    <p>我喜欢折纸和记录云的形状，本周想试试弧形纸翼。</p>\n  </div>\n</div>`) + table(["查一查", "结果"], [{ r: ["字和底色差几倍", `${k.toFixed(1)} 倍，${k >= 4.5 ? "够清楚" : "要 4.5 倍才好认"}`], c: k >= 4.5 ? "ok" : "bad" }, { r: ["名片有多宽", wide === 0 ? "跟手机一样宽" : `420，手机只有 240${wide === 1 ? "，右边切掉了" : ""}`], c: wide === 0 ? "ok" : "bad" }]);
};
const notice = (time, list) => both(`<style>\n.box { width: 100%; background: #fff; }\n.time { color: ${time}; }\n.list { width: ${list}; }\n</style>\n<div class="box">\n  <h1>观星社集合</h1>\n  <p class="time">今晚 7 点，操场见。</p>\n  <p class="list">带上外套、手电筒、星图、水杯，还有一本记录用的小本子。</p>\n</div>`);

// ---------- W10 课程表网页 ----------
const DAYS = ["周一", "周二", "周三", "周四", "周五"], NOTE = (wed, thu) => `周一：语文、数学、英语、体育\n周二：数学、语文、科学、音乐\n周三：英语、数学、语文、${wed}\n周四：语文、英语、数学、${thu}\n周五：数学、英语、道法、劳动`, week = t => t.split("\n").map(l => l.slice(3).split("、"));
const NOTE_A = NOTE("美术", "科学"), NOTE_B = NOTE("书法", "合唱"), MADE = DAYS.map(() => ["语文", "数学", "英语", "体育"]), swap = (a, b) => DAYS.map((d, i) => DAYS[i === a ? b : i === b ? a : i]); // swap：表头有两天写反了，下面的课没跟着换
const timetable = (who, cols, heads, today, bold) => app("课程表", ["#fef3c7", "#92400e"], `<h1>${who}课程表</h1><table><tr><th></th>${heads.map(d => `<th>${today ? `<button>${d}</button>` : d}</th>`).join("")}</tr>${[0, 1, 2, 3].map(i => `<tr><th>${i + 1}</th>${cols.map(c => `<td>${c[i]}</td>`).join("")}</tr>`).join("")}</table>${today ? '<p id="out" role="status">今天周几？点一下。</p>' : ""}`,
  today ? `const T=[...document.querySelectorAll("tr")];document.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{T.forEach(r=>[...r.children].forEach((c,k)=>c.className=k===i+1?"on":""));$("#out").textContent="今天是"+b.textContent+"，带："+T.slice(1).map(r=>r.children[i+1].textContent).join("、")})` : "", `main{padding:12px 6px}table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:14px}th,td{border:1px solid #fcd34d;padding:6px 0;font-weight:400}th:first-child{width:22px}tr:first-child th{font-weight:700${bold ? ";background:#b45309;color:#fff" : ""}}th button{padding:4px 0;width:100%;border-radius:0;font-size:14px}.on{background:#fde047;color:#243247}`);
const w10 = s => { const cols = s.file ? week(NOTE_A) : MADE, heads = s.order === 0 ? DAYS : swap(2, 3), got = cols[heads.indexOf("周三")][3]; return p(s.file ? "课程表做好了。" : "课程表做好了。你没给课表，我编了一份，每天都一样。") + timetable(["七年级二班", "初一三班"][s.who] ?? "", cols, s.file ? heads : DAYS, s.today === 0, s.order === 1) + (s.file ? `<p>翻到周三第 4 节：网页写着${mark(got, got === "美术")}，本子上是美术。</p>` : ""); };

// ---------- J1 值和类型 ----------
const V = [1, "1"], q = JSON.stringify, kind = v => (typeof v === "number" ? "数字" : "文字");
const pair = ({ a, b, op = 0 }) => { const x = V[a], y = V[b], r = op ? x === y : x + y; return code("js", `const a = ${q(x)};\nconst b = ${q(y)};\nconsole.log(a ${op ? "===" : "+"} b);`, r) + table(["名字", "装着", "种类"], [["a", q(x), kind(x)], ["b", q(y), kind(y)]]) + p(op ? (r ? "true 就是「是」：值一样，种类也一样。" : "false 就是「否」：种类不一样，不算相等。") : r === 2 ? "两个数字，加起来是 2。" : "有文字，就接在一起，成了「11」。"); };
const lock = pass => app("柜子的密码锁", ["#dbeafe", "#1d4ed8"], '<h1>纸翼社的柜子</h1><p>密码是 1</p><input id="say" aria-label="输入密码" inputmode="numeric" size="6"> <button>开门</button><p id="out" role="status">门关着</p>', `$("button").onclick=()=>{const typed=$("#say").value;$("#out").textContent=typed===${pass}?"门开了":"密码不对"}`);

// ---------- J2 条件判断 ----------
const CUT = [[">= 6", v => v >= 6], ["> 6", v => v > 6], ["=== 6", v => v === 6]], gear = ok => (ok ? "展示档" : "练习档");
const stage = ({ n, cut }) => { const cards = 5 + n, [op, ok] = CUT[cut], want = gear(cards >= 6), got = gear(ok(cards)); return code("js", `const cards = ${cards};\nlet stage = "练习档";\nif (cards ${op}) {\n  stage = "展示档";\n}\nconsole.log(stage);`, got) + `<p>规矩是至少 6 张能展示，${cards} 张该进${want}。${mark(got === want ? "对上了" : "没对上", got === want)}</p>` + dim("别的张数呢？黄格子能进展示档：") + cells([[3, 4, 5, 6, 7, 8, 9]], v => (ok(v) ? "#fde047" : "#ebebf3"), String); };
const loan = op => app("借书机", ["#dcfce7", "#15803d"], '<h1>图书角借书机</h1><p>每人最多借 3 本</p><button>借一本</button><p id="out" role="status">借了 0 本</p>', `let books=0;$("button").onclick=()=>{if(books${op}3){books=books+1;$("#out").textContent="借了 "+books+" 本"}else $("#out").textContent="不能再借了，手里有 "+books+" 本"}`);

// ---------- J3 数组与循环 ----------
const LIST = [[3, 5, 2], [4, 1, 6, 3]];
const gather = ({ list, from, zero }) => { const a = LIST[list], all = a.reduce((x, y) => x + y), rows = []; let t = 0; for (let i = from; i < a.length; i++) { if (zero) t = 0; t += a[i]; rows.push([`第 ${rows.length + 1} 轮`, i, a[i], t]); } return code("js", `const batches = [${a.join(", ")}];\nlet total = 0;\nfor (let i = ${from}; i < batches.length; i = i + 1) {\n${zero ? "  total = 0;\n" : ""}  total = total + batches[i];\n}\nconsole.log(total);`, t) + table(["", "编号 i", "这一格", "total"], rows) + `<p>自己加一遍：${a.join(" + ")} = ${all}。${mark(t === all ? "对上了" : "没对上", t === all)}</p>`; };
const todo = all => app("准备进度", ["#ffedd5", "#c2410c"], `<h1>试飞准备</h1>${["方形纸", "彩笔", "收纳袋", "记录本"].map(t => `<label><input type="checkbox"> ${t}</label>`).join("")}<div><i id="bar"></i></div><p id="out" role="status">完成 0%</p>`, `const a=[...document.querySelectorAll("input")];onchange=()=>{const done=a.filter(x=>x.checked).length,v=done?done/${all ? "a.length" : "done"}*100:0;$("#bar").style.width=v+"%";$("#out").textContent="完成 "+v+"%"}`, "label{display:inline-block;margin:4px 8px}main div{height:14px;border-radius:7px;background:#e2e8f0;overflow:hidden;margin-top:8px}#bar{display:block;height:100%;width:0;background:#c2410c}");

// ---------- J4 函数与对象 ----------
const machine = ({ add, keep }) => { const n = [3, 10][add], r = 4 + n, call = `addCards(saved, ${n})`; return code("js", `function addCards(current, extra) {\n  const next = current + extra;\n  return next;\n}\nlet saved = 4;\n${[`const updated = ${call};\nconsole.log(saved, updated);`, `saved = ${call};\nconsole.log(saved);`, `${call};\nconsole.log(saved);`][keep]}`, [`4 ${r}`, r, 4][keep]) + log([["送进去", `current 是 4，extra 是 ${n}`], ["机器算", `4 + ${n} = ${r}`], ["交回来", r], ["放哪里", ["放进 updated，saved 还是 4", `放回 saved，4 换成了 ${r}`, `没有名字接，${r} 丢了，saved 还是 4`][keep], keep === 2 ? "bad" : "ok"]]); };

// ---------- J5 读懂点击计数器并找出问题 ----------
const counter = ({ click, show }) => {
  const first = click === 1 ? 1 : 0, step = click === 2 ? 2 : 1, once = click !== 0, seen = [1, 2, 3].map(i => (show === 0 ? first + step * (once ? 1 : i) : 0));
  return both(`<button id="add">记录一次</button>\n<p>已记录：<span id="count">${show === 1 ? 1 : 0}</span></p>\n<script>\nlet count = ${first};\nconst button = document.querySelector("#add");\nconst display = document.querySelector("#count");\nbutton.addEventListener("click", function record() {\n  count = count + ${step};\n  display.textContent = ${show === 0 ? "String(count)" : '"0"'};\n}${once ? ", { once: true }" : ""});\n</script>`) + table(["连点三下", "该显示", "会显示"], seen.map((v, i) => ({ r: [`第 ${i + 1} 下`, i + 1, v], c: v === i + 1 ? "ok" : "bad" })));
};
const rope = fix => app("跳绳计数器", ["#fce7f3", "#be185d"], '<h1>跳绳计数器</h1><p id="out" role="status">0</p><button id="add">跳一个</button> <button id="reset">清零</button>', `let count=0;const display=$("#out");$("#add").onclick=()=>{count=count+1;display.textContent=count};$("#reset").onclick=()=>{display.textContent="0";${fix ? "count=0;" : ""}}`, "#out{font-size:44px;font-weight:700;margin:0}");

// ---------- W04 期末倒计时 ----------
const iso = ([m, d]) => `2027-0${m}-${String(d).padStart(2, "0")}`, gap = (a, b) => (Date.parse(iso(b)) - Date.parse(iso(a))) / 864e5, day = ([m, d]) => `${m}月${d}日`;
// to 是牌子上写的日子，calc 是算天数时真用的日子。两个不一样，光看牌子看不出来
const board = (who, what, from, to, calc, cheer = "", big) => app("倒计时牌", ["#ede9fe", "#5b21b6"], `<small>${who}</small><h1>离${what}还有</h1><p><b id="left"></b> 天</p><p id="now"></p><p>${what}：${day(to)}</p><button>过一天</button>${cheer ? `<p class="t">${cheer}</p>` : ""}`, `const D=864e5,end=Date.parse("${iso(to)}"),calc=Date.parse("${iso(calc)}");let t=Date.parse("${iso(from)}");const draw=()=>{const d=new Date(t);$("#now").textContent="今天："+(d.getUTCMonth()+1)+"月"+d.getUTCDate()+"日";$("#left").textContent=(calc-t)/D;$("button").disabled=t>=end};$("button").onclick=()=>{t+=D;draw()};draw()`, `#left{font-size:${big ? 88 : 52}px;line-height:1.1;color:#5b21b6}.t{background:#ede9fe;border-radius:8px;padding:4px}`);
const plan = s => { const from = [6, [10, 15][s.today] ?? 1], to = [6, [24, 28][s.day] ?? 30]; return { from, to, calc: s.rule === 0 ? to : [7, to[1]] }; }; // bug：算的时候把 6 月写成了 7 月
const w04 = s => { const { from, to, calc } = plan(s), n = gap(from, to), got = gap(from, calc), lack = [s.today === undefined && "今天是几号", s.day === undefined && "几号考试"].filter(Boolean); return p("倒计时牌做好了。" + (lack.length ? `你没说${lack.join("、")}，我先猜着写。` : "")) + board(["七年级二班", "观星社"][s.who] ?? "", "期末考试", from, to, calc, ["每天复习一点点", "一起加油"][s.cheer], s.rule === 1) + dim("拿 6 月的日历数一数。紫格是今天，黄格一天一天数到考试：") + cells([1, 11, 21].map(a => Array.from({ length: 10 }, (_, i) => a + i)), v => (v === from[1] ? "#c4b5fd" : v > from[1] && v <= to[1] ? "#fde047" : "#ebebf3"), String) + `<p>日历上数是 ${n} 天，牌子写着${mark(got + " 天", n === got)}。</p>`; };

// ---------- W05 单词闪卡 ----------
const WORDS = ["apple：苹果、moon：月亮、river：河流、cloud：云朵", "cat：猫、dog：狗、sun：太阳、moon：月亮、star：星星"], COLORS = "red：红色、blue：蓝色、green：绿色、black：黑色", deck = t => t.split("、").map(x => x.split("："));
const slip = (a, i = 2) => a.map((c, k) => (k === i ? [c[0], a[i + 1][1]] : c)); // bug：第三张的背面抄成了下一张的
const flash = (cards, { who = "", ink = "#475569", count, cute } = {}) => app("单词闪卡", ["#f0f9ff", ink], `<h1>${who}单词闪卡</h1><button id="card"></button><p><button id="prev">上一张</button> <button id="next">下一张</button></p><p id="n" role="status">点卡片翻面</p>`, `const a=${q(cards)};let at=0,back=0;const draw=()=>{$("#card").textContent=a[at][back];${count ? '$("#n").textContent=(at+1)+" / "+a.length' : ""}},go=d=>{at=(at+d+a.length)%a.length;back=0;draw()};$("#card").onclick=()=>{back=1-back;draw()};$("#prev").onclick=()=>go(-1);$("#next").onclick=()=>go(1);draw()`, `#card{width:100%;height:110px;font-size:30px;font-weight:700;background:#fff;color:#0f172a;border:3px solid ${ink};border-radius:${cute ? 55 : 14}px}`);
const w05 = s => { const list = deck(WORDS[s.words] ?? "cat：猫、dog：狗、sun：太阳"), cards = s.words >= 0 && s.rule !== 0 ? slip(list) : list; return p(s.words >= 0 ? "闪卡做好了，点一下就翻面。" : "闪卡做好了。你没给单词表，我自己挑了 3 个。") + flash(cards, { who: ["", "同桌的"][s.who], ink: ["#2563eb", "#0f766e", "#7c3aed"][s.color], count: s.count === 0, cute: s.rule === 1 }) + (s.words >= 0 ? dim("我把每张都翻了一遍：") + table(["单词", "单词表", "卡片背面"], list.map(([w, t], i) => ({ r: [w, t, cards[i][1]], c: t === cards[i][1] ? "ok" : "bad" }))) : ""); };

// ---------- W06 春游投票页 ----------
// to：点第几个按钮，票加给第几个。bar：第几条长条，照谁的票数画
const poll = (title, names, { who = "", to = [0, 1, 2], bar = [0, 1, 2], reset, loud } = {}) => app("投票页", ["#fff7ed", "#c2410c"], `<small>${who}</small><h1>${title}</h1>${names.map((t, i) => `<div><button data-i="${i}">${t}</button><span><i id="b${i}"></i></span><b id="n${i}">0 票</b></div>`).join("")}<p id="sum" role="status">一共 0 票</p>${reset ? '<button id="reset">重新投票</button>' : ""}`, `const v=[0,0,0],to=${q(to)},bar=${q(bar)},draw=()=>{const m=Math.max(...v,1);v.forEach((n,i)=>{$("#n"+i).textContent=n+" 票";$("#b"+i).style.width=v[bar[i]]/m*100+"%"});$("#sum").textContent="一共 "+(v[0]+v[1]+v[2])+" 票"};document.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{v[to[b.dataset.i]]++;draw()});${reset ? '$("#reset").onclick=()=>{v.fill(0);draw()}' : ""}`, `main div{display:grid;grid-template-columns:78px 1fr 40px;gap:8px;align-items:center;margin:8px 0;font-size:14px}div button{padding:8px 2px${loud ? ";border:3px dashed #fde047;font-weight:700" : ""}}span{height:16px;border-radius:8px;background:#e2e8f0;overflow:hidden}i{display:block;height:100%;width:0;background:#c2410c}`);
const PLACES = ["植物园、科技馆、湖边公园", "动物园、博物馆、江边绿道"], names3 = s => (PLACES[s.places] ?? "地点一、地点二、地点三").split("、"), WINGS = ["宽翼号", "细翼号", "弧翼号"];
const w06 = s => { const names = names3(s), to = s.rule === 0 ? [0, 1, 2] : [0, 2, 1], v = [0, 0, 0], tap = [2, 1, 3]; tap.forEach((n, i) => (v[to[i]] += n)); return p(s.places >= 0 ? "投票页做好了，点名字就投一票。" : "投票页做好了。你没说有哪些地方，我先空着名字。") + poll("春游去哪儿", names, { who: ["七年级二班", "纸翼社"][s.who], to, reset: s.reset === 0, loud: s.rule === 1 }) + dim("我也替你点了几下：") + table(["地方", "点了几下", "加了几票"], names.map((t, i) => ({ r: [t, tap[i], v[i]], c: tap[i] === v[i] ? "ok" : "bad" }))); };

export default {
  W03: {
    checks: (t, s) => [["名单是你给的", s.names >= 0], ["每个名字都抽得到", s.rule === 0]],
    prop: { web: ["今天谁值日", "小林、小航、小雨、阿哲", "抽一个"] }, tag: "真的在抽，每次不一样", ask: "抽签器做好了，真的公平吗？", lead: "做一个按一下就抽出值日生的小网页，同学们都能用。", mio: ["happy", "你说，我做。做好了你可得多抽几次，替我查一查。"],
    task: { title: "同一台抽签器，查一查公不公平", text: "先只说一句，再把名单和规矩说清楚。每做一版，都连着抽 60 次，看看有没有人从来抽不到。", cards: [["short", "只说一句", "名单和规矩都没说"], ["clear", "说清规矩", "给名单，还要求每个名字都有机会"]], mio: ["dots", "抽一两次看不出毛病。抽 60 次呢？"] },
    first: { label: "先只说一句：", chip: "做一个值日抽签器", reply: () => w03({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["warn", "名字是我编的。还有，看看最后那个人抽到了几次？"]] },
    again: { label: "再说清几件事：", base: "做一个值日抽签器", groups: [["who", "给谁用", ["给七年级二班用", "给观星社用"]], ["names", "名单", ["名单：小林、小航、小雨、阿哲", "名单：小禾、小澈、小岚、小周、阿木"]], ["rule", "规矩", ["每个名字都要有机会被抽到", "抽的时候要热闹一点"]], ["tip", "加一句提醒", ["擦完黑板记得洗手", "放学前倒好垃圾"]]], need: 0, reply: w03,
      mio: [["lead", "一样一样加，送出以后在网页里点「抽一个」。"], s => (s.names === undefined ? ["dots", "名单还没给，我只好用编的名字。"] : s.rule !== 0 ? ["warn", "最后那个人是 0 次！我少算了一个，你没说我也没发现。"] : ["love", "每个人都抽得到了。这条规矩，得有人说出来。"])] },
    compare: { toggle: "说清每个名字都要抽得到", off: { who: 0, names: 0, tip: 0 }, on: { who: 0, names: 0, tip: 0, rule: 0 }, mio: [["warn", "看着一模一样，可阿哲一次也抽不到。"], ["happy", "四个人差不多，谁也没漏。"]], quiz: { q: "网页看上去没毛病，怎么发现有人抽不到？", o: ["看颜色好不好看", "抽一次，能出名字就行", "多抽几次，数数每人几次"], a: 2, why: "少算一个人的毛病，光看是看不出来的，要用起来数一数。" } },
    trial: asks("换个情境：观星社也拿到一台抽签器。你来当检查员，多点几次，找出毛病，再告诉 AI 怎么改。", [
      { say: p("在下面多点几次「抽一个」，看看次数。谁一直是 0 次？") + picker(NAMES[1], { bug: 1, who: "观星社" }), mio: ["lead", "点十几次，盯着下面那行小字。"], opts: ["小禾", "小岚", "阿木"], a: 2, why: "找到了，阿木永远抽不到。他排在名单最后一个。", no: ["小禾排第一，抽得到。再多点几次看看。", "小岚抽得到，只是要多点几次。", ""] },
      { say: p("怎么跟 AI 说，它才改得对？"), mio: ["ask", "说清楚要改成什么样，别只说「不对」。"], opts: ["改好一点", "每个名字都要有机会被抽到，包括最后一个", "把阿木的名字写大一点"], a: 1, why: "对。这句话能检查：抽很多次，每个人都有次数。", no: ["「好一点」我不知道是哪里，也没法检查。", "", "写大了，还是抽不到他。"] },
      { say: p("改好了，再试试：") + picker(NAMES[1], { who: "观星社" }) + p("最后，在下面加一句值日提醒。写一句你想加的。"), mio: ["happy", "现在阿木也抽得到了。还差一句提醒，你来写。"], key: /.{4,}/s, eg: "擦完桌子记得关灯", why: "好，这句加在最下面。抽签器可以给大家用了。", no: "再写长一点，让值日生知道要做什么。" },
    ], ["love", "是你查出来的！会用、会数，才知道做得对不对。"]),
    finish: { text: "你做出一台抽签器，还靠多抽几次找到了藏着的毛病。", points: ["给出名单和规矩，AI 就不用自己编。", "能点能动，不等于做对了，要用起来数一数。", "告诉 AI 改成什么样，说一句能检查的话。"] },
  },

  H1: {
    prop: { code: ["<h1>纸翼社的周末</h1>", "<ul>", "  <li>宽翼号</li>", "</ul>"] }, tag: "照左边的说法，当场画的", ask: "网页怎么知道，哪句是标题？", lead: "看网页代码里怎么排标题、段落和清单。", mio: ["dots", "我只看得见一串字。哪句是标题，得有人贴个标签告诉我。"],
    task: { title: "同样的字，贴不贴标签", text: "HTML 标签像给内容贴标签：h1 是大标题，p 是一段话，ul 是清单的外盒，li 是盒里的一项。字不变，看画面怎么变。", cards: [["short", "只写字", "一个标签也不贴"], ["code", "贴上标签", "标题、段落、清单各贴各的"]], mio: ["lead", "字一个都不改，只换标签。"] },
    first: { label: "先只把字交给它：", chip: "把这四句话放到网页上，不贴标签", reply: () => bone({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["warn", "代码里明明换了行，画出来全挤成一行了。"]] },
    again: { label: "给每句话挑个标签：", base: "把这四句话放到网页上", groups: [["head", "「纸翼社的周末」", ["标题用 h1", "标题用 p"]], ["body", "第二句", ["第二句用 p"]], ["list", "两架纸飞机", ["飞机外面包 ul，每架一个 li", "每架飞机一个 p", "飞机前面多打几个空格"]]], need: 0, reply: bone,
      mio: [["lead", "一样一样贴，看看画面哪里变了。"], s => (s.list === 2 ? ["ask", "空格我不认。两架飞机还是挤在一行。"] : s.list === 1 ? ["dots", "分行了，可没有小圆点。我不知道它们是一张清单。"] : s.head === 1 ? ["ask", "标题贴了 p，就跟普通的话一样大。"] : s.list !== 0 ? ["dots", "两架飞机还没贴标签，挤在一起。"] : s.head !== 0 ? ["happy", "小圆点出来了！最上面那句还没当成标题。"] : s.body !== 0 ? ["happy", "标题和清单都有了。中间那句还没贴标签。"] : ["love", "标题最大，段落一段，清单带小圆点。我全认出来了。"])] },
    compare: { toggle: "清单写进 ul 和 li", off: { head: 0, body: 0, list: 2 }, on: { head: 0, body: 0, list: 0 }, mio: [["ask", "打了好多空格，还是挤在一行。"], ["love", "一项一行，前面还有小圆点。"]], quiz: { q: "清单里的两项写在哪里？", o: ["ul 写在 li 里", "两个 li 都写在 ul 里", "只靠缩进就能生成"], a: 1, why: "ul 是外盒，li 是盒里的一项。缩进只是给人看着整齐，电脑不管。" } },
    trial: asks("换个情境：这一页写的是带上什么，有个标签忘了关。找出来，改好，再加一项。", [
      { say: bag(OPEN) + p("彩笔和收纳袋怎么也变粗了？先读代码：哪个开始标签没有配上结束标签？"), mio: ["lead", "结束标签多一个 /。一对一对地找。"], opts: ["`<ul>", "`<strong>", "`<h1>"], a: 1, why: "对。strong 让字变粗，没说到哪里为止，后面的字就一路粗下去了。", no: ["ul 关上了，看最后一行的 </ul>。", "", "h1 那一行的结尾就有 </h1>。"] },
      { say: p("只想让「方形纸片」这几个字变粗，那一行该怎么写？"), mio: ["ask", "盒子要先关里面，再关外面。"], opts: ["`<p>请带 <strong>方形纸片。</p></strong>", "`<p>请带 方形纸片。</strong></p>", "`" + SHUT], a: 2, why: "对。strong 在 p 里面，所以先关 strong，再关 p。", no: ["外面的 p 先关了，里面的 strong 还开着。顺序反了。", "只有结束，没有开始，电脑不知道从哪个字开始变粗。", ""] },
      { say: bag(SHUT) + p("现在只有一处是粗的。清单里还要加一项「剪刀」，这一行你来写："), mio: ["dots", "看看「彩笔」那一行是怎么写的。"], key: /<li>\s*剪刀\s*<\/li>/i, eg: "<li>剪刀</li>", why: "对。放进 <ul> 和 </ul> 中间，清单就有三项了。", no: "照着「彩笔」那一行写：前面 <li>，后面 </li>，剪刀放中间。" },
    ], ["love", "你会给网页贴标签了，还会查有没有忘了关。"], { ph: "写一行代码……" }),
    finish: { text: "你给字贴上标签，网页就认出了标题、段落和清单。", points: ["li 写在 ul 里面，成为清单的一项。", "里面的标签要先关上。", "代码里的换行和空格，不会变成画面上的换行。"] },
  },

  H2: {
    prop: { code: ['<a href="#notes">', "  查看记录", "</a>", '<img src="plane.svg">'] }, tag: "照左边的说法，当场画的", ask: "链接上的字，管得了去哪吗？", lead: "改一个链接，再看看怎么换图片。", mio: ["doubt", "链接上写着「查看工具」，点下去就一定到工具区吗？"],
    task: { title: "看得见的字，看不见的地址", text: "属性像标签旁边的小便签。链接的 href 写去哪里，图片的 src 写显示哪张图，alt 用一句话介绍这张图。", cards: [["look", "看得见的", "链接上的字、画出来的图"], ["code", "写在属性里的", "href、src、alt，要看代码才知道"]], mio: ["dots", "只改一边，另一边会不会跟着变？"] },
    first: { label: "先做一个小页面：", chip: "做一个「查看记录」的链接，配一张纸飞机图", reply: () => h2({}), mio: [["lead", "送出以后，在右边的小网页里点一下链接。"], ["happy", "字写的是记录，去的也是记录区。两边对得上。"]] },
    again: { label: "一次改一处，或者一起改：", base: "改一改这个小页面", groups: [["text", "链接上的字", ["字写「查看记录」", "字写「查看工具」"]], ["href", "点了去哪里", ["href 写 #notes", "href 写 #tools"]], ["src", "显示哪张图", ["src 写 plane.svg", "src 写 disc.svg"]], ["alt", "图片的介绍", ALT.map(t => "alt 写" + t)]], need: 0, reply: h2,
      mio: [["lead", "先只改一处，看另一处有没有跟着变。"], ({ text = 0, href = 0, src = 0, alt = 0 }) => (text !== href && src !== alt ? ["warn", "字和去处对不上，图和介绍也对不上。"] : text !== href ? ["warn", `字写着「${TEXT[text]}」，点下去却到了${["记录区", "工具区"][href]}。`] : src !== alt ? ["warn", `图是${["纸飞机", "圆片"][src]}，介绍写的却是${["纸飞机", "圆片"][alt]}。听介绍的人会弄错。`] : ["love", "字和去处一样，图和介绍也一样。"])] },
    compare: { toggle: "href 和 alt 一起改", off: { text: 1, href: 0, src: 1, alt: 0 }, on: { text: 1, href: 1, src: 1, alt: 1 }, mio: [["warn", "只改了看得见的。点一下链接，去错地方了。"], ["happy", "看得见的和写在属性里的，都对上了。"]], quiz: { q: "哪个属性决定显示哪张图片？", o: ["src", "href", "alt"], a: 0, why: "src 是图片的地址。alt 是一句介绍，href 是链接要去的地方。" } },
    trial: asks("换个情境：资料页有三个链接，其中一个指错了。点一点找出来，改好它，再给新图片写一句介绍。", [
      { say: page(`<style>body{padding:8px}a{display:block}</style>${links("tips")}${HOP}`, 200, "资料页") + p("三个链接都点一点。哪一个去错了地方？"), mio: ["lead", "点一下，看亮起来的是哪一行。"], opts: ["查看工具", "查看记录", "查看说明"], a: 1, why: "对。「查看记录」点下去，亮的是说明区。", no: ["「查看工具」去的是工具区，没错。", "", "「查看说明」去的是说明区，没错。"] },
      { say: code("html", links("tips")) + p("看第二行。href 里应该改成什么？"), mio: ["ask", "看看记录区那一行，id 叫什么名字。"], key: /#\s*notes\b/i, eg: 'href="#notes"', why: "对。# 加上名字，就去到 id 一样的那一行。", no: "找到「记录区」那一行，看 id 后面写着什么，前面再加一个 #。" },
      { say: linked(`<img src="boat.svg" alt="紫色纸飞机图标" width="64">`) + p("图片换了，alt 还是旧的。给它重写一句介绍："), mio: ["dots", "想一想：看不见图的人，听到哪句话才知道画的是什么？"], key: /船/, eg: "红色纸船图标", why: "好。看不见图的人听到这句，就知道这里是一只纸船。", no: "图上画的是什么东西？把它的名字写进去，再加上颜色更好。" },
    ], ["love", "看得见的、看不见的，你都对了一遍。"]),
    finish: { text: "你让链接上的字和去处一样，图片和介绍也一样。", points: ["href 里的 # 加名字能跳到同名位置。", "src 决定网页显示哪张图。", "图片和它的文字说明可以各自修改。"] },
  },

  H3: {
    prop: { code: [".note {", "  color: #6d28d9;", "  padding: 16px;", "}"] }, tag: "照左边的说法，当场画的", ask: "空隙加在里面，还是外面？", lead: "给文字改色，再摆弄边框和空隙。", mio: ["happy", "字和标签都有了，今天来打扮它。CSS 管的就是样子。"],
    task: { title: "两张便签，四处能拨", text: "CSS 用来改网页的样子。大括号前面写选中谁，里面写改什么：color 是字的颜色，padding 和 margin 是两种空隙，border 是边框。", cards: [["one", "加在里面", "padding：字和边框之间"], ["many", "加在外面", "margin：边框外面，便签之间"]], mio: ["dots", "都是空隙，差在边框的哪一边？"] },
    first: { label: "先做两张便签：", chip: "做两张便签，先不打扮", reply: () => tray({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["dots", "字快贴着边框了，两张便签也挨得很近。"]] },
    again: { label: "一次拨一处，看哪里变：", base: "打扮这两张便签", groups: [["who", "给谁变紫", [".note 变紫", "p 变紫"]], ["pad", "里面空隙", ["padding 改成 16px"]], ["out", "外面空隙", ["margin 改成 16px"]], ["line", "边框", ["border 改成 6px"]]], need: 0, reply: tray,
      mio: [["lead", "先只拨一处，再加第二处。"], s => (s.who === 1 ? ["warn", "p 是所有段落，连下面那句也变紫了。"] : s.pad === 0 && s.out === 0 ? ["happy", "里面外面都松了：便签变大，也离远了。"] : s.pad === 0 ? ["happy", "字离边框远了，便签跟着变大。"] : s.out === 0 ? ["happy", "便签没变大，只是彼此离远了。"] : s.line === 0 ? ["normal", "边框粗了，空隙一点没动。"] : ["love", "只有贴了 note 的变紫，下面那句没动。"])] },
    compare: { toggle: "空隙加在边框里面", off: { out: 0 }, on: { pad: 0 }, mio: [["normal", "margin 加在外面：便签没变大，隔远了。"], ["happy", "padding 加在里面：便签变大，字不贴边了。"]], quiz: { q: "想让字离边框更远，应改哪个？", o: ["padding", "margin", "border"], a: 0, why: "padding 在边框里面，隔开的是字和边框。margin 隔开的是两张便签。" } },
    trial: asks("换个情境：这是一张试飞日的海报。字贴着边框，颜色也涂多了，你来改代码。", [
      { say: poster(0, "p") + p("字贴着边框了，挤得慌。该改哪一处？"), mio: ["lead", "先想一想：空隙要加在边框的里面还是外面？"], opts: ["`border: 4px", "`margin: 8px", "`padding: 0px"], a: 2, why: "对。padding 是 0，字和边框之间就没有空隙。", no: ["那是边框的粗细。改了它，字还是贴着边。", "那是边框外面的空隙，海报会整个挪开，字还是贴着边。", ""] },
      { say: p("把它改成 16px。这一句整个写出来："), mio: ["ask", "名字、冒号、数字，后面别忘了 px。"], key: /padding\s*[:：]\s*16\s*px/i, eg: "padding: 16px", why: "对，字和边框之间空出了 16 个小格。", no: "照着 margin: 8px 的样子写，把名字和数字换掉。" },
      { say: poster(16, "p") + p("松快多了。可我只想让「记得带收纳袋」变红，现在两句都红。前面该选谁？"), mio: ["dots", "看看 HTML 里，那一句贴着什么 class。"], opts: ["`.must { color: #dc2626; }", "`must { color: #dc2626; }", "`h1 { color: #dc2626; }"], a: 0, why: '对。前面有个点，就只选中 class="must" 的那一句。', no: ["", "少了前面的点。没有点，电脑会去找叫 must 的标签，这里没有。", "h1 是标题。那样变红的是「试飞日」。"] },
    ], ["love", "你知道空隙加在哪边，也知道颜色涂给谁。"], { ph: "写一句 CSS……" }),
    finish: { text: "你拨了四处样子，知道每一处管的是哪里。", points: ["选择器决定哪一段会变色。", "padding 控制内容到边框的空隙。", "margin 控制边框外的空隙。"] },
  },

  H4: {
    prop: { web: ["阿岚的名片", "字太浅，看不清", "太宽，放不下"] }, tag: "照左边的说法，当场画的", ask: "名片在手机上，哪里不对劲？", lead: "把名片做得在手机上也清楚好读。", mio: ["ask", "这张名片是我做的。在大屏幕上我没觉得有毛病呀……"],
    task: { title: "看着像修好，和真的修好", text: "虚线框当作一台小手机，宽 240。名片有两处毛病：看不清、放不下。每处都有几种改法，不是每种都管用。", cards: [["bad", "看着像修好", "藏起来、缩小、换个底色"], ["ok", "真的修好", "字好认，也不用左右拖"]], mio: ["dots", "修完一处就读一遍，再左右拖一拖。"] },
    first: { label: "先看原来的名片：", chip: "打开阿岚的名片，放进手机里看看", reply: () => vcard({}), mio: [["lead", "送出以后，在虚线框里左右拖一拖。"], ["warn", "字淡得快没了，还有一截在手机外面。"]] },
    again: { label: "两处毛病，各挑一种改法：", base: "帮阿岚改名片", flip: 1, groups: [["ink", "字看不清", ["把字改成深色", "背景也改成浅灰", "只加空隙"]], ["wide", "手机放不下", ["名片宽度改成 100%", "只藏起右侧内容", "只把字缩小"]]], need: 0, reply: vcard,
      mio: [["lead", "可以先只改一处，看看另一处会不会自己好。"], s => (s.ink === 1 ? ["warn", "背景也变浅，字更找不着了。"] : s.wide === 1 ? ["warn", "是不用拖了，可右边那半句被我切掉了。"] : s.wide === 2 ? ["ask", "字小了，名片还是 420 宽，照样放不下。"] : s.ink === 2 ? ["dots", "空隙多了，字还是那么淡。"] : s.ink === 0 && s.wide === 0 ? ["love", "字清楚，也不用左右拖。两处都好了！"] : s.ink === 0 ? ["happy", "字清楚了！可还得往右拖才看得全。"] : ["dots", "放得下了。字还是淡，眯着眼才看得见。"])] },
    compare: { toggle: "改在有毛病的地方", off: { ink: 1, wide: 1 }, on: { ink: 0, wide: 0 }, mio: [["warn", "两处都动了手，结果字没了，右边也没了。"], ["love", "读得清，放得下。"]], quiz: { q: "哪种改法能让名片跟着手机宽度变化？", o: ["只藏起右侧内容", "只把字缩小", "width: 100%"], a: 2, why: "100% 是「占满外面的框」。框多宽，名片就多宽，字会自己换行。" } },
    trial: asks("换个情境：观星社发了一份集合通知，也有两处毛病。这次你直接读代码，找出是哪一行。", [
      { say: notice("#fde68a", "460px") + p("有一句快看不见了。是哪一行代码弄的？"), mio: ["lead", "先在画面上找到那一句，再看它的 class。"], opts: ["`.box { width: 100%; background: #fff; }", "`.time { color: #fde68a; }", "`.list { width: 460px; }"], a: 1, why: "对。白底上的浅黄字，几乎看不见。集合时间偏偏是最要紧的一句。", no: ["这一行说的是外面的盒子：占满，白底。没毛病。", "", "这一行管的是宽度，不管颜色。"] },
      { say: p("这一页还能左右拖。是哪一行太宽了？"), mio: ["ask", "手机大概三四百宽。哪个数比它还大？"], opts: ["`.box { width: 100%; background: #fff; }", "`.time { color: #fde68a; }", "`.list { width: 460px; }"], a: 2, why: "对。460px 是定死的，手机再窄它也不让。", no: ["100% 是跟着外面变，不会撑出去。", "这一行只有颜色，没有宽度。", ""] },
      { say: p("把那个 460px 换掉，让它跟着手机变。写出来："), mio: ["dots", "刚才名片那一处，你是怎么改的？"], key: /100\s*[%％]/, eg: "width: 100%", why: "对。外面多宽，它就多宽，长句子会自己换行。", no: "别再写定死的 px。用百分比写，占满外面的盒子是多少？" },
      { say: notice("#92400e", "100%") + p("两处都改好了。发出去之前，怎么查最稳？"), mio: ["lead", "想想这两处毛病，你是怎么发现的。"], opts: ["在窄屏上把字读一遍，再左右拖一拖", "在自己的电脑上看一眼", "数一数代码有几行"], a: 0, why: "对。同学大多用手机看，就在窄屏上读、在窄屏上拖。", no: ["", "大屏幕上放得下，手机上不一定。第二处毛病就是这么漏掉的。", "行数跟看不看得清没有关系。"] },
    ], ["love", "先用眼睛找毛病，再去代码里找那一行。就是这样查的。"], { ph: "写一句 CSS……" }),
    finish: { text: "你找出了两处毛病，也分清了真修好和假修好。", points: ["检查名片时，留意字色和宽度。", "宽度设成 100%，名片就跟着外框变。", "藏起来不算修好，内容还得看得见。"] },
  },

  W10: {
    prop: { table: [["周一", "周二", "周三", "周四"], ["语文", "数学", "英语", "语文"], ["数学", "语文", "数学", "英语"], ["体育", "音乐", "美术", "科学"]] }, tag: "真的网页，能点", ask: "课都抄对了，怎么还带错书？", lead: "用表格做一张周一到周五的课程表网页。", mio: ["happy", "把课表给我，我来排成网页。排好了，你替我对一对。"],
    task: { title: "一张课程表，一列列对", text: "先只说一句，再把本子上的课表交给它，说清表头怎么排。每做一版，都拿本子对一对周三第 4 节。", cards: [["short", "只说一句", "没给课表，也没说怎么排"], ["file", "给课表，说排法", "附上本子，说清从周几到周几"]], mio: ["dots", "课没抄错，放错了列，也会带错书。"] },
    first: { label: "先只说一句：", chip: "做一张课程表网页，每天 4 节课", reply: () => w10({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["warn", "你没给我课表，这些课是我编的。"]] },
    again: { label: "把本子附上，再说清几件事：", base: "做一张课程表网页，每天 4 节课", file: ["抄在本子上的课表", NOTE_A], groups: [["who", "给谁用", ["给七年级二班用", "给初一三班用"]], ["order", "表头", ["表头从周一排到周五", "表头要醒目一点"]], ["today", "今天", ["把今天那一列标上颜色"]]], need: 0, reply: w10,
      mio: [["lead", "先附上本子，再挑要求，送出。"], s => (!s.file ? ["ask", "本子还没附上，我只好每天编一样的课。"] : s.order !== 0 ? ["warn", s.order === 1 ? "表头是醒目了，可周三和周四的名字写反了，课没跟着换。" : "周三和周四的名字写反了，课没跟着换。你没说，我也没发现。"] : s.today === 0 ? ["love", "点一下周几，那一列就亮，带什么书一眼看清。"] : ["happy", "五天按顺序排，每天的课都在自己那一列。"])] },
    compare: { toggle: "说清表头怎么排", off: { file: 1, who: 0, today: 0 }, on: { file: 1, who: 0, order: 0, today: 0 }, mio: [["warn", "点一下周三看看。美术课跑到周四去了。"], ["happy", "再点周三，跟本子上一样了。"]], quiz: { q: "课程表做好了，怎么查才放心？", o: ["看看颜色好不好看", "只查周一那一列", "一列列对着看"], a: 2, why: "写反的只有周三和周四。只查周一，是查不出来的。" } },
    trial: asks("换个情境：初一三班也做了一张课程表，又有两天写反了。对着本子找出来，让 AI 改好，再用它查一天。", [
      { say: paper("抄在本子上的课表", NOTE_B) + timetable("初一三班", week(NOTE_B), swap(1, 4), 1) + p("一天一天点，对着本子看。哪两天的名字写反了？"), mio: ["lead", "点一下，下面会写出那天的课。拿去跟本子比。"], opts: ["周一和周三", "周三和周四", "周二和周五"], a: 2, why: "对。表头上的周二，下面排的是周五的课。", no: ["周一和周三的课，都跟本子上一样。再点别的看看。", "周三第 4 节是书法，周四是合唱，都对。再点别的看看。", ""] },
      { say: p("跟 AI 说一句，让它把表头改对："), mio: ["ask", "别只说「错了」。说清要排成什么样。"], key: /周一.*周五|按[^，。]*顺序|周[二五].*周[二五].*(换|调|反|改)/, eg: "表头从周一排到周五", why: "好。这句话能检查：从左到右念一遍就行。", no: "它得知道表头从周几开始，到周几结束。" },
      { say: timetable("初一三班", week(NOTE_B), DAYS, 1) + p("改好了。今天是周四，小禾该带哪几科的书？"), mio: ["lead", "点一下周四，念出来。"], opts: [2, 3, 4].map(i => week(NOTE_B)[i].join("、")), a: 1, why: "对。跟本子上的周四一个字不差。", no: ["这是周三的课。", "", "这是周五的课。"] },
    ], ["love", "一列列对过，小禾就不会带错书了。"]),
    finish: { text: "你做出一张课程表，还找到了写反的两天。", points: ["没给课表，AI 只能编；给了还要对一遍。", "课没抄错，放错了列也是错。", "说清从周一排到周五，对错一眼能查。"] },
  },

  J1: {
    prop: { code: ["1 + 1", '"1" + "1"', "1 === 1", '1 === "1"'] }, tag: "当场算出来的", ask: "1 加 1，什么时候等于 11？", lead: "试试数字和文字怎么存、怎么算。", mio: ["doubt", "我刚算出 1 + 1 是 11。我没坏，是你给我的「1」有点特别。"],
    task: { title: "带引号的 1，不带引号的 1", text: "变量像贴了名字的盒子。盒子里可以装数字，也可以装文字。带引号的是文字，像纸条上的字。换一换，看结果差在哪。", cards: [["one", "数字 1", "不带引号，拿来算"], ["file", "文字「1」", "带引号，像写在纸条上"]], mio: ["dots", "看着都是 1，我可分得清清楚楚。"] },
    first: { label: "先跑这段代码：", chip: '`const a = "1";\nconst b = "1";\nconsole.log(a + b);', reply: () => pair({ a: 1, b: 1 }), mio: [["lead", "console.log 把结果显示出来。先猜，再送出。"], ["normal", "两张纸条，一张写 1，一张写 1，接起来就是 11。"]] },
    again: { label: "换一换，再跑一遍：", base: "换两个盒子再跑", groups: [["a", "第一个盒子 a", ["a 装数字 1", 'a 装文字 "1"']], ["b", "第二个盒子 b", ["b 装数字 1", 'b 装文字 "1"']], ["op", "拿它们做什么", ["用 + 加起来", "用 === 比一比"]]], need: 1, reply: pair,
      mio: [["lead", "三样都选好，先猜结果再送出。"], s => (s.op ? (s.a === s.b ? ["happy", "一模一样，我说 true。"] : ["ask", "看着都是 1，可一个是数、一个是字。我说 false。"]) : s.a !== s.b ? ["warn", "只要有一个是文字，我就不算数了，改成接纸条。"] : s.a ? ["normal", "都是文字，接起来是 11。"] : ["love", "都是数字，这才是真的加法。"])] },
    compare: { toggle: "去掉引号", off: { a: 1, b: 1, op: 0 }, on: { a: 0, b: 0, op: 0 }, mio: [["normal", "带引号：接起来，11。"], ["love", "去掉引号：加起来，2。只差四个小点。"]], quiz: { q: "哪种写法算出数字2？", o: ['"2"', '"1" + "1"', "1 + 1"], a: 2, why: "\"2\" 是写着 2 的纸条，不是数字。\"1\" + \"1\" 接成 11。" } },
    trial: asks("换个情境：两段出了毛病的代码，和一段打乱的代码。找出错在哪，再排好顺序。", [
      { say: code("js", "const cards = 2;\ncards = cards + 3;\nconsole.log(cards);", "TypeError", "报错了，没跑完") + p("想让 cards 从 2 变成 5，却报错了。改哪一行？"), mio: ["lead", "let 的盒子可以换东西。const 的呢？"], opts: ["`const cards = 2;", "`cards = cards + 3;", "`console.log(cards);"], a: 0, why: "对。const 定下的名字不能再放新东西。改成 let cards = 2; 就能加了。", no: ["", "加法没写错。它出错，是因为这个盒子不让换东西。", "还没走到这一行，就已经出错了。"] },
      { say: lock(1) + code("js", 'const typed = "1";\nconst expected = 1;\nconsole.log(typed === expected);', "false") + p("输入 1，点「开门」。密码明明对，门却不开。typed 是你输入的，比的那句该怎么改？"), mio: ["ask", "从输入框里拿到的东西，都是文字。"], opts: ["`typed + 1", '`typed === "1"', "`typed = 1"], a: 1, why: "对。文字跟文字比，种类一样，值也一样，就相等了。", no: ["这是把它们接成 11，没有在比。", "", "一个 = 是往盒子里放东西，三个 = 才是比一比。"] },
      { say: lock('"1"') + p("改好了，再开一次门试试。") + lettered(["cards = cards + 3;", "console.log(cards);", "let cards = 2;"]) + p("最后排顺序：先放入2张卡片，再加3张，最后显示5。按先后写出三个字母。"), mio: ["dots", "先得有盒子，才能往里加。"], key: /^\W*c\W*a\W*b\W*$/i, eg: "C A B", why: "对，显示 5。先有盒子，再加，最后才显示。", no: "再想想：盒子还没做好就往里加，会出错；还没加就显示，看到的是 2。" },
    ], ["love", "数字和文字，你一眼就能分开了。"], { ph: "按先后写字母，比如 A B C" }),
    finish: { text: "你弄清了 1 加 1 为什么会变成 11。", points: ["数字相加和拼接文字会得到不同结果。", "=== 也会检查两边的类型。", "给已有名字赋值，就能改它存的数。"] },
  },

  J2: {
    prop: { code: ["if (cards >= 6) {", '  stage = "展示档";', "}"] }, tag: "当场算出来的", ask: "刚好 6 张，算不算够？", lead: "用门槛旁的两个数字试一试。", mio: ["doubt", "规矩说至少 6 张能展示。阿哲带了 6 张，被我拦下了……"],
    task: { title: "同一个门槛，三种写法", text: "if 像活动门口的检查：条件成立，就做花括号里的事。规矩是至少 6 张进入展示档，其余是练习档。三种写法里，只有一种对。", cards: [["one", "比 6 大", "> 6，不包含 6"], ["many", "6 或更多", ">= 6，也包含 6"]], mio: ["dots", "就差一个等号。用哪个数去试，才看得出来？"] },
    first: { label: "先跑我写的这段：", chip: "`const cards = 6;\nif (cards > 6) {\n  stage = \"展示档\";\n}", reply: () => stage({ n: 1, cut: 1 }), mio: [["lead", "阿哲有 6 张。猜猜他进哪一档，再送出。"], ["warn", "6 不比 6 大，所以我把他拦在外面了。规矩可不是这样。"]] },
    again: { label: "换个数，换个写法：", base: "再检查一次", groups: [["n", "带了几张", ["5 张", "6 张", "7 张"]], ["cut", "条件怎么写", ["cards >= 6", "cards > 6", "cards === 6"]]], need: 1, reply: stage,
      mio: [["lead", "先猜进哪一档。再想：哪个数最容易查出毛病？"], s => (s.n === 0 ? ["dots", "5 张不够，三种写法都拦得住。光试 5，看不出谁对谁错。"] : s.n === 1 ? [["love", "刚好 6 张，进去了。跟规矩一样。"], ["warn", "6 不比 6 大，又被拦在外面了。"], ["ask", "6 张进去了。先别急，换 7 张再试一次。"]][s.cut] : [["happy", "7 张进得去。再看黄格子，6 也在里面。"], ["ask", "7 张进得去，看着没毛病。可是 6 呢？看黄格子。"], ["warn", "=== 只认 6。7 张更多，反倒进不去。"]][s.cut])] },
    compare: { toggle: "把刚好 6 张也算上", off: { n: 1, cut: 1 }, on: { n: 1, cut: 0 }, mio: [["warn", "黄格子从 7 开始，6 被漏掉了。"], ["love", "多了一个等号，6 就进来了。"]], quiz: { q: "至少6张就能展示，应把条件改成什么？", o: ["cards === 6", "cards >= 6", "cards > 7"], a: 1, why: "「至少 6」就是 6 或更多。>= 读作大于或等于，6 也算。" } },
    trial: asks("换个情境：图书角的借书机，规矩是每人最多借 3 本。它好像多借出去了，你来查。", [
      { say: loan("<=") + p("一直点「借一本」。点到它不让借为止，手里有几本？"), mio: ["lead", "点到它说「不能再借了」。"], opts: ["3 本", "4 本", "5 本"], a: 1, why: "对，借到了 4 本。规矩是最多 3 本，多借了一本。", no: ["再点一下看看，它还让借吗？", "", "看它最后写的那个数字。"] },
      { say: code("js", "let books = 0;\nfunction borrow() {\n  if (books <= 3) {\n    books = books + 1;\n  }\n}") + p("每点一次，就做一遍 borrow。哪一行写错了？"), mio: ["ask", "手里已经有 3 本的时候，这几行会怎么走？"], opts: ["`let books = 0;", "`books = books + 1;", "`if (books <= 3) {"], a: 2, why: "对。手里有 3 本时，3 <= 3 也成立，又借了一本。", no: ["从 0 本开始数，没错。", "借一次多一本，没错。", ""] },
      { say: p("括号里的条件，应该怎么写？"), mio: ["dots", "有 2 本，还能借。有 3 本，就不能了。"], key: /[<＜]\s*3(?!\d)|(<=|≤)\s*2(?!\d)|3\s*[>＞]\s*books/i, eg: "books < 3", why: "对。有 2 本还能借，借完是 3 本；有 3 本时条件不成立，就停住了。", no: "把 3 代进去看：手里有 3 本时，这个条件要不成立才行。" },
      { say: loan("<") + p("改好了。怎么点，才查得出 3 本这个边界对不对？"), mio: ["lead", "自己点一遍，再选。"], opts: ["点 1 次，能借就行", "点到 3 本，再多点 1 次", "点 2 次，看是不是 2 本"], a: 1, why: "对。没改之前，前三次也都正常，毛病就藏在第四次。", no: ["没改之前，第 1 次也能借。这样查不出来。", "", "没改之前，点 2 次也是 2 本。这样查不出来。"] },
    ], ["love", "专挑门槛上的那个数去试，毛病就藏不住。"], { ph: "写一个条件……" }),
    finish: { text: "你用门槛上的数，查出了少一个等号的毛病。", points: ["程序会执行符合条件的那一支。", "刚好达到门槛也要算进去。", "查边界，就试刚好那个数和它旁边的数。"] },
  },

  J3: {
    prop: { bars: [["编号 0：3 张", .6], ["编号 1：5 张", 1], ["编号 2：2 张", .4]] }, tag: "当场算出来的", ask: "三组卡片，怎么少算了一组？", lead: "数清完成了几项，再核对百分比。", mio: ["doubt", "三组做了 3、5、2 张。我一格一格加，怎么只有 7？"],
    task: { title: "一格一格地加", text: "数组像一排编号的储物格，编号从 0 开始。循环就是重复做事，像逐格收齐卡片。改一改从哪格开始、什么时候清零，看总数变成几。", cards: [["one", "从哪格开始", "从 0 还是从 1"], ["many", "什么时候放 0", "只放一次，还是每轮都放"]], mio: ["dots", "第一格的编号是几？可别想当然。"] },
    first: { label: "先跑我写的这段：", chip: "从编号 1 开始，把 [3, 5, 2] 一格一格加起来", reply: () => gather({ list: 0, from: 1, zero: 0 }), mio: [["lead", "你先心算一下总数，再送出。"], ["warn", "少了 3 张。看表格，我一上来就跳过了第一格。"]] },
    again: { label: "改一改，再加一遍：", base: "再把每一格加起来", flip: 1, groups: [["list", "每组做了几张", ["[3, 5, 2]", "[4, 1, 6, 3]"]], ["from", "从哪一格开始", ["从编号 0 开始", "从编号 1 开始"]], ["zero", "什么时候把 total 放 0", ["开始之前放一次 0", "每一轮都先放 0"]]], need: 1, reply: gather,
      mio: [["lead", "三样都选好，猜一猜 total 是几。"], s => (s.zero && s.from ? ["warn", "漏了第一格，每轮又倒空。只剩最后一格。"] : s.zero ? ["warn", "每轮都先倒空，前面的白加了，只剩最后一格。"] : s.from ? ["ask", `第一格的 ${LIST[s.list][0]} 张没人收。编号是从 0 开始的。`] : ["love", "每一格都收到了，一张不少。"])] },
    compare: { toggle: "从编号 0 开始", off: { list: 0, from: 1, zero: 0 }, on: { list: 0, from: 0, zero: 0 }, mio: [["warn", "从 1 开始，走了两轮，少了第一格。"], ["love", "从 0 开始，三轮，三格都收到了。"]], quiz: { q: "每轮先把 total 设为0，再累加，会怎样？", o: ["最后只留下最后一组的 2", "仍输出 10", "总数变成数组长度 3"], a: 0, why: "每轮都倒空，前面加的都没了，只剩最后放进去的 2。" } },
    trial: asks("换个情境：试飞准备有四项，做完一项勾一项。进度条总是不对劲，你来查。", [
      { say: todo(0) + p("先勾一项，再勾第二项。进度写着多少？"), mio: ["lead", "勾一项看一眼，再勾一项看一眼。"], opts: ["25%，然后 50%", "一直是 0%", "一直是 100%"], a: 2, why: "对。才勾一项，就说全做完了。", no: ["该是这样才对。可是你看看它真的写了多少？", "勾上以后再看一眼那行字。", ""] },
      { say: code("js", "const finished = [true, false, true, false];\nconst completed = 2;\nconst percent = completed / completed * 100;\nconsole.log(completed, percent);", "2 100") + p("true 是做完了。四项做完两项，却算出 100。第三行该怎么改？"), mio: ["ask", "做完的，占全部的多少？「全部」是几项？"], opts: ["`completed / (finished.length - 1) * 100", "`completed / finished.length * 100", "`finished.length / completed * 100"], a: 1, why: "对。2 ÷ 4 × 100 = 50。下面要除以全部的项数。", no: ["这样除以的是 3，得 66.6……。全部有 4 项。", "", "上下颠倒了：4 ÷ 2 × 100 = 200。做完的不会比全部还多。"] },
      { say: todo(1) + p("改好了。先算再勾：四项做完三项，进度该写多少？"), mio: ["dots", "先写下你算的，再去勾三项，看对不对得上。"], key: /^\D*75\D*$/, eg: "75%", why: "对，3 ÷ 4 × 100 = 75。勾三项，它也写 75%。", no: "做完的项数，除以全部的项数，再乘 100。做完 3 项，全部 4 项。" },
    ], ["love", "少数的那一格、除错的那个数，都是你找出来的。"], { ph: "写一个百分数……" }),
    finish: { text: "你看着循环一格一格地走，找回了少掉的那一格。", points: ["从编号0开始，才不会漏第一格。", "累加要保留前几轮的总数。", "比例的分母要用全部项目数。"] },
  },

  J4: {
    prop: { code: ["function addCards(a, b) {", "  return a + b;", "}", "addCards(4, 3);"] }, tag: "当场算出来的", ask: "算出了 7，怎么还显示 4？", lead: "函数交回来的数，得有名字接住。", mio: ["ask", "我把 4 和 3 送进机器，它算出 7 了。可打印出来还是 4！"],
    task: { title: "交回来的数，放在哪", text: "函数像一台小机器：送进去数字，处理后用 return 交回结果。交回来以后放在哪，结果大不一样。", cards: [["bad", "没人接", "算完就丢了"], ["tool", "有名字接", "放进盒子，后面还能用"]], mio: ["dots", "机器一直没变，变的是谁来接。"] },
    first: { label: "先跑这段代码：", chip: "`addCards(saved, 3);\nconsole.log(saved);", reply: () => machine({ add: 0, keep: 2 }), mio: [["lead", "saved 里是 4。猜猜会显示几，再送出。"], ["warn", "7 交回来了，没人接，就丢了。saved 一直是 4。"]] },
    again: { label: "换个数，换个接法：", base: "再开一次机器", groups: [["add", "再送进去几张", ["再加 3 张", "再加 10 张"]], ["keep", "交回来的数放哪", ["放进新盒子 updated", "放回 saved", "不接，只叫一声"]]], need: 1, reply: machine,
      mio: [["lead", "猜一猜 saved 会不会变，再送出。"], s => [["love", `4 还在，${s.add ? 14 : 7} 放进了新盒子。两个数都留着。`], ["normal", `saved 换成 ${s.add ? 14 : 7} 了。以后还要用 4，就别这么放。`], ["warn", `算出 ${s.add ? 14 : 7} 了，可没人接。白忙一场。`]][s.keep]] },
    compare: { toggle: "用 updated 接住", off: { add: 0, keep: 2 }, on: { add: 0, keep: 0 }, mio: [["warn", "只显示 4。算好的 7 丢了。"], ["love", "4 和 7 都在。"]], quiz: { q: "updated 的 7 从哪里来？", o: ["声明函数时就已把 saved 改成 7", "console.log 把两个参数相加", "return next 交回结果，再赋给 updated"], a: 2, why: "return 把 7 交出来，= 把它放进 updated。saved 没人动过。" } },
    trial: asks("换个情境：对象像一张信息卡，用名字找到内容。先读一张给 AI 的请求卡，补一项，再排好一个函数。", [
      { say: code("js", 'const request = {\n  model: "paper-chat-demo",\n  message: "帮我整理纸船测试的步骤"\n};\nconsole.log(request.model);', "paper-chat-demo") + p("想显示请求里的文字，应读哪一项？"), mio: ["lead", "点后面的名字，要跟卡片上写的一样。"], opts: ["`request.model", "`request.length", "`request.message"], a: 2, why: "对。message 那一项装的就是那句话。", no: ["这一项是模型的名字，刚才显示的就是它。", "卡片上没有叫 length 的这一项。", ""] },
      { say: code("js", 'const request = {\n  model: "paper-chat-demo",\n  message: "帮我整理纸船测试的步骤",\n  ＿＿＿＿\n};\nconsole.log(request.minutes);') + p("卡片上再加一项 minutes，值是数字 5。空着的那行怎么写？"), mio: ["ask", "照上面两行的样子：名字，冒号，值。"], key: /^\W*minutes\W*[:：]\s*5\s*[,，]?\s*$/i, eg: "minutes: 5", why: "对。用 request.minutes 就能读到 5。", no: "先写名字 minutes，再写冒号，最后写 5。5 是数字，不用加引号。" },
      { say: lettered(["}", "  return current + extra;", "function addCards(current, extra) {", 'console.log("卡片整理好了");', "console.log(addCards(4, 3));"]) + p("用函数把4张和3张卡片相加，只显示一次结果7。有一行用不上。按先后写出另外四个字母："), mio: ["dots", "先把机器造好，再开它。"], key: /^\W*c\W*b\W*a\W*e\W*$/i, eg: "C B A E", why: "对。先写开头，再写做什么，用 } 关上，最后才叫它。D 用不上。", no: "先写 function 那行，接着是 return，再用 } 关上，然后才叫它。D 会多显示一句，用不上。" },
    ], ["love", "机器会用了，信息卡也会读了。"], { ph: "写在这里……" }),
    finish: { text: "你接住了函数交回来的数，也会按名字读卡片。", points: ["return 交回的数还可以赋给新名字。", "交回来没人接，就丢了。", "用点和名字能取到指定内容。"] },
  },

  J5: {
    prop: { web: ["记录一次", "点一下：已记录 0", "再点一下：还是 0"] }, tag: "真的网页，能点", ask: "点了三下，怎么还是 0？", lead: "连按几次按钮，找出计数为什么不对。", mio: ["ask", "计数器是我写的。你点点看……咦，怎么不动？"],
    task: { title: "修一处，还是修两处", text: "目标：每点一次按钮，数字加 1，页面也显示新数字。这个计数器有两处毛病，只修一处还是不对。每改一次，都连点三下。", cards: [["one", "数了没有", "第二下、第三下还记不记"], ["look", "写上去没有", "数变了，页面有没有跟着变"]], mio: ["dots", "点一下查不完。至少连点三下。"] },
    first: { label: "先看我写的：", chip: "做一个计数器，每点一下加 1", reply: () => counter({}), mio: [["lead", "送出以后，在右边的小网页里连点三下。"], ["warn", "怎么点都是 0。它没数，还是数了没写上去？"]] },
    again: { label: "挑一种改法，再连点三下：", base: "修好这个计数器", flip: 1, groups: [["click", "点第二下没反应", ["删掉 { once: true }", "初始值改成1", "每次改为加2"]], ["show", "数字不变", ["显示 String(count)", "只改页面初始数字"]]], need: 0, reply: counter,
      mio: [["lead", "先只修一处，看看还差什么。"], s => (s.show === 1 ? ["ask", "开头变成 1，一点又变回 0。没修到地方。"] : s.show !== 0 ? (s.click === 0 ? ["dots", "每一下都数了，可我每次写上去的都是 0。"] : ["dots", "页面还是 0。先让它把数到的写上去。"]) : s.click === 0 ? ["love", "1、2、3，一下不差！两处都得修。"] : s.click === undefined ? ["warn", "第一下变成 1，后面就不动了。它只听一次。"] : ["warn", "一上来就是 2，后面还是不动。换了数，没修到地方。"])] },
    compare: { toggle: "两处都修好", off: { click: 0 }, on: { click: 0, show: 0 }, mio: [["warn", "只修了一处。它在心里数，页面还写着 0。"], ["love", "每一下都数，数完就写上去。"]], quiz: { q: "哪组改动能让每次点击后都显示新数字？", o: ["只删 once: true", "删 once: true，显示 String(count)", "只显示 String(count)"], a: 1, why: "once: true 是只听一次；写上去的得是 count，不能是固定的 0。" } },
    trial: asks("换个情境：跳绳计数器能加也能清零，可清零以后不对劲。先点出毛病，再补一行。", [
      { say: rope(0) + p("点三下「跳一个」，点「清零」，再点一下「跳一个」。显示几？"), mio: ["lead", "照着顺序点，别多点。"], opts: ["1", "0", "4"], a: 2, why: "对，跳出来一个 4。清零以后该从 1 开始才对。", no: ["该是 1 才对。可是你看看它真的写了多少？", "清零那一下是 0。后面还要再点一下「跳一个」。", ""] },
      { say: code("js", 'reset.onclick = () => {\n  display.textContent = "0";\n  ＿＿＿＿\n};') + p("记着次数的盒子叫 count。空着的那行补什么？"), mio: ["ask", "页面上写了 0，盒子里现在是几？"], key: /^\W*count\s*=\s*0(?!\d)/i, eg: "count = 0;", why: "对。页面和盒子一起回到 0。", no: "页面上的 0 已经写了，盒子里还是 3。让 count 也变回 0，前面不用写 let。" },
      { say: rope(1) + p("补好了。怎么点，才能证明真的修好了？"), mio: ["lead", "想想没修好的时候，是哪一下露出毛病的。"], opts: ["点几下，清零，再点一下，看是不是 1", "点几下，清零，看是不是 0", "点一下，看是不是 1"], a: 0, why: "对。毛病在清零之后的那一下才露出来，就要点到那一下。", no: ["", "没修的时候，清零也显示 0。这样查不出来。", "没修的时候，第一下也是 1。这样查不出来。"] },
    ], ["love", "页面上的字，和盒子里的数，你都查到了。"], { ph: "写一行代码……" }),
    finish: { text: "你连点几下，找出了计数器的两处毛病。", points: ["去掉 once，按钮就能接收多次点击。", "更新数字后，还要把它显示出来。", "修好一处就再点一遍，也许还有第二处。"] },
  },

  W04: {
    prop: { web: ["离期末考试还有", "44 天", "日历上数：14 天"] }, tag: "真的网页，能点", ask: "倒计时说 44 天，你信吗？", lead: "做一块写着“离期末还有几天”的倒计时牌。", mio: ["happy", "告诉我今天几号、哪天考试，我来算还有几天。"],
    task: { title: "同一块牌子，拿日历对", text: "先只说一句，再给出日期，说清天数怎么核对。每做一版，都在日历上一格一格数，看牌子写得对不对。", cards: [["short", "只说一句", "今天几号、哪天考试都没说"], ["clear", "给日期和查法", "两个日子，加上「跟日历一样」"]], mio: ["dots", "数字写得再大，也不一定对。"] },
    first: { label: "先只说一句：", chip: "做一块期末倒计时牌", reply: () => w04({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["warn", "日子是我猜的。天数呢？你看日历，差了好多。"]] },
    again: { label: "再说清几件事：", base: "做一块期末倒计时牌", flip: 1, groups: [["who", "放在哪", ["放在七年级二班", "放在观星社"]], ["today", "今天几号", ["今天是6月10日", "今天是6月15日"]], ["day", "考试几号", ["6月24日考试", "6月28日考试"]], ["rule", "天数", ["天数要和日历上数的一样", "天数要写得特别大"]], ["cheer", "打气的话", ["每天复习一点点", "一起加油"]]], need: 0, reply: w04,
      mio: [["lead", "说清两个日子，再想一句能核对天数的话。"], s => { const { from, to, calc } = plan(s), n = gap(from, to); return s.rule !== 0 ? ["warn", `${s.rule === 1 ? "字是大了，可" : ""}日历上是 ${n} 天，我写了 ${gap(from, calc)} 天。我把 6 月算成 7 月了。`] : s.today === undefined || s.day === undefined ? ["ask", "天数算对了，可有个日子是我猜的。告诉我吧。"] : ["love", `${n} 天，跟日历一样。点「过一天」，它会少一天。`]; }] },
    compare: { toggle: "要求跟日历一样", off: { who: 0, today: 0, day: 0, cheer: 0 }, on: { who: 0, today: 0, day: 0, cheer: 0, rule: 0 }, mio: [["warn", "日子都写对了，偏偏天数错了。点「过一天」看看。"], ["happy", "14 天。一直点到考试那天，正好是 0。"]], quiz: { q: "牌子上的天数，怎么查最靠得住？", o: ["看数字够不够大", "在日历上自己数一遍", "再问 AI 一次对不对"], a: 1, why: "牌子上的日期写对了，天数还是错的。自己数一遍，错在哪马上看得出。" } },
    trial: asks("换个情境：运动会的倒计时牌要跨过月底。5 月有 31 天，你来数一数，再找出算错的那一行。", [
      { say: board("初一三班", "运动会", [5, 28], [6, 3], [6, 2]) + cells([[28, 29, 30, 31, 1, 2, 3]], v => (v === 28 ? "#c4b5fd" : "#fde047"), String) + p("今天是紫格，运动会是最后一格。自己数：还有几天？"), mio: ["lead", "从 29 号那格开始数，一格一天。"], key: /^\D*6\D*$|^六/, eg: "6 天", why: "对，6 天。牌子写的是 5 天，少了一天。", no: "今天不算。从 29 开始数：29、30、31，再加上 1、2、3。" },
      { say: code("js", "const mayDays = 30;\nconst left = mayDays - 28 + 3;\nconsole.log(left);", "5") + p("这是它算天数的办法。哪一行写错了？"), mio: ["ask", "一行一行读。哪个数跟日历对不上？"], opts: ["`const left = mayDays - 28 + 3;", "`const mayDays = 30;", "`console.log(left);"], a: 1, why: "对。5 月有 31 天，它当成了 30 天，就少算一天。", no: ["办法没错：5 月剩下的天数，再加上 6 月的 3 天。", "", "这一行只是把结果显示出来。"] },
      { say: board("初一三班", "运动会", [5, 28], [6, 3], [6, 3], "一起加油") + p("改好了。再挑一组日子试试它，哪一组最容易查出这种毛病？"), mio: ["dots", "想想它是在哪里算错的。"], opts: ["6月1日到6月3日", "5月2日到5月5日", "5月30日到6月1日"], a: 2, why: "对。跨过月底，才用得到「5 月有几天」。没跨月，错了也看不出来。", no: ["两天都在 6 月，没跨过月底，查不到那一行。", "两天都在 5 月，直接相减就行，查不到那一行。", ""] },
    ], ["love", "你比牌子数得还准。跨过月底的日子，最要多数一遍。"], { ph: "写一个天数……" }),
    finish: { text: "你做出一块倒计时牌，还拿日历查出了算错的天数。", points: ["不说今天几号，AI 只能猜。", "日期写对了，天数也可能算错，自己数一遍。", "跨过月底的日子，最容易查出毛病。"] },
  },

  W05: {
    prop: { table: [["单词", "背面"], ["apple", "苹果"], ["moon", "月亮"], ["river", "云朵？"], ["cloud", "云朵"]] }, tag: "真的网页，能点", ask: "river 的意思，真是云朵吗？", lead: "做一套能翻面的单词卡，早读时用来背单词。", mio: ["happy", "正面单词，背面意思，点一下翻过来。单词表给我就行。"],
    task: { title: "一套闪卡，一张张翻", text: "先只说一句，再把单词表交给它。做好以后每一张都翻过来，跟单词表对一遍。", cards: [["short", "只说一句", "背哪些单词，没说"], ["file", "给单词表", "还要求每张都跟它一样"]], mio: ["dots", "前两张对了，后面的就一定对吗？"] },
    first: { label: "先只说一句：", chip: "做一套单词闪卡", reply: () => w05({}), mio: [["lead", "送出以后，点一点右边的卡片。"], ["ask", "能翻。可这三个词是我挑的，是你要背的吗？"]] },
    again: { label: "再说清几件事：", base: "做一套单词闪卡", groups: [["who", "给谁用", ["给自己背", "给同桌背"]], ["words", "单词表", WORDS], ["rule", "卡片要求", ["每张卡都和单词表一样", "卡片要圆圆的、可爱一点"]], ["color", "卡片颜色", ["蓝色", "绿色", "紫色"]], ["count", "页码", ["在卡片下面显示第几张、一共几张"]]], need: 0, reply: w05,
      mio: [["lead", "先给单词表。做好了，记得每张都翻。"], s => { const a = deck(WORDS[s.words] ?? ""); return s.words === undefined ? ["ask", "单词表还没给，我只好自己挑几个词。"] : s.rule !== 0 ? ["warn", `${s.rule === 1 ? "圆是圆了，可 " : ""}${a[2][0]} 的背面，我抄成了下一张的「${a[3][1]}」。照着背就错了。`] : s.count === undefined ? ["happy", "每张都对了。再加个页码，就知道背到第几张。"] : ["love", `${a.length} 张全对，背到第几张也看得见。`]; }] },
    compare: { toggle: "要求跟单词表一样", off: { who: 1, words: 0, color: 0, count: 0 }, on: { who: 1, words: 0, rule: 0, color: 0, count: 0 }, mio: [["warn", "翻到第三张。river 怎么成了云朵？"], ["happy", "再翻第三张，river 是河流了。"]], quiz: { q: "怎么查出写错的那一张？", o: ["对着单词表核对", "翻开第一张看看", "看卡片能不能翻面"], a: 0, why: "错的卡一样能翻，第一张也没错。只有每张都对一遍，才找得到。" } },
    trial: asks("换个情境：同桌做了一套颜色单词的闪卡，有一张背面抄错了。你来翻，找到它，改好它，再加上页码。", [
      { say: paper("单词表", COLORS) + flash(slip(deck(COLORS)), { ink: "#0f766e" }) + p("每张都点开，对着单词表看。哪一张错了？"), mio: ["lead", "点卡片翻面，点「下一张」换一张。四张都要看。"], opts: ["`black", "`blue", "`green"], a: 2, why: "对。green 是绿色，背面却写着黑色。", no: ["black 的背面是黑色，没错。还有一张也写着黑色。", "blue 的背面是蓝色，没错。接着往下翻。", ""] },
      { say: code("js", 'const cards = [\n  ["red", "红色"],\n  ["blue", "蓝色"],\n  ["green", "黑色"],\n  ["black", "黑色"]\n];') + p("把写错的那一行改对，写出来："), mio: ["ask", "只改一处，别的照抄。"], key: /green\W+绿色?/i, eg: '["green", "绿色"]', why: "对。只动这一行，别的卡不会被改坏。", no: "写 green 那一行：前面是单词，后面是单词表里它的意思。" },
      { say: p("还想知道背到第几张了。哪句话，AI 一听就会做？"), mio: ["dots", "放在哪、写什么，都说了吗？"], opts: ["加个数字", "在卡片下面显示第几张、一共几张", "让我知道背到哪儿了"], a: 1, why: "对。放在哪、写什么都说了，做出来也好检查。", no: ["什么数字？放在哪？它只好猜。", "", "意思懂了，可用什么办法告诉你，它还得猜。"] },
      { say: flash(deck(COLORS), { ink: "#0f766e", count: 1 }) + p("页码加上了。翻到 black 那张，下面该写什么？"), mio: ["lead", "先想，再翻过去看。"], opts: ["4 / 4", "3 / 4", "4 / 3"], a: 0, why: "对。black 是第 4 张，一共 4 张。再看一眼背面，也都对了。", no: ["", "第 3 张是 green。black 是最后一张。", "前面写第几张，后面写一共几张。总共有 4 张。"] },
    ], ["love", "四张都翻过、对过，可以放心背了。"]),
    finish: { text: "你做出一套闪卡，一张张翻，找到了抄错的那张。", points: ["给出单词表，AI 才知道背什么。", "能翻面不等于没写错，每张都要对。", "改错只改那一行，改完再翻一遍。"] },
  },

  W06: {
    prop: { bars: [["植物园 2 票", .66], ["科技馆 3 票？", 1], ["湖边公园 1 票？", .33]] }, tag: "真的网页，能点", ask: "投给科技馆，票去哪儿了？", lead: "做一个三选一的春游投票页，大家点按钮投票。", mio: ["happy", "春游去哪儿，大家点一点就知道。做好了，你先替大家试投几票。"],
    task: { title: "投几票，看票去了哪", text: "先只说一句，再给出三个地方，说清票怎么加。每做一版，三个按钮都点一点，看票有没有加错人家。", cards: [["short", "只说一句", "地方和加票的规矩都没说"], ["clear", "说清加票", "点哪个，哪个加票"]], mio: ["dots", "只试第一个按钮，可看不出毛病。"] },
    first: { label: "先只说一句：", chip: "做一个春游投票页", reply: () => w06({}), mio: [["lead", "送出以后，三个按钮都点一点。"], ["warn", "地方没填，票也怪怪的。点第二个，第三个涨了！"]] },
    again: { label: "再说清几件事：", base: "做一个春游投票页", flip: 1, groups: [["who", "给谁投", ["给七年级二班投", "给纸翼社投"]], ["places", "三个地方", PLACES], ["rule", "按钮", ["点哪个，哪个加票", "按钮要花哨一点"]], ["reset", "清零", ["加一个「重新投票」按钮"]]], need: 0, reply: w06,
      mio: [["lead", "一样一样加。做好了，每个按钮都点几下。"], s => { const [, b, c] = names3(s); return s.rule !== 0 ? ["warn", `${s.rule === 1 ? "按钮花哨了，可" : ""}投给${b}的票，我加到${c}去了。这两个正好弄反。`] : s.places === undefined ? ["ask", "票加对了。可是去哪几个地方，你还没告诉我。"] : s.reset === undefined ? ["happy", "投给谁，谁就加票。试投的票怎么清掉？再加一样吧。"] : ["love", "票不会加错了。试投完，点「重新投票」就清零。"]; }] },
    compare: { toggle: "说清点哪个加哪个", off: { who: 0, places: 0, reset: 0 }, on: { who: 0, places: 0, rule: 0, reset: 0 }, mio: [["warn", "植物园没毛病，后面两个弄反了。总票数还对得上呢。"], ["happy", "三个都点一遍，各加各的。"]], quiz: { q: "第一个按钮没毛病，就算查完了吗？", o: ["够了，别的按钮也一样", "总票数对就行", "每个都点，再对一对票数"], a: 2, why: "弄反的是后两个，总数还是对的。每个都点过，才看得出来。" } },
    trial: asks("换个情境：纸翼社要选一架代表机。票数没错，长条却不对劲。你来投几票，找出毛病，再请 AI 加一样东西。", [
      { say: poll("选哪架当代表", WINGS, { who: "纸翼社", bar: [0, 0, 2] }) + p("给宽翼号投三票，别的各投一票。哪一架的长条跟票数对不上？"), mio: ["lead", "右边的数字没错。看长条的长短。"], opts: ["宽翼号", "细翼号", "弧翼号"], a: 1, why: "对。细翼号才 1 票，长条却跟宽翼号一样长。", no: ["宽翼号票最多，长条最长，没错。", "", "弧翼号 1 票，长条短短的，没错。"] },
      { say: code("js", "bar0.style.width = votes[0] / top * 100 + \"%\";\nbar1.style.width = votes[0] / top * 100 + \"%\";\nbar2.style.width = votes[2] / top * 100 + \"%\";") + p("votes 里装着三架的票数。第二行的 votes[0] 该换成什么？"), mio: ["ask", "编号从 0 开始数。第二架是几号？"], key: /^\D*1\D*$|votes\s*\[\s*1\s*\]/i, eg: "votes[1]", why: "对。第二条就该照第二架的票数画。", no: "第一架是 votes[0]，第三架是 votes[2]。中间那架呢？" },
      { say: p("试投的票要清掉。写一句话，请 AI 加一个「重新投票」按钮，说清点了以后会怎样。"), mio: ["dots", "只说加按钮还不够。点了以后，哪些东西要变回多少？"], key: /(清零|归零|清空|清掉|回到\s*0|变[成回为]\s*0|都?是\s*0)/, eg: "加一个「重新投票」按钮，点了以后票数和长条都回到 0", why: "好。说清了点完是什么样，做出来就能检查。", no: "按钮有了，点了以后呢？票数和长条要变成多少？" },
      { say: poll("选哪架当代表", WINGS, { who: "纸翼社", reset: 1 }) + p("加好了。先投几票，再点「重新投票」。要看哪几样，才算查完？"), mio: ["lead", "点完以后，从上到下看一遍。"], opts: ["票数、长条和总票数", "只看总票数", "只看第一架的票数"], a: 0, why: "对。三样都回到 0，才是真的清零。", no: ["", "总票数是 0，长条也可能还留着。都看一眼。", "另外两架呢？没清掉的话，下次就多算了。"] },
    ], ["love", "票没加错，长条也对，清零也查过。可以请大家来投了。"]),
    finish: { text: "你做出一个投票页，还靠试投找到了加错的票。", points: ["说清点哪个、哪个加票，才好检查。", "第一个对了，不代表个个都对，每个都要点。", "总数没错，里面也可能弄反了。"] },
  },
};
