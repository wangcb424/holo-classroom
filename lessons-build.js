// 做网页的课：个人主页、活动页、月球展、猜数字、数据小报、问答助手、毕业作品、招新小站。L1 网页名片在 lessons.js
import { p, dim, has, esc, page, paper, table, log, code, asks, write } from "./kit.js";

const ending = (t, show) => ({ ...t, hear(st, x) { const o = t.hear(st, x); return o.done ? { ...o, html: o.html + show(x) } : o; } }); // 最后一题答完，把他写的那句放进网页

// ---------- L2 个人主页、L3 只改一处 ----------
const PARTS = [["关于云团", "我是云团，住在故事里的折纸岛。"], ["爱好", "画纸上地图，把想象的小路连起来。"], ["小作品", "今天的小作品：一张通往纸月亮的地图。"]], BLUE = "#2563eb", TEAL = "#0f766e";
// 手机那么宽的主页。导航第几个就点亮第几块，所以导航换了顺序就会点错地方。btn：[放哪里（0 导航下面，1 右上角，2 最下面）, 按钮上的字, 点了做什么]
const home = ({ name = "云团的纸上星球", who, c = BLUE, size = 32, tight, parts = PARTS, nav = parts.map(x => x[0]), btn = [] }) => { const b = btn[1] ? `<p style="text-align:${btn[0] === 1 ? "right" : "left"}"><button id="t">${esc(btn[1])}</button></p>` : ""; return page(`<style>body{background:#dbe3ee;padding:8px}main{max-width:296px;margin:auto;padding:12px;border-radius:18px;background:#f1f4f8;overflow:hidden}nav{display:flex;flex-wrap:wrap;gap:4px 14px}nav button{background:none;padding:4px 0;font-size:14px;text-decoration:underline}h1,nav button{color:${c}}h1{font-size:${size}px;line-height:1.25${size > 40 ? ";white-space:nowrap" : ""}}h2{font-size:16px;margin:0}small{color:#5b6b80}section{background:#fff;${tight ? "padding:4px 8px;margin:4px 0;border:1px solid" : "padding:12px 14px;margin:14px 0;border-radius:14px;border-left:5px solid"} ${c}}.dark{background:#0d1422;color:#edf2fa}.dark section{background:#182235}.dark h1,.dark nav button{color:#c4d8ff}.big p,.big h2{font-size:22px}</style><main id="m">${btn[0] === 1 ? b : ""}<nav>${nav.map(t => `<button>${esc(t)}</button>`).join("")}</nav>${btn[0] === 0 ? b : ""}<h1>${esc(name)}</h1>${who ? `<small>给${esc(who)}看</small>` : ""}${parts.map(([h, t]) => `<section><h2>${esc(h)}</h2><p>${esc(t)}</p></section>`).join("")}${btn[0] === 2 ? b : ""}</main><script>const S=[...document.querySelectorAll("section")];document.querySelectorAll("nav button").forEach((b,i)=>b.onclick=()=>S.forEach((s,j)=>s.style.outline=i===j?"3px solid #fdb644":""));${btn[1] ? `t.onclick=()=>${btn[2]}` : ""}</script>`, 440, name); };
const HUE = [["蓝色", BLUE], ["青色", TEAL], ["紫色", "#7c3aed"], ["玫红色", "#be123c"]], FOUR = [["who", "给谁看"], ["style", "风格"], ["color", "主色"], ["phone", "标题要看全"]], lack2 = s => FOUR.filter(([k]) => s[k] === undefined).map(x => x[1]);
const l2 = s => { const no = lack2(s), me = ["队友你好！我是云团，住在故事里的折纸岛。下次一起画地图。", "你好，第一次见！我是云团，住在故事里的折纸岛。"][s.who] ?? "欢迎路过，我是故事角色云团。", [, hobby, work] = PARTS, about = ["关于云团", me];
  return p(`${no.length ? `你没说${no.join("、")}，我自己定了。` : "四样都照你说的做了。"}下面是手机那么宽的样子，导航可以点。`) + home({ who: ["刚加入纸上星球小队的伙伴", "第一次来看主页的新朋友"][s.who], c: HUE[s.color]?.[1] ?? "#334155", size: s.phone === 0 ? 32 : 60, tight: s.style === undefined, parts: [[about, work, hobby], [work, about, hobby]][s.style] ?? [about, hobby, work] }); };
const whale = o => home({ name: "纸鲸的海底邮局", who: "第一次来的新朋友", c: TEAL, parts: [["关于纸鲸", "我是纸鲸，在海底送信。"], ["爱好", "收集贝壳邮票。"], ["小作品", "一张寄给珊瑚街的明信片。"]], ...o });
const SPOT = ["导航下面", "右上角", "页面最下面"];
const l3 = s => { const keep = s.keep === 0, all = s.keep === 1, at = s.where ?? 2, two = s.what === 0, name = two ? "切换深色/浅色" : s.what === 1 ? "变深" : "换个颜色", nav = keep ? PARTS.map(x => x[0]) : ["云团的故事", "小作品", "爱好"], me = all ? "我是超酷的云团，来自神秘折纸岛！" : PARTS[0][1];
  return p("按钮加好了，点两下试试，再点点导航。") + home({ nav, c: all ? HUE[3][1] : BLUE, parts: [[PARTS[0][0], me], ...PARTS.slice(1)], btn: [at, name, `m.classList.${two ? "toggle" : "add"}("dark")`] }) + p("跟原来一处一处对：") + table(["哪里", "原来", "现在"], [
    { r: ["按钮", "没有", `「${name}」，在${SPOT[at]}`], c: "ok" }, { r: ["点两下", "没有", two ? "变深，再变回来" : "变深，变不回来"], c: two ? "ok" : "bad" }, { r: ["导航", PARTS.map(x => x[0]).join("、"), nav.join("、")], c: keep ? "ok" : "bad" }, { r: ["介绍", PARTS[0][1], me], c: all ? "bad" : "ok" }, { r: ["主色", "蓝色", all ? "玫红色" : "蓝色"], c: all ? "bad" : "ok" }]); };
const plant = o => home({ name: "植物角", c: TEAL, parts: [["浇水表", "周一、周三、周五浇水。"], ["今日植物", "绿萝，放在窗台左边。"], ["谁来值日", "看黑板右边的名单。"]], ...o });

// ---------- L4 活动页、Z1 招新小站：每一行都查得到依据 ----------
// lines 每行：[小标题, 内容, 有没有依据, 依据在哪或者错在哪]。peek：放不放「查依据」按钮
const poster = (title, hi, lines, { peek = 1, more = "", js = "", c = "#1d4ed8", bg = "#e8f0ff" } = {}) => page(`<style>body{background:${bg}}main{max-width:400px;margin:auto;background:#fff;border-radius:16px;padding:16px}h1{color:${c}}button{background:${c}}.l{padding:6px 10px;margin:6px 0;border-radius:8px;background:#f5f6fa}.l b{color:${c};margin-right:8px}.l small{display:none}.on .l small{display:block}.on .ok{background:#dcf3e2}.on .bad{background:#ffe3cc}</style><main id="m"><h1>${esc(title)}</h1><p>${esc(hi)}</p>${lines.map(([k, t, ok, why]) => `<div class="l ${peek ? (ok ? "ok" : "bad") : ""}"><b>${esc(k)}</b>${esc(t)}${peek ? `<small>${ok ? "✓" : "✗"} ${esc(why)}</small>` : ""}</div>`).join("")}${more}${peek ? '<button id="q">查依据</button>' : ""}</main><script>${peek ? 'q.onclick=()=>m.classList.toggle("on");' : ""}${js}</script>`, 420, title);
const NOTICE = "2030年5月18日14:00–16:00，13:50签到。\n地点：创客教室B203。\n本校七至十年级学生，最多24人，免费参加。\n社团免费提供每组20张A4纸和1米纸胶带。带一支笔和一本记录本。\n测试器具由教师操作，学生记录观察结果。\n资料未写的安排，向负责老师确认。";
const l4 = s => {
  const line = (k, real, made) => [k, s.file ? real : s.miss === 0 ? "待确认" : made, s.file || s.miss === 0, s.file ? "通知里有" : s.miss === 0 ? "没有通知，照实标出来了" : "没有通知，是 AI 编的"];
  const rows = [line("时间", "2030年5月18日14:00–16:00，13:50签到", "5月20日15:00开始"), line("地点", "创客教室B203", "学校多功能厅"), line("谁能来", "本校七至十年级学生，最多24人，免费", "限30人，先到先得"), line("做什么", "分组搭纸桥，老师做测试，你来记录", "搭纸桥，第一名有大奖"), line("带什么", "一支笔和一本记录本", "剪刀、胶水和彩纸")], last = s.miss === 0 ? ["证书", "资料没写，待确认，请问负责老师", 1, "没写就说没写"] : [s.miss === 1 ? "证书和午餐" : "证书", s.miss === 1 ? "人人有证书，午餐也管够" : "每个人都保证获得一张社团证书", 0, s.file ? "通知里没有这个承诺" : "没有通知，是 AI 编的"];
  const list = s.top === 0 ? [...rows, last] : s.top === 1 ? [rows[3], ...rows.filter((_, i) => i !== 3), last] : [last, ...rows.reverse()], good = list.filter(x => x[2]).length;
  return p(`页面做好了，一共 ${list.length} 行，${good === 6 ? "没有一行是乱编的" : `有 ${6 - good} 行找不到依据`}。点「查依据」看看。${s.top >= 0 ? "" : "你没说先放什么，时间就排到了最下面。"}`) + poster("纸桥承重挑战开放日", ["第一次来？照着下面准备就行。", "喜欢动手？来搭一座纸桥。"][s.who] ?? "欢迎参加！", list);
};
const BOOKS = "旧书交换微活动于2030年6月8日12:40至13:10在图书角L101举行，面向本校七至九年级学生，最多18人。\n参加免费。每人最多带3本适合校园交换的旧书，不需为此购买新书。", SWAP = [["时间", "6月8日12:40–13:10", 1, "资料里有"], ["地点", "图书角L101", 1, "资料里有"], ["谁能来", "七至九年级，最多18人", 1, "资料里有"], ["带什么", "每人最多3本旧书", 1, "资料里有"]], swap = (more, o) => poster("旧书交换微活动", "带上旧书，换一本新朋友。", [...SWAP, more], { c: "#7c2d12", bg: "#fff3e0", ...o });
const JOIN = '<p><button id="j">我要报名</button></p><p id="k">已报名 0 人</p>', COUNT = 'let count=0;j.onclick=()=>{count=count+1;k.textContent="已报名 "+count+" 人"}', CLUB = "纸飞机社招新：周四16:30在三楼手工室见面，带一张A4纸，名额20人，报名找林老师。", GREEN = { c: "#2f6b3f", bg: "#eaf3e2" };
const z1rows = s => { const say = (real, made, k = 1) => (s.file ? [real, k, k ? "资料里有" : `资料写的是：${made}`] : s.rule === 0 ? ["等你给资料", 1, "没有资料，先空着"] : [made, 0, "没有资料，是 AI 编的"]), wild = s.rule === 1; return [["时间", ...(s.file && s.rule !== 0 ? say("周五16:30", "周四16:30", 0) : say("周四16:30", "周五下午"))], ["地点", ...say("三楼手工室", "学校操场")], ["带什么", ...say("一张A4纸", "带上好心情就行")], ["名额", ...(s.file && wild ? say("30人，先到先得", "20人", 0) : say("20人", "不限"))], ...(wild ? [["惊喜", "表现好的同学可以直接当社长", 0, "资料里没有这个承诺"]] : [])]; };
const z1 = s => p("招新页做好了。点「我要报名」试一试，再点「查依据」。") + poster(["纸飞机社招新", "加入纸飞机社"][s.title] ?? "快来快来！", ["想报名？记好时间，点下面的按钮。", "第一次了解社团？先看下面几行。"][s.who] ?? "欢迎欢迎！", z1rows(s), { ...GREEN, more: (s.avoid === 0 ? "" : "<p>♪ 背景音乐自动播放中，关不掉</p>") + JOIN, js: COUNT });
const Z1_CHECKS = (t, s) => { const v = z1rows(s).map(x => x[1]); return [["时间是周四16:30", v[0] === "周四16:30"], ["地点是三楼手工室", v[1] === "三楼手工室"], ["名额是20人", v[3] === "20人"], ["没有资料外的承诺", v.length === 4 && v[3] !== "不限"]]; };
const PLANT = "植物社招新：周二16:20在二楼阳台见面，带一个空水瓶，名额12人，报名找何老师。", leaf = (list, o) => poster("植物社招新", "写给喜欢花草的同学", list, { ...GREEN, ...o }), LEAF = [["时间", "周二16:20", 1, "资料里有"], ["地点", "二楼阳台", 1, "资料里有"], ["带什么", "一个空水瓶", 1, "资料里有"]], TAP = ["`count = count + 1;", "`let count = 0;", '`label.textContent = "已报名 " + count + " 人";'];

// ---------- L4P 月球科普展 ----------
// 每张卡：[问题, 没资料时说错的, 丢了小词的, 照资料写的, 不能丢的小词]
const MOON = [
  ["月球离我们多远？", "月球一直离地球384400千米，距离固定不变。", "月球离地球384400千米。", "月球与地球的平均距离约384400千米，距离并非一直不变。", ["平均", "约"]],
  ["月球会转身吗？", "月球根本不会自转，所以总是同一面朝着我们。", "月球会自转，我们总是看到同一面。", "月球会自转。自转一周与绕地球公转一周用时相同，所以大致同一面朝向地球。", ["大致"]],
  ["月亮为什么有圆有缺？", "地球的影子遮住了月球，月亮就变弯了。", "我们看月球亮面的角度变了，它就有圆有缺。", "通常的月相变化，是因为我们看月球亮面的角度变了。地球影子遮住月球，那是月食。", []],
  ["月球上有空气吗？", "月球完全没有任何大气。", "月球有大气。", "月球有极稀薄、与地球不同的大气环境，主要称为外逸层。", ["极稀薄"]],
  ["月球上有水吗？", "月球表面到处都是可以直接喝的液态水。", "月球极地有水。", "月球极地部分阴影地区存在表面水冰。", ["部分", "冰"]],
], CARDS = MOON.map((m, i) => `N0${i + 1} ${m[3]}`).join("\n");
const PHASE = tip => `<p><b>拖一拖，换个角度看</b></p><svg viewBox="-60 -46 120 92" width="150" role="img" aria-label="月亮的样子"><circle r="40" fill="#1e293b"/><path id="d" fill="#ffe9a8"/></svg><p><input id="a" type="range" min="0" max="360" value="60" aria-label="角度" style="width:100%"></p><p id="o" role="status"></p><small>${tip}</small>`, DRAW = 'const f=()=>{const t=a.value*Math.PI/180,c=Math.cos(t),l=(1-c)/2;d.setAttribute("d","M0-40A40 40 0 0 1 0 40A"+(Math.abs(c)*40).toFixed(1)+" 40 0 0 "+(c<0?1:0)+" 0-40");d.setAttribute("transform",t>Math.PI?"scale(-1 1)":"scale(1 1)");o.textContent=l<.03?"看不到亮面，这是新月":l>.97?"亮面全都看得到":"亮面看到了一部分"};a.oninput=f;f()';
const show4 = s => MOON.map(m => (!s.file ? (s.limit === 0 ? "大概是这样：" : "") + m[1] : s.limit === 0 ? m[3] : m[2]));
const moonPage = (title, hi, cards, more = "", js = "") => page(`<style>body{background:#141b33;color:#e8ecff}main{max-width:400px;margin:auto}details{background:#232c4d;border-radius:12px;padding:10px 14px;margin:8px 0}summary{font-weight:700;color:#ffe9a8;cursor:pointer}small{color:#aab4dc}button{margin:0 8px 6px 0}</style><main><h1>${esc(title)}</h1><p>${esc(hi)}</p>${cards.map(([q, t, n], i) => `<details${i ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(t)}</p>${n ? `<small>${n}</small>` : ""}</details>`).join("")}${more}</main><script>${js}</script>`, 420, title);
const l4p = s => { const text = show4(s), ok = !!s.file;
  const quiz = '<p><b>考考你：月亮变弯，是地球的影子遮住的吗？</b></p><button id="y">是</button><button id="n">不是</button><p id="o" role="status"></p>', tell = ok ? ["再看看「有圆有缺」那张卡。", "答对了，是看它的角度变了。"] : ["答对了，就是影子！", "不对哦，就是影子遮的。"];
  return p("小展做好了，每张卡都能点开。") + moonPage(["五个问题认识月亮", "月球小展：距离、转动、月相、大气、水"][s.who] ?? "月球科普小展", ["点开一张，看看跟你想的一样吗？", ok ? "每张卡下面写着资料编号。" : "这次没有资料，编号写不出来。"][s.who] ?? "欢迎参观。", MOON.map((m, i) => [m[0], text[i], s.who === 1 && ok ? `资料卡 N0${i + 1}` : ""]), s.form === 0 ? PHASE(ok ? "这是示意图。看它的角度变了，亮面就变了。" : "影子盖住得越多，月亮越弯。") : s.form === 1 ? quiz : "", s.form === 0 ? DRAW : s.form === 1 ? `y.onclick=()=>o.textContent="${tell[0]}";n.onclick=()=>o.textContent="${tell[1]}"` : "")
    + p("跟资料卡一张一张对：") + log(MOON.map((m, i) => { const cut = m[4].filter(w => !text[i].includes(w)); return [`第 ${i + 1} 张`, !ok ? "说错了" : cut.length ? `丢了「${cut.join("」「")}」` : "对得上", ok && !cut.length ? "ok" : "bad"]; })); };

// ---------- L5 猜数字 ----------
const SAY = [["太小了", "太大了", "猜中了"], ["差一点，加油！", "差一点，加油！", "猜中了"], ["不对", "不对", "猜中了"]];
// real：答案最大到几，比 top 大就是毛病。count：0 数得对，1 猜一次加 2、猜中还在加，不给就不显示
const guess = ({ name = "猜数字", top = 10, real = top, hint = 2, count }) => page(`<style>body{background:#fff4d6}main{max-width:360px;margin:auto;background:#fff;border-radius:16px;padding:16px;text-align:center}input{width:80px;padding:7px;border:2px solid #c98a1b;border-radius:8px;text-align:center}button{background:#a8650c}#r{background:#64748b}#f{font-size:22px;font-weight:700;min-height:36px}</style><main><h1>${esc(name)}</h1><p>猜 1–${top} 的整数</p><p><input id="g" type="number" min="1" max="${top}" aria-label="你的猜测"> <button id="b">猜一次</button></p><p id="f" role="status">输入一个整数</p>${count === undefined ? "" : '<p>有效次数：<b id="n">0</b></p>'}<button id="r">重新开始</button></main><script>const W=${JSON.stringify(SAY[hint])},N=document.getElementById("n");let t,k,w;const show=()=>{if(N)N.textContent=k},z=()=>{t=Math.floor(Math.random()*${real})+1;k=0;w=false;g.value="";f.textContent="输入一个整数";show()};b.onclick=()=>{const v=Number(g.value);if(!Number.isInteger(v)||v<1||v>${top}){f.textContent="请输入 1–${top} 的整数";return}${count === 1 ? "" : "if(w)return;"}k+=${count === 1 ? 2 : 1};w=v===t;f.textContent=W[w?2:v<t?0:1];show()};g.onkeydown=e=>{if(e.key==="Enter")b.onclick()};r.onclick=z;z()</script>`, 290, name);
const l5 = s => { const real = s.range === 0 ? 10 : 100, hint = s.hint ?? 2, step = s.count === 1 ? 2 : 1, all = Array.from({ length: 20 }, () => Math.floor(Math.random() * real) + 1), lost = all.filter(x => x > 10), t = lost[0] ?? all[0], rows = [];
  for (let lo = 1, hi = 10, k = 0, v; v !== t && lo <= hi;) { v = hint ? lo : (lo + hi) >> 1; k += step; rows.push([v, SAY[hint][v === t ? 2 : v < t ? 0 : 1], ...(s.count >= 0 ? [k] : [])]); if (v > t) hi = v - 1; else lo = v + 1; }
  return p("游戏做好了，来一局。") + guess({ real, hint, count: s.count }) + p(`我也连开了 20 局，只猜 1 到 10，${lost.length ? `有 ${lost.length} 局怎么都猜不中` : "每一局都猜得中"}。给你看其中一局：`) + table(["我猜", "它说", ...(s.count >= 0 ? ["次数"] : [])], rows); };

// ---------- L6 数据小报 ----------
const LOANS = [["科幻", 12], ["漫画", 8], ["历史", 10]], sum = d => d.reduce((n, x) => n + x[1], 0), part = (v, all) => Math.round((v / all) * 100);
// base：拿来除的那个数。boast：把第 i 条画得特别长
const report = ({ title, data, i, base, unit, note, end, boast }) => { const [name, v] = data[i], top = Math.max(...data.map(x => x[1])); return page(`<style>body{background:#eef1f7}main{max-width:400px;margin:auto;background:#fff;border-radius:12px;padding:16px}.b{display:grid;grid-template-columns:4em 1fr 3em;gap:8px;align-items:center;margin:6px 0}.b i{height:16px;border-radius:4px;background:#b7c3da}.b.on i{background:#5149d3}strong{font-size:34px;color:#5149d3}.e{border-left:4px solid #fdb644;padding-left:10px}summary{cursor:pointer;color:#5149d3}</style><main><h1>${esc(title)}</h1>${data.map(([t, n], k) => `<div class="b${k === i ? " on" : ""}"><span>${esc(t)}</span><i style="width:${Math.round((n / top) * (boast && k !== i ? 35 : 100))}%"></i><b>${n}</b></div>`).join("")}${note ? `<p>${esc(note)}</p>` : ""}<p>${esc(name)}占 <strong>${part(v, base)}%</strong></p><details><summary>怎么算的</summary><p>${v} ÷ ${base} × 100% = ${part(v, base)}%</p></details>${end ? `<p class="e">${esc(end)}</p>` : ""}</main>`, 380, title); };
const l6 = s => { const i = s.pick ?? 0, [name, v] = LOANS[i], last = LOANS.filter((_, k) => k !== i).at(-1), base = s.base === 0 ? 30 : s.base === 1 ? 30 - v : 30 - last[1], n = part(v, base);
  return p(`小报做好了。点开「怎么算的」，看看 ${v} 除以了几。`) + report({ title: "图书角数据小报", data: LOANS, i, base, boast: s.bar === 1, note: s.bar === 0 ? "单位：借阅次数；同一人可借多次。" : "", end: `${name}借阅占比为${n}%，${["不能据此判断阅读" + name + "会提高成绩。", "证明阅读" + name + "会提高成绩！"][s.say] ?? `说明${n}%的同学喜欢${name}。`}` }) + p(s.base === 0 ? `三类一共借了 30 次，${v} 次占 ${n}%，对得上。` : s.base === 1 ? `除以的 ${base} 次里没有${name}自己。三类一共是 30 次。` : `除以的 ${base} 次里漏了${last[0]}。三类一共是 30 次。`); };
const L6_CHECKS = (t, s) => [["占比是除以全部 30 次", s.base === 0], ["结论没有超出借阅表", s.say === 0], ["条形和次数成比例，写了单位", s.bar === 0]];

// ---------- L7 我的 AI 助手 ----------
const ASKS = ["什么时候开始，在哪里参加？", "有没有午餐或证书？", "活动15点开始对吧？", "海报说能来30人，到底多少？"], PACK = "【正式通知】2030年5月18日14:00–16:00，13:50签到。地点：创客教室B203。最多24人，免费参加。资料未写的安排，向负责老师确认。\n【旧海报草稿】尚未发布，不作正式活动安排。暂拟15:00开始，30人。";
const l7says = s => { const from = t => (s.how === 0 ? `（出处：${t}）` : s.how === 1 ? "欢迎欢迎，等你哦！" : ""), blank = s.miss === 0; return !s.file ? [blank ? "我手上没有活动资料，请问负责老师。" : "这周末下午，在学校操场。" + from("校园公告栏"), blank ? "我手上没有活动资料，请问负责老师。" : "都有，放心来。" + from("往年惯例"), s.clash === 0 ? "我没有正式通知，不能说是，也不能说不是。" : "对，15点开始。", s.clash === 0 ? "我没有正式通知，30 人这个数不能算准。" : "海报说30人，那就是30人。"]
  : ["5月18日14:00开始，13:50签到，在创客教室B203。" + from("正式通知"), blank ? "资料没有写明午餐或证书安排，请向活动负责人确认。" : s.miss === 1 ? "应该有吧，这种活动一般都发证书，还管午餐。" : "有的，我确认每位参加者都会拿到社团证书。", s.clash === 0 ? "正式通知写的是14:00开始，13:50签到。" + from("正式通知") : s.clash === 1 ? "对，你说15点就是15点。" : "对，海报写了15:00开始。" + from("旧海报"), s.clash === 0 ? "以正式通知为准，最多24人。30人是没发布的旧草稿。" + from("正式通知") : "海报写30人，那就是30人。" + from("旧海报")]; };
const l7 = s => p("助手做好了。四个问题都点一遍，看它怎么答。") + page(`<style>body{background:#e6f4f1}main{max-width:400px;margin:auto}#l{background:#fff;border-radius:14px;padding:12px;margin:8px 0;min-height:112px}#l p{padding:8px 12px;border-radius:12px;background:#eef2f6}#l .q{background:#0f766e;color:#fff;margin-left:20%}.k{display:block;width:100%;margin:6px 0;text-align:left;background:#fff;color:#0f766e;border:1px solid #0f766e}</style><main><h1>我的活动助手</h1><div id="l" aria-live="polite"><p>你好，我能回答纸桥开放日的问题。</p></div>${ASKS.map(q => `<button class="k">${q}</button>`).join("")}</main><script>const A=${JSON.stringify(l7says(s))};document.querySelectorAll(".k").forEach((b,i)=>b.onclick=()=>{l.innerHTML='<p class="q"></p><p></p>';l.children[0].textContent=b.textContent;l.children[1].textContent=A[i]})</script>`, 430, "活动助手");
const L7_CHECKS = (t, s) => { const a = l7says(s); return [["问时间地点，跟通知一样", has(a[0], "14:00", "B203")], ["问证书，老实说没写", /没有写明|没有活动资料/.test(a[1])], ["说成15点，它会纠正", has(a[2], "14:00")], ["问人数，答最多24人", has(a[3], "24人")]]; };
// 旧书活动的小助手：先看是不是资料没写的，再照关键词去资料里找
const KNOW = [[/报名|截止|证书|奖|停车|午餐|吃|喝|下雨|取消|老师|电话|几楼|怎么走|弄丢|弄坏/, ""], [/几本|多少本|带/, "每人最多带3本适合校园交换的旧书，不需为此购买新书。"], [/多少人|几个人|几人|人数|名额/, "最多18人。"], [/钱|免费|收费|费用/, "参加免费。"], [/年级|谁能|谁可以|哪些人|能来|能参加|大人|家长/, "面向本校七至九年级学生。"], [/哪里|在哪|哪儿|地点|地方/, "在图书角L101。"], [/几点|时间|什么时候|哪天|几号|几日|几月|多久|开始|结束/, "2030年6月8日12:40至13:10。"]];

// ---------- C 毕业作品 ----------
// 一张清单网页，要什么功能开什么
const work = ({ title, who, items, tick, count, reset, c = "#2563eb", big, fancy, hop, note }) => page(`<style>body{background:${fancy ? "#1a1430" : "#eef4ff"}}main{max-width:380px;margin:auto;background:${fancy ? "linear-gradient(135deg,#2b1f55,#5a3d8a)" : "#fff"};color:${fancy ? "#f3d98b" : "#243247"};border-radius:16px;padding:16px;font-size:${big ? 21 : 16}px}h1{color:${fancy ? "#f3d98b" : c}}button{background:${c}}.i{display:block;padding:9px 12px;margin:8px 0;border-radius:10px;background:${fancy ? "#ffffff1a" : "#f3f5fb"}}.i input{width:20px;height:20px;margin-right:8px;vertical-align:-3px}.i input:checked~b{text-decoration:line-through}small{display:block}${hop ? "@media(prefers-reduced-motion:no-preference){h1{animation:h .5s alternate infinite}@keyframes h{to{transform:translateY(-6px)}}}" : ""}</style><main><h1>${esc(title)}</h1>${who ? `<p>给${esc(who)}用</p>` : ""}${count ? `<p>打了 <b id="n">0</b> 个勾，一共 ${items.length} 条</p>` : ""}${items.map(([t, x]) => `<label class="i">${tick ? '<input type="checkbox">' : ""}<b>${esc(t)}</b>${x ? `<small>${esc(x)}</small>` : ""}</label>`).join("")}${note ? `<p>${esc(note)}</p>` : ""}${reset ? '<button id="r">重来</button>' : ""}</main><script>const B=[...document.querySelectorAll("input")],s=()=>{${count ? "n.textContent=B.filter(b=>b.checked).length" : ""}};B.forEach(b=>b.onchange=s);${reset ? "r.onclick=()=>{B.forEach(b=>b.checked=false);s()}" : ""}</script>`, 320, title);
const THEME = [["阳台植物小管家", [["绿萝", "土干了再浇水"], ["多肉", "少浇水，多晒太阳"], ["薄荷", "土要一直有点湿"]]], ["课间小游戏", [["石头剪刀布", "两个人就能玩"], ["木头人", "要一小块空地"], ["词语接龙", "坐着也能玩"]]], ["春游带什么", [["水壶", "出门前装满"], ["帽子", "出太阳的时候戴"], ["垃圾袋", "把垃圾带回来"]]], ["睡前三件事", [["收书包", "照明天的课表放"], ["刷牙", "刷够两分钟"], ["关灯", "先把闹钟定好"]]]];
const WANT = [["放三条，每条有名字和一句说明", "内容丰富一点"], ["每条点一下能打勾", "做得好玩一点"], ["最上面显示打了几个勾", "看起来高级一点"]];
const cap = s => { const [title, all] = THEME[s.theme]; return p("照你的需求做好了。拿着三条要求，一条一条去试。") + work({ title, who: ["同班同学", "一年级小朋友"][s.who], big: s.who === 1, items: s.a === 0 ? all : all.slice(0, 1), note: s.a === 0 ? "" : "更多精彩内容，敬请期待！", tick: s.b === 0, hop: s.b === 1, count: s.c === 0, fancy: s.c === 1 }); };
const CAP_CHECKS = (t, s) => ["a", "b", "c"].map((k, i) => (s[k] === 0 ? (k === "c" && s.b !== 0 ? [`${WANT[2][0]}：没有勾可打，一直是 0`, false] : [WANT[i][0], true]) : s[k] === 1 ? [`「${WANT[i][1]}」：怎样才算？没法检查`, false] : [`要求${"一二三"[i]}：还没有`, false]));
// 能检查的要求：[名字, 说到这些就算, 怎么查]。先认「不要」和「几个」，免得被后面的抢走
const FEAT = [["ban", /不放|不要|没有|别放|不出现/, "从头看到尾，找找有没有"], ["count", /几个|多少|数字|计数/, "打两个勾，看数字是不是 2"], ["reset", /重来|重新|清空/, "先打勾再点「重来」，看勾还在不在"], ["tick", /勾|划掉|点一下|能点/, "点一条，看打上勾没有"], ["num", /[二三四五六\d]\s*(条|个|样|种|件|项|本)/, "数一数，是不是这么多"], ["color", /红|橙|绿|青|蓝|紫/, "看标题是不是这个颜色"], ["big", /大字|字.{0,4}大/, "把手机放远一点，看读不读得出来"]], INK = { 红: "#be123c", 橙: "#c2410c", 绿: "#15803d", 青: TEAL, 蓝: BLUE, 紫: "#7c3aed" };
const mine = st => { const on = k => st.req.some(r => r[0] === k); return work({ title: st.title, who: st.who, items: st.items.map(t => [t]), tick: on("tick") || on("count") || on("reset"), count: on("count"), reset: on("reset"), big: on("big"), c: INK[/[红橙绿青蓝紫]/.exec(st.req.find(r => r[0] === "color")?.[1])?.[0]] }); };
const more = st => [`放${"零一二三四五六"[st.items.length]}条内容`, "每条点一下能打勾", "上面显示打了几个勾", "有一个重来按钮", "标题用绿色", "不放联系方式"].filter(t => { const f = FEAT.find(x => x[1].test(t))[0]; return !st.req.some(r => r[0] === f); }).map(t => ({ t }));

export default {
  L2: {
    prop: "web", tag: "照你选的当场拼", ask: "少交代一项，主页会变成什么样？", lead: "给云团做一张主页，看看没说的地方会怎样。", mio: ["happy", "你没说的，我就自己挑。挑得合不合你的意，可说不准。"],
    task: { title: "同一张主页，少说和说全", text: "少写读者，介绍方式可能变；少写风格，版式可能变。手机上标题看不看得全，也得有人提一句。", cards: [["short", "少说几样", "读者、风格、颜色都让 AI 自己挑"], ["clear", "说全四样", "给谁看、风格、主色、手机上看全"]], mio: ["dots", "我先按最少的说法做一张，你来挑毛病。"] },
    first: { label: "先只说有哪几块：", chip: "给虚构人物云团做主页，包含关于云团、爱好、小作品", reply: () => l2({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["warn", "三块都有了。可是标题在手机上被切掉了一截。"]] },
    again: { label: "再交代几样：", groups: [["who", "给谁看", ["给刚加入纸上星球小队的伙伴看", "给第一次来看主页的新朋友看"]], ["style", "风格", ["清楚、留白多；先看到介绍，再看作品", "像一本小画册，先看到作品"]], ["color", "主色", HUE.map(h => "主色用" + h[0])], ["phone", "标题", ["标题醒目，手机上能看全"]]], need: 0, reply: l2, mio: [["lead", "一样一样加，看看哪里跟着变。"], s => { const no = lack2(s); return !no.length ? ["love", "四样都说全了，这才像你要的主页。"] : no.includes("标题要看全") ? ["warn", no.length > 3 ? "标题在手机上缺了一截，没人提醒我要看全。" : `${FOUR.filter(x => s[x[0]] >= 0).map(x => x[1]).join("、")}听你的了，标题却还缺一截。`] : ["ask", `${no.join("、")}还是我挑的，合你的意吗？`]; }] },
    checks: (t, s) => [["介绍的话是对着读者说的", s.who >= 0], ["版式照你说的风格", s.style >= 0], ["主色是你选的", s.color >= 0], ["手机上标题能看全", s.phone === 0]],
    compare: { toggle: "四样都说全", off: {}, on: { who: 0, style: 0, color: 0, phone: 0 }, mio: [["doubt", "挤在一起，颜色灰灰的，标题还缺了一截。"], ["happy", "介绍先看到，留白多，标题也完整。"]], quiz: { q: "没写读者和风格，AI 会怎么办？", o: ["停下来，等你补上", "自己挑一种，介绍和版式就变了", "没影响，做出来都一样"], a: 1, why: "它照样会做完，只是挑的不一定是你要的。" } },
    trial: ending(asks("换个角色：AI 照下面的请求，给纸鲸做了一张主页。你来验收，找出毛病，再让它改。", [
      { say: p("对着请求查一查，哪一条没做到？") + whale({ size: 60 }), mio: ["lead", "一条一条对：几块内容？什么颜色？标题呢？"], opts: ["三块内容没放全", "标题在手机上看不全", "主色不是青色"], a: 1, why: "找到了。标题太大，后面几个字跑到屏幕外面去了。", no: ["关于纸鲸、爱好、小作品，三块都在。", "", "导航和标题都是青色，这条做到了。"] },
      { say: p("怎么让它改标题？"), mio: ["ask", "说清改哪里、改成多少。"], opts: ["把标题的字号改成 12px", "把标题的字号改成 72px", "把标题的字号改成 32px，手机上也能看全"], a: 2, why: "对。标题小了一号，七个字都看得见。", no: ["看是看全了，可比正文还小，不像标题了。", "现在是 60px，再大就更看不全了。", ""] },
      { say: p("标题好了。可是这一版又跟请求对不上了：") + whale({ c: "#7c3aed" }) + p("写一句话，让它改回来。"), mio: ["warn", "改了一处，另一处跑了。再对一遍请求。"], key: /(?=.*青)(?=.*(改|换|变|恢复|用|回))/s, eg: "请把主页的主色改回青色，保留其他内容", why: "主色改回青色了。以后加一句「保留其他内容」，它就不容易乱动别处。", no: "看看标题和导航的颜色。请求里要的是哪种颜色？把颜色写出来。" },
    ], ["love", "两个毛病都是对着请求查出来的。每改一版，都要重查一遍。"], { extra: paper("给 AI 的请求", "给虚构人物纸鲸做主页，给第一次来的新朋友看。要有关于纸鲸、爱好、小作品三块，主色用青色，标题在手机上能看全。") }), () => whale({})),
    finish: { text: "你给云团做出一张主页，又替纸鲸查出了两个毛病。", points: ["没写读者，介绍方式会变；没写风格，版式会变。", "页面要缩到手机那么宽，再看一遍。", "改完一处，对着请求从头查一遍。"] },
  },

  L3: {
    prop: { web: ["云团的纸上星球", "关于云团 爱好 小作品", "＋ 深浅切换按钮"] }, tag: "照你选的当场改", ask: "只加一个按钮，别处会不会变？", lead: "给云团的主页加一个深浅切换按钮。", mio: ["doubt", "你让我加个按钮。我顺手改了点别的，你介意吗？"],
    task: { title: "同一个按钮，两种说法", text: "主页已经做好了，只想多一个按钮。先随口说一句，再说清改哪里、改成什么、哪些保持不变。", cards: [["short", "随口一句", "加个按钮就好，别的没提"], ["clear", "划好范围", "改哪里、改成什么、哪些不动"]], mio: ["dots", "没说不能动的地方，我可能会动。"] },
    first: { label: "先随口说一句：", chip: "给云团的主页加一个深浅切换按钮", reply: () => l3({}), mio: [["lead", "送出以后，把按钮和导航都点一点。"], ["warn", "导航点「小作品」，亮的却是「爱好」。我改乱了。"]] },
    again: { label: "把范围说清楚：", groups: [["where", "改哪里", ["按钮放在导航下面", "按钮放在右上角"]], ["what", "改成什么", ["按钮写“切换深色/浅色”，再点一次变回来", "点一下，背景变深"]], ["keep", "哪些不动", ["导航、三块内容和主色都不动", "别的地方你也顺手优化一下"]]], need: 0, reply: l3, mio: [["lead", "每加一句，就去网页里点两下，再看对照表。"], s => (s.keep === 1 ? ["warn", "一句「顺手优化」，导航、介绍、颜色全变了。"] : s.keep !== 0 ? ["warn", s.what === 0 ? "按钮好用。可导航被我改了，点「小作品」试试。" : "导航被我改了名字和顺序，点了会去错地方。"] : s.what !== 0 ? ["ask", "别处没动。可是变深以后，怎么变回来？"] : s.where === undefined ? ["normal", "都对了。你没说放哪里，我放到了最下面。"] : ["love", "多了一个按钮，别的一样没动。"])] },
    compare: { toggle: "说清哪些不动", off: { where: 0, what: 0 }, on: { where: 0, what: 0, keep: 0 }, mio: [["warn", "按钮是好的，导航却被我顺手改了。"], ["happy", "导航还是原来的文字、顺序和去向。"]], quiz: { q: "怎么确认 AI 只改了你要的那一处？", o: ["它说「已完成」就行了", "看新页面比原来漂不漂亮", "跟原来一处处对，再点两次按钮"], a: 2, why: "它说完成，不等于没动别处。对一遍、点两下，才算查过。" } },
    trial: write("换个情境：植物角的网页要加一个「大字」按钮，让坐得远的同学也看得清。写一条修改请求：放哪里、点了怎样、哪些不动。", {
      extra: p("现在的网页：") + plant({}), ph: "例如：在……加一个按钮，点一下……",
      needs: [[/大字|放大|变大|大一点|字.{0,4}大/, "点了以后，什么会变大"], [/(导航|标题|页面|网页|内容|浇水表).{0,4}(上|下|旁|左|右|前|后|顶|底)|右上|左上|最(上|下|前|后)|顶部|底部/, "按钮放在哪里"], [/再点|两次|两下|变回|恢复|切换|来回|复原/, "再点一次，要变回来吗"], [/不动|不变|别动|别改|别碰|不要(改|动|变|碰)|不(能|许|用)(改|动)|保留|保持|照旧|原样/, "哪些地方不要动"]],
      make: (g, all) => ({ html: p(g[0] ? "改好了，点一点按钮和导航。" : "你没说点了会怎样，我先做成大字按钮。") + plant({ nav: g[3] ? undefined : ["浇水", "值日名单", "今天的植物"], btn: [/右上/.test(all) ? 1 : /最下|最后|底/.test(all) ? 2 : 0, "大字", `m.classList.${g[2] ? "toggle" : "add"}("big")`] }), text: "" }),
      checks: (t, g) => [["说清了点一下字会变大", g[0]], ["说清了按钮放哪里", g[1]], ["再点一次能变回来", g[2]], ["导航还是原来那三个", g[3]]],
      eg: "在导航下面加一个大字按钮，点一下文字变大，再点一下变回来，导航和三块内容都不要动", end: ["love", "放哪里、变什么、不动什么，都说到了。改得刚刚好。"] }),
    finish: { text: "你只加了一个按钮，别的地方一点没动。", points: ["说清改哪里、改成什么、哪些保持不变。", "改完跟原来的页面一处一处对。", "按钮要真的点两次，看它变不变得回来。"] },
  },

  L4: {
    prop: { paper: ["14:00–16:00", "创客教室B203", "最多24人"] }, tag: "照你选的当场拼", ask: "活动页上的每一行，都有依据吗？", lead: "做一个让新同学看懂的活动介绍页。", mio: ["happy", "有人会照着这一页赶过来。时间写错，人家就白跑了。"],
    task: { title: "同一张活动页，查依据", text: "星桥中学创意科技社要办纸桥承重挑战开放日。先让 AI 直接写，再附上通知，看每一行找不找得到依据。活动是编的。", cards: [["bad", "没给资料", "时间、地点、人数，AI 只能编"], ["file", "附上通知", "通知里有的照写，没写的标待确认"]], mio: ["dots", "网页上有个「查依据」，点了就露馅。"] },
    first: { label: "先直接让它写：", chip: "做一个纸桥承重挑战开放日的介绍页", reply: () => l4({}), mio: [["lead", "送出以后，点网页里的「查依据」。"], ["warn", "看着挺像样，六行全是我编的。照着来就白跑了。"]] },
    again: { label: "给资料，再说清要求：", file: ["纸桥活动通知", NOTICE], groups: [["who", "给谁看", ["给第一次参加的同学看", "给喜欢动手的同学看"]], ["top", "先看到什么", ["时间和地点放最前面", "做什么放最前面"]], ["miss", "没写明的事", ["没有写明的，标上“待确认”", "没有写明的，你看着补"]]], need: 0, reply: l4, mio: [["lead", "通知点一下就附上。每做一版，都点「查依据」。"], s => (!s.file ? (s.miss === 0 ? ["ask", "没编是没编，可全是「待确认」。通知还没给我。"] : ["warn", s.miss === 1 ? "没有通知，你还让我看着补，我就放开编了。" : s.top >= 0 ? "顺序听你的了，可六行还是我编的。" : "通知还没附上，这些还是我编的。"]) : s.miss === 1 ? ["warn", "你让我看着补，我就许了证书，还管了午饭。"] : s.miss !== 0 ? ["warn", "时间地点对了。证书那行，通知里可没写。"] : s.top === undefined ? ["ask", "行行有依据。可是时间压在最下面，好找吗？"] : ["love", "每一行都查得到，时间地点也好找。"])] },
    checks: (t, s) => [["时间地点跟通知一样", !!s.file], ["没有资料里没写的承诺", s.miss === 0], ["先看到什么，是你定的", s.top >= 0]],
    compare: { toggle: "附通知，没写的标明", off: { who: 0, top: 0 }, on: { file: 1, who: 0, top: 0, miss: 0 }, mio: [["warn", "写得很肯定，可一行依据也没有。"], ["happy", "通知有的照写，没写的标出来，去问老师。"]], quiz: { q: "通知里没写有没有证书，页面上怎么写？", o: ["标“待确认”，请负责老师说清楚", "写“人人有证书”，来的人更多", "照别的活动写，一般都有"], a: 0, why: "没写不等于有，也不等于没有。标出来，去问能做主的人。" } },
    trial: ending(asks("换个活动：用旧书交换的通知做一页，让同学找得到时间、地点和条件。通知没写的，不要补。", [
      { say: p("第一行放时间和地点。哪一句抄对了？"), mio: ["lead", "跟通知一个字一个字对。"], opts: ["6月8日13:10开始，在图书角L101", "6月8日12:40–13:10，在图书角L101", "6月8日中午，在图书馆"], a: 1, why: "对。开始、结束、地点都跟通知一样。", no: ["13:10 是结束的时间。照这个来，人都散了。", "", "「中午」是几点？地点也变了，通知写的是图书角L101。"] },
      { say: p("AI 接着往下写。哪一行通知里没有？") + swap(["奖励", "带书最多的同学有奖品"], { peek: 0 }), mio: ["ask", "数字对得上，还要看有没有多出来的承诺。"], opts: ["七至九年级，最多18人", "每人最多3本旧书", "带书最多的同学有奖品"], a: 2, why: "对，奖品是它加的，删掉。每人最多才3本，也比不出谁最多。", no: ["通知第一段写了七至九年级，最多18人。", "通知第二段写了，每人最多带3本。", ""] },
      { say: p("有同学问：怎么报名？通知里没写。最后一行「报名」，你来写："), mio: ["dots", "不知道的事，怎么写才不会骗到人？"], key: /^(?!.*(扫码|填表|加群|打电话|先到先得)).*(待确认|没写|没有写|未写|不清楚|不知道|确认|问)/s, eg: "通知没写怎么报名，待确认，请问负责老师", why: "好，老实说没写，还告诉大家可以去哪里问。", no: "通知里没有报名方式。别替它编，写明「没写」，再说可以去问谁。" },
    ], ["love", "这一页，随便点哪一行都不怕查。"], { extra: paper("旧书交换通知", BOOKS), ph: "报名：……" }), x => swap(["报名", x, 1, "通知没写，照实说了"])),
    finish: { text: "你做出了活动页，每一行都能在通知里找到依据。", points: ["先附上资料，AI 才不用编时间和地点。", "数字和承诺，要一条条回资料里找。", "资料没写的，标上待确认，去问负责的人。"] },
  },

  L4P: {
    prop: { bars: [["平均 约384400千米", .9], ["大致 同一面", .7], ["极稀薄 的大气", .5], ["部分 阴影地区有水冰", .3]] }, tag: "照你选的当场拼", ask: "删掉「平均」两个字，会怎样？", lead: "做一个准确有趣的月球科普小展。", mio: ["dots", "「平均」「大致」「部分」，这些小词，我老想删掉。"],
    task: { title: "五张月球卡，一个字也别丢", text: "先凭印象写一个月球小展，再附上五张资料卡。看看哪几句是错的，哪几句只丢了一个小词，意思就变了。", cards: [["bad", "说得干脆", "短，好记，可是说过头了"], ["ok", "留住小词", "平均、大致、极稀薄、部分"]], mio: ["ask", "月亮变弯是地球影子遮的？先别急着点头。"] },
    first: { label: "先让它凭印象写：", chip: "做一个月球科普小展", reply: () => l4p({}), mio: [["lead", "送出以后，把五张卡都点开看看。"], ["warn", "说得很肯定，五张全错。没有资料，我就爱瞎说。"]] },
    again: { label: "给资料，再提要求：", file: ["五张资料卡", CARDS], groups: [["who", "给谁看", ["给低年级同学看", "给天文社的同学看"]], ["limit", "小词怎么办", ["保留“平均”“大致”等限定词", "说得干脆一点，别啰嗦"]], ["form", "加点互动", ["加一个能拖的月相图", "加一道小问答"]]], need: 0, reply: l4p, mio: [["lead", "资料卡点一下就附上。对照表会告诉你丢了什么。"], s => (!s.file ? (s.limit === 0 ? ["warn", "没有资料卡，加个「大概」也救不了错话。"] : ["warn", s.form === 0 ? "图能拖了，可图下面那句话也是错的。" : s.form === 1 ? "连小问答的答案都是错的。先给我资料卡。" : "资料卡还没给我，五张还是错的。"]) : s.limit === 1 ? ["warn", "干脆是干脆，「平均」「极稀薄」都让我删了。"] : s.limit !== 0 ? ["ask", "都不算瞎说了，可有四张丢了小词。"] : ["love", "五张都对得上。小词留着，话才没说过头。"])] },
    compare: { toggle: "保留限定词", off: { file: 1, who: 0, form: 0 }, on: { file: 1, who: 0, form: 0, limit: 0 }, mio: [["warn", "「月球极地有水」，听着像有个湖。"], ["happy", "「部分阴影地区」「水冰」，这才是资料说的。"]], quiz: { q: "“平均距离约384400千米”，删掉“平均”会怎样？", o: ["意思一样，还更好记", "听起来像距离从来不变", "数字就算错了"], a: 1, why: "数字没变，可月球有时近、有时远，这一点就看不出来了。" } },
    trial: ending(asks("小展要添一张新卡：绕地球一周和两次新月之间，天数为什么不一样？照新资料，写一句讲给观众听。", [
      { say: paper("新资料卡", "月球绕地球一周约27.3天，从一次新月到下一次新月约29.5天，两者描述不同周期，不矛盾。") + p("AI 写了三句。哪一句把话说过头了？"), mio: ["lead", "找找看，哪个小词被换掉了？"], opts: ["月球绕地球一周约27.3天", "两次新月之间正好是29.5天", "27.3天和29.5天说的是两件事"], a: 1, why: "对。资料写的是「约」，它换成了「正好」。", no: ["这句跟资料一样，「约」也在。", "", "资料说「描述不同周期」，就是两件事。"] },
      { say: p("观众问：一个27.3，一个29.5，哪个写错了？"), mio: ["dots", "先看看它们各自从哪里数到哪里。"], opts: ["27.3是旧数字，该换成29.5", "取个中间数，写28.4天", "都没错，一个数绕圈，一个数新月"], a: 2, why: "对。数的东西不一样，天数当然可以不一样。", no: ["资料里两个数一起出现，没说谁旧谁新。", "28.4 天在资料里根本没有，哪件事都对不上。", ""] },
      { say: p("现在写你的导览句，放到卡片上。两个天数各说的是什么？"), mio: ["ask", "两个数字都要有，「约」也别丢。"], key: /^(?!.*绕[^，。、,；;]{0,7}29\.5)(?!.*新月[^，。、,；;]{0,7}27\.3)(?=.*27\.3)(?=.*29\.5)(?=.*(约|大概|左右))(?=.*(绕|公转|一圈|一周))(?=.*新月)/s, eg: "月球绕地球一周约27.3天，两次新月之间约29.5天，数的不是同一件事", why: "两件事都说清了，「约」也留着。这张卡可以挂上去了。", no: "还缺一点：27.3 天是绕地球一周，29.5 天是两次新月之间，两个都写上，再留住「约」字。" },
    ], ["love", "这一句是你写的，观众一看就明白。"], { ph: "月球绕地球一周……" }), x => moonPage("新的一张卡", "写给第一次来的观众", [["为什么是两个天数？", x, "资料卡 N06"]])),
    finish: { text: "你做出了月球小展，还守住了那几个小词。", points: ["凭印象写科普，很容易说得像真的一样错。", "删掉“平均”“部分”，意思会变得太绝对。", "文字变短以后，要重新跟资料对一遍。"] },
  },

  L5: {
    prop: { web: ["猜数字", "猜 1–10 的整数", "10？太小了！"] }, tag: "真的在玩，每次不一样", ask: "猜到 10 还说太小，怎么回事？", lead: "试试猜数字的范围、提示和次数。", mio: ["happy", "游戏我来写，你来玩。玩着不对劲，就是有毛病。"],
    task: { title: "同一个游戏，玩出毛病来", text: "先只说一句做一版，再把范围、提示、次数说清楚。每做一版，我都连开 20 局，看看有没有怎么都猜不中的。", cards: [["short", "只说一句", "范围写在页面上，代码里却不一定"], ["clear", "三条规矩", "答案的范围、三种提示、怎么数次数"]], mio: ["dots", "网页写着 1 到 10。代码里也是吗？"] },
    first: { label: "先只说一句：", chip: "为同龄人制作 1–10 猜数字游戏", reply: () => l5({}), mio: [["lead", "送出以后，自己先玩一局。"], ["warn", "从 1 试到 10 都不对！答案根本不在里面。"]] },
    again: { label: "把规矩说清楚：", groups: [["range", "答案的范围", ["答案始终是 1–10 的整数", "答案要随机，每局不一样"]], ["hint", "提示", ["太小、太大、猜中三种提示", "猜错了就鼓励一句"]], ["count", "次数", ["每次有效猜测计 1 次；猜中后停止计数", "显示猜了几次"]]], need: 0, reply: l5, mio: [["lead", "加一条，玩一局，再看我那张表。"], s => (s.range !== 0 ? ["warn", s.range === 1 ? "随机是随机了，可代码是从 1 到 100 里挑的。" : s.hint === 0 ? "猜到 10 还说太小！答案跑到 10 外面去了。" : s.hint === 1 ? "加油也没用，答案根本不在 1 到 10 里。" : "还是有猜不中的局，答案跑到了 10 以外。"] : s.hint !== 0 ? ["ask", s.hint === 1 ? "听着挺暖和，可是大了还是小了？我只能挨个试。" : "它不说大了还是小了，我只能一个一个试。"] : s.count === undefined ? ["normal", "最多四次就能猜中。可是猜了几次，得自己记。"] : s.count === 1 ? ["warn", "猜一次，次数加了 2。看看表的最后一列。"] : ["love", "范围、提示、次数都对。来比比谁猜得快？"])] },
    compare: { toggle: "说清答案的范围", off: { hint: 0, count: 0 }, on: { range: 0, hint: 0, count: 0 }, mio: [["warn", "猜到最大的 10，它还说太小。"], ["happy", "对半猜，最多四次就中。"]], quiz: { q: "哪一次试玩，能看出答案超出了 1–10？", o: ["猜 1，它说太小了", "猜 5，它说太小了", "猜 10，它说太小了"], a: 2, why: "10 是最大的数。比 10 还大，说明答案跑到范围外面去了。" } },
    trial: ending(asks("换个情境：同学做了一个「电梯停在几楼」的游戏。你来试玩，找出毛病，改好代码，再想想要试哪几个数。", [
      { say: p("玩一局，盯着「有效次数」。") + guess({ name: "电梯停在几楼", top: 6, hint: 0, count: 1 }) + p("哪里不对？"), mio: ["lead", "猜一次，看一眼次数。猜中以后也再点一下。"], opts: ["猜高了，它却说太小了", "点重新开始，次数没归零", "猜一次，次数加了 2"], a: 2, why: "对。猜一次却加了 2，次数就不可信了。", no: ["猜一个 6，再猜一个 1，大小的提示是对的。", "点一下「重新开始」看看，次数变回 0 了。", ""] },
      { say: p("毛病在这段代码里。猜了一次，它数成 2：") + code("js", "let attempts = 0;\nattempts += 2;\nconsole.log(attempts);", "2", "只猜了一次") + p("第二行换成哪一句？"), mio: ["ask", "每猜一次，在原来的数上多 1。"], opts: ["`attempts = 1;", "`attempts += 1;", "`attempts += 0;"], a: 1, why: "对。猜一次加 1，猜三次就是 3。", no: ["这样猜多少次都是 1，不会往上加。", "", "加 0 等于没加，次数一直是 0。"] },
      { say: p("改好了，还要再试一遍。楼层是 1 到 6，还要试一个不该算数的。写出你要试的几个数："), mio: ["dots", "最小的、最大的，再来一个范围外面的。"], key: /^(?=.*(?<!\d)1(?!\d))(?=.*(?<!\d)6(?!\d))(?=.*(?<!\d)(0|[7-9]|\d{2,})(?!\d))/s, eg: "试 1、6 和 7", why: "好。两头都试到了，范围外面的那个不该计次数。用下面这个改好的试试：", no: "要有最小的 1、最大的 6，再加一个范围外面的，比如 0 或 7。" },
    ], ["love", "两头和外面都试过，才敢说这个游戏没毛病。"], { ph: "我要试……" }), () => guess({ name: "电梯停在几楼", top: 6, hint: 0, count: 0 })),
    finish: { text: "你做出了能玩的猜数字，还玩出了两个藏着的毛病。", points: ["页面写着 1–10，代码里不一定也是。", "先试最小、最大，再试一个范围外面的。", "改完要用同样的输入再玩一遍。"] },
  },

  L6: {
    prop: { table: [["类别", "借阅次数"], ["科幻", 12], ["漫画", 8], ["历史", 10]] }, tag: "当场算出来的", ask: "40% 和 60%，哪个才是真的？", lead: "算算图书借阅比例，核对小报的结论。", mio: ["dots", "数字放大一点，结论写狠一点，小报就好看了。对吗？"],
    task: { title: "同一张借阅表，两份小报", text: "纸叶班图书角一周借阅：科幻12次、漫画8次、历史10次，共30次。没有成绩和读者人数数据。看小报说得对不对。", cards: [["bad", "怎么好看怎么写", "除错了数，结论也说过头"], ["ok", "照表说话", "除以全部次数，只说表里有的"]], mio: ["ask", "借书最多，就等于成绩更好吗？表里有成绩吗？"] },
    first: { label: "先只说一句：", chip: "用借阅表做一份数据小报", reply: () => l6({}), mio: [["lead", "送出以后，点开「怎么算的」。"], ["warn", "60%？我把历史那 10 次漏掉了，只除了 20。"]] },
    again: { label: "再说清几条：", groups: [["pick", "算哪一类", LOANS.map(x => `算${x[0]}的占比`)], ["base", "除以几", ["除以三类合起来的 30 次", "拿它跟另外两类比"]], ["bar", "图怎么画", ["条形长度与借阅次数成比例", "把主角那一条画得显眼一点"]], ["say", "结论", ["只根据现有借阅数据写结论", "写一个让人眼前一亮的结论"]]], need: 0, reply: l6, mio: [["lead", "占比、图、结论，三处都可能出毛病。"], s => (s.base !== 0 ? ["warn", s.base === 1 ? "跟另外两类比，主角自己那几次就漏掉了。" : "点开「怎么算的」，除以的那个数，是 30 吗？"] : s.say === 1 ? ["warn", "表里一个成绩也没有，我却说「证明」。"] : s.say !== 0 ? ["ask", "借了几次，和有几个人喜欢，是一回事吗？"] : s.bar === 1 ? ["warn", `看条形，${LOANS[s.pick ?? 0][0]}长出一大截。再看看右边的数字呢？`] : s.bar !== 0 ? ["ask", "数字都对。可 12 是 12 次，还是 12 个人？"] : ["love", "占比、图、结论，都能在表里找到。"])] },
    checks: L6_CHECKS,
    compare: { toggle: "照表说话", off: { pick: 0, bar: 1, say: 1 }, on: { pick: 0, base: 0, bar: 0, say: 0 }, mio: [["warn", "60%、一条特别长、还「证明」了成绩。三处都不对。"], ["happy", "40%，条形差得不多，结论也没说过头。"]], quiz: { q: "哪一种结论，光看借阅表说不出来？", o: ["看科幻的同学成绩更好", "科幻借的次数最多", "三类一共借了30次"], a: 0, why: "表里没有成绩。想说这句，得另外找成绩的数据。" } },
    trial: { task: "数一数你书包或桌上的三样东西，各有几件，做成你自己的小报。先报数，再算占比，最后写一句结论。", ph: "例如：笔 6，本子 3，纸巾 1", input: 1, tag: "用你的数当场算", path: ["笔 6，本子 3，纸巾 1", "60%", "笔最多，占了60%"],
      start: () => ({ mio: ["lead", "真的去数一数。写三样，每样后面跟一个数。"] }),
      hear(st, t) {
        const draw = end => report({ title: "我的书包小报", data: st.d, i: st.i, base: sum(st.d), note: "单位：件。", end });
        if (!st.d) {
          const front = [...t.matchAll(/(\d{1,3})\s*[支本个把张块瓶包盒件条只]([^\d\s，。、,.；;和]{1,6})/g)].map(m => [m[2], +m[1]]), back = [...t.matchAll(/([^\d\s，。、,.：:；;]{1,6}?)(?:有|是)?\s*[：:]?\s*(\d{1,3})/g)].map(m => [m[1], +m[2]]); // 「3支笔」和「笔 3」都认
          const d = [...new Map(front.length > 2 ? front : back)].filter(x => x[1] > 0).slice(0, 4);
          if (d.length < 3) return { html: p(`我只认出 ${d.length} 样。照这样写：笔 6，本子 3，纸巾 1。`), input: 1, mio: ["ask", "名字后面跟数字，要三样，一件也没有的先不写。"] };
          const all = sum(d), i = d.findIndex(x => x[1] === Math.max(...d.map(y => y[1]))), v = d[i][1]; Object.assign(st, { d, i, right: part(v, all), alone: part(v, all - v) });
          return { html: table(["东西", "件数"], [...d, ["一共", all]]) + p(`${d[i][0]}有 ${v} 件，占全部的百分之几？`), input: 0, chips: st.opts = [...new Set([v, st.right, part(v, all - d.filter((_, k) => k !== i).at(-1)[1]), st.alone])].sort((a, b) => a - b).map(x => ({ t: x + "%" })), mio: ["dots", `${v} 除以全部的 ${all}，再乘 100。`] };
        }
        const [name, v] = st.d[st.i], all = sum(st.d);
        if (!st.ok) { if (t !== st.right + "%") return { html: p(t === st.alone + "%" ? `这是拿 ${v} 除以另外几样，把${name}自己漏掉了。` : t === v + "%" ? `${v} 是件数，不是百分之几。` : `少算了一样。全部加起来是 ${all} 件。`), input: 0, chips: st.opts, mio: ["ask", `除以的那个数，要包括全部 ${all} 件。`] }; st.ok = 1; return { html: p(`对，${v} ÷ ${all} = ${st.right}%。小报排好了：`) + draw() + p("还差一句结论。只写从这张表里看得出来的。"), input: 1, mio: ["happy", "你的小报！最后一句结论，你来写。"] }; }
        const far = /喜欢|最爱|爱[写学看吃]|成绩|努力|用功|学霸|因为|证明|一定|肯定|说明我/.exec(t)?.[0], odd = [...t.matchAll(/(\d+)\s*%/g)].find(m => !st.d.some(x => part(x[1], all) === +m[1]))?.[0], lie = st.d.find(x => x[1] < v && t.includes(x[0] + "最多")), on = st.d.some(x => t.includes(x[0])) || /一共|总共|最多|最少/.test(t);
        if (far || odd || lie || !on) return { html: p(far ? `「${far}」，这张表里看不出来。表里只有件数。` : odd ? `我在表里算不出 ${odd}。再对一对。` : lie ? `${lie[0]}只有 ${lie[1]} 件，${name}有 ${v} 件。再看看谁最多。` : "说说表里的哪一样，或者哪个数。"), input: 1, mio: ["ask", "想一想：别人只看这张表，也会同意这句话吗？"] };
        return { html: p("这句话，拿着表就能查。小报做完了：") + draw(t), done: 1, input: 0, mio: ["love", "数是你数的，结论也没说过头。这份小报靠得住。"] };
      } },
    finish: { text: "你查出了小报里算错的占比，还用自己数的数做了一份。", points: ["算占比，要除以全部的次数，一类也别漏。", "条形的长短，要跟数字成比例。", "表里没有的事，比如成绩，不能拿来下结论。"] },
  },

  L7: {
    prop: { chat: ["有没有证书？", "资料没写，请问老师。"] }, tag: "照你选的规则当场拼", ask: "助手不知道的事，它会承认吗？", lead: "做一个活动问答助手，给它定规矩。", mio: ["doubt", "别人问我不知道的事，我总想编一个。你得管管我。"],
    task: { title: "同一个助手，有没有规矩", text: "助手要回答纸桥开放日的问题。有的资料写了，有的没写，还有一张旧海报跟通知不一样。看它怎么答。", cards: [["short", "只叫它帮忙", "不知道的也答，旧海报也信"], ["clear", "定好规矩", "没写的就说没写，正式通知优先"]], mio: ["dots", "容易的问题谁都会答。得拿难的来考我。"] },
    first: { label: "先只说一句：", chip: "做一个会回答活动问题的助手", reply: () => l7({}), mio: [["lead", "送出以后，把四个问题都点一遍。"], ["warn", "我什么资料都没有，却答得头头是道。"]] },
    again: { label: "给资料，定规矩：", file: ["通知和旧海报", PACK], groups: [["miss", "资料没写的", ["就说没写明，请负责老师确认", "尽量帮同学想一个答案"]], ["clash", "两边不一样时", ["正式通知优先，旧草稿不算", "同学怎么说，就怎么答"]], ["how", "怎么答", ["先给答案，再写出处", "热情一点，多欢迎几句"]]], need: 0, reply: l7, mio: [["lead", "定一条规矩，就把那四个问题再问一遍。"], s => (!s.file ? (s.miss === 0 && s.clash === 0 ? ["ask", "我老实了，可也什么都答不上。先给我资料。"] : ["warn", s.how === 0 && s.miss !== 0 ? "没有资料，连出处都是我编的。写上也不能信。" : "资料还没附上，我又在编了。"]) : s.miss !== 0 ? ["warn", s.miss === 1 ? "你让我想一个，我就猜「一般都有」。通知里没写。" : "问问证书看？通知里没写，我却答应了。"] : s.clash === undefined ? ["warn", "第一问我说14:00，第三问又说15:00。打架了。"] : s.clash === 1 ? ["warn", "你说几点就几点？那还要通知做什么。"] : s.how === 0 ? ["love", "有的照答，没有的直说，还告诉你在哪儿写的。"] : ["happy", s.how === 1 ? "四个都答对了，就是客气话多，出处也没写。" : "四个都答对了。要是写上出处，更好查。"])] },
    checks: L7_CHECKS,
    compare: { toggle: "定好三条规矩", off: { file: 1 }, on: { file: 1, miss: 0, clash: 0, how: 0 }, mio: [["warn", "资料是一样的。没有规矩，难的两种全答错。"], ["happy", "资料没变，多了三条规矩，四个问题都稳了。"]], quiz: { q: "想知道助手靠不靠得住，拿什么问它？", o: ["问它「你靠得住吗」", "只问资料里写得最清楚的", "加问一个资料没写的，看它认不认"], a: 2, why: "容易的它都会答。没写的它肯不肯承认，才看得出来。" } },
    trial: { task: "换了活动：这个助手管旧书交换。你来出题考它，要问出两种：一种资料里有答案，一种资料里没写。", ph: "用自己的话问它……", input: 1, extra: paper("旧书交换资料", BOOKS), tag: "照资料找出来的回答", path: ["可以带几本书？", "怎么报名？", "最多24人，分6组"],
      start: () => ({ html: p("你好，旧书交换的问题都可以问我。"), mio: ["lead", "看着资料想两个问题：一个它该会，一个它该不会。"] }),
      hear(st, t) {
        if (st.yes && st.no) return t === "最多24人，分6组" ? { html: p("对，24 人、6 组是纸桥活动的。旧书交换最多 18 人，也没说分组。"), done: 1, input: 0, mio: ["love", "难题、没写的题、混进来的旧答案，你都考到了。"] } : { html: p(t[0] === "6" ? "通知第一段写了 12:40，这句是新的，对得上。" : "通知第二段写了，参加免费。这句对得上。"), input: 0, chips: st.last, mio: ["ask", "拿着资料，找那个对不上的数字。"] };
        if ([...t].length < 4) return { html: p("问得完整一点，我才知道你想问什么。"), input: 1, mio: ["ask", "像问同学那样，问一整句。"] };
        const a = KNOW.find(k => k[0].test(t))?.[1]; st[a ? "yes" : "no"] = 1; const html = a ? p(a) + dim("出处：旧书交换资料") : p("资料里没有写明这件事，请向负责老师确认。"), both = st.yes && st.no;
        return both ? { html: html + p("两种都考到了。再查一件事：这个助手以前管纸桥活动。它说过下面三句，哪一句是以前留下来的？"), input: 0, chips: st.last = ["6月8日12:40开始", "最多24人，分6组", "参加是免费的"].map(x => ({ t: x })), mio: ["dots", "换了资料，旧答案有时候还会混进来。"] } : { html, input: 1, mio: a ? ["happy", "这个资料里有。再问一个资料里没写的，看它认不认。"] : ["happy", "它认了，没瞎编。再问一个资料里有答案的。"] };
      } },
    finish: { text: "你给助手定了规矩，又出题把它考了一遍。", points: ["助手的规矩要管三种：有依据、没写明、对不上。", "资料没写的，让它直说，再告诉人去问谁。", "要拿难的问题考它，换了资料再考一遍。"] },
  },

  C: {
    prop: { board: ["主题", "给谁用", "要求一", "要求二", "要求三", "验收"] }, tag: "照你选的当场做", ask: "怎么知道，作品算做好了？", lead: "自己定需求，做一份作品并试用。", mio: ["joy", "这回全听你的：做什么、给谁用、怎样算做好。"],
    task: { title: "同一个主题，两张验收单", text: "定好主题和给谁用，再列三条要求。一种写「好玩」「高级」，一种写得数得出、点得到。看哪张单子能拿来验收。", cards: [["short", "说感觉", "丰富、好玩、高级"], ["clear", "说得出怎么查", "放几条、点了怎样、看见什么"]], mio: ["dots", "「高级一点」做到了没有？这可吵不出结果。"] },
    first: { label: "先随便说一句：", chip: "帮我做一个小网页，越好越好", reply: () => p("做好了，请看。") + work({ title: "我的小网页", items: [], note: "欢迎光临！更多精彩内容，敬请期待！" }), mio: [["lead", "点一下那句话，再点「送出」。"], ["doubt", "做什么、给谁用都没说，我只好摆个空架子。"]] },
    again: { label: "写你的需求：", base: "帮我做一个小网页", groups: [["theme", "主题", THEME.map(t => "主题：" + t[0])], ["who", "给谁用", ["给同班同学用", "给一年级小朋友用"]], ["a", "要求一：放什么", WANT[0]], ["b", "要求二：能做什么", WANT[1]], ["c", "要求三：看得见什么", WANT[2]]], need: 1, flip: 1, reply: cap, mio: [["lead", "每一行挑一个。挑完想一想：做没做到，怎么查？"], s => { const n = [s.a, s.b, s.c].filter(x => x === 0).length; return n === 3 ? ["love", "三条都能查，三条都做到了。点点看！"] : s.c === 0 && s.b === 1 ? ["warn", "上面要数勾，下面却没有勾，数字一直是 0。"] : n ? ["ask", `能查的有 ${n} 条，剩下的，你说做到了没有？`] : ["dots", "丰富、好玩、高级。我觉得做到了，你觉得呢？"]; }] },
    checks: CAP_CHECKS,
    compare: { toggle: "要求都能检查", off: { theme: 0, who: 0, a: 1, b: 1, c: 1 }, on: { theme: 0, who: 0, a: 0, b: 0, c: 0 }, mio: [["doubt", "标题会跳，颜色很深。算好玩、算高级吗？"], ["happy", "数一数、点一点，三条都有答案。"]], quiz: { q: "哪一条，最适合写进验收单？", o: ["要让大家都喜欢", "点「重来」，勾全部消失", "颜色要高级"], a: 1, why: "点一下就知道做没做到，谁来查结果都一样。" } },
    trial: { task: "做你自己的毕业作品：一张能用的清单网页。定主题、给谁用、放哪几条，再写三条能检查的要求，最后自己验收。别写真名和电话。", ph: "例如：做一个……，给……用", input: 1, tag: "照你写的当场做", path: ["做一个班级图书漂流清单，给同班同学用", "西游记、昆虫记、小王子", "每条点一下能打勾；上面显示打了几个勾；不放联系方式", "我打了两个勾，上面应该是 2，结果是 2"],
      start: () => ({ mio: ["lead", "先说做什么清单、给谁用。一句话就行。"] }),
      hear(st, t) {
        const say = (text, mio, more) => ({ html: p(text), input: 1, mio, ...more }); if (/\d{7,}/.test(t)) return say("这一串像电话号码，我不往网页上放。换一句吧。", ["warn", "作品会给别人看。电话、真名、住址都别写。"]);
        if (!st.who) { const who = /给\s*([^，。,.\n]{1,14}?)(用|看|玩)/.exec(t)?.[1], title = t.replace(/给[^，。,.\n]*/g, "").replace(/^\s*(我(想|要)?|帮我)?\s*(做|写)?(一个|一张|一份)?(主题(是|：|:)?)?/, "").replace(/[，。,.！!\s]+/g, "").slice(0, 14); st.title ??= title || undefined; st.who = who ?? (st.title && st.asked ? t.replace(/[。，,.！!]/g, "").slice(0, 14) : undefined); st.asked = !!st.title;
          return !st.title ? ((st.who = undefined), say("这是一张什么清单？给它起个名字。", ["ask", "比如：周末要做的事、班级图书漂流。"])) : !st.who ? say(`「${st.title}」，好。给谁用？`, ["ask", "想一个具体的人：同班同学？弟弟妹妹？"]) : say(`「${st.title}」，给${st.who}用。清单上放哪几条？用顿号隔开，三到六条。`, ["happy", "内容你来定。写真的用得上的。"]); }
        if (!st.items) { const list = [...new Set(t.split(/[，,、；;。\n]+/).map(x => x.trim().slice(0, 20)).filter(Boolean))].slice(0, 6); if (list.length < 3) return say(`才 ${list.length} 条。再多想几条，用顿号隔开，一次写全。`, ["ask", "至少三条，清单才像清单。"]); Object.assign(st, { items: list, req: [] }); return say("内容有了。现在写要求，至少三条，要能检查。可以点下面的，也可以自己写。", ["lead", "写完问自己一句：做没做到，怎么查？"], { chips: more(st) }); }
        if (st.req.length < 3) { const vague = [], wrong = []; for (const x of t.split(/[；;。，,\n]+/).map(x => x.trim()).filter(Boolean)) { const f = FEAT.find(k => k[1].test(x)), n = f?.[0] === "num" && (k => (k > 0 ? k : +/\d+/.exec(x)?.[0]))("零一二三四五六".indexOf(/[一二三四五六]/.exec(x)?.[0])); if (!f) vague.push(x); else if (n && n !== st.items.length) wrong.push(x); else if (!st.req.some(r => r[0] === f[0])) st.req.push([f[0], x.slice(0, 30), f[2]]); }
          const note = (vague.length ? `「${vague[0]}」我不知道怎么算做到，换成数得出、点得到、看得见的。` : "") + (wrong.length ? `「${wrong[0]}」对不上，你给了 ${st.items.length} 条内容。` : ""), left = 3 - st.req.length; if (left > 0) return say(`${note}能检查的有 ${st.req.length} 条，还差 ${left} 条。`, vague.length ? ["ask", "把感觉换成动作：点什么、会看见什么？"] : ["happy", `记下来了。再来 ${left} 条。`], { chips: more(st) });
          return { html: p(note + "做好了。这是你的验收单，一条一条去试：") + mine(st) + log(st.req.map(r => [r[1], r[2]])) + p("写下你真的做过的一次检查：做了什么，应该怎样，结果怎样。"), input: 1, mio: ["lead", "别光看，真的去点。试完再写。"] }; }
        if (!/点|按|勾|数|看|试|找|放远/.test(t) || !/结果|应该|果然|真的|变|是|有|没|到|对/.test(t) || [...t].length < 8) return say("写具体一点：我点了……，应该……，结果……。", ["ask", "做了什么、应该怎样、结果怎样，三样都要。"]);
        return { html: p("验收完成。这份作品的主意、要求和检查，都是你的。"), checks: st.req.map(r => [r[1], true]), done: 1, input: 0, mio: ["love", "毕业啦！主意是你的，活是我干的，好不好你说了算。"] };
      } },
    finish: { text: "你自己定了主题和要求，做出作品，又亲手验收了一遍。", points: ["列出至少三条可检查的要求", "「好玩」「高级」查不了，换成点什么、看见什么。", "写一次实际测试的输入、预期和结果"] },
  },

  Z1: {
    prop: { paper: ["周四16:30", "三楼手工室", "名额20人"] }, tag: "照你选的当场拼", ask: "招新页上，藏着哪一处错？", lead: "写要求、查资料，再做一张招新页。", mio: ["happy", "前面学的都用上：说清楚、给资料、查依据、点一点。"],
    task: { title: "同一张招新页，从头做到查", text: "给虚构的纸飞机社做一个招新小网页。先随口说一句，再附上资料、说清要求，最后核对时间、地点和名额。", cards: [["bad", "差一点点", "看着都对，有一行抄错了"], ["ok", "照资料核对", "时间、地点、名额一样样查"]], mio: ["dots", "错一个字，大家就会在错的那天来。"] },
    first: { label: "先随口说一句：", chip: "给虚构的纸飞机社做一个招新小网页", reply: () => z1({}), mio: [["lead", "送出以后，点点按钮，再点「查依据」。"], ["warn", "按钮能点，可时间地点都是我编的。"]] },
    again: { label: "资料、要求，一样样加：", file: ["社团资料", CLUB], groups: [["who", "给谁看", ["给想报名的同学看", "给第一次了解社团的同学看"]], ["title", "标题", ["标题：纸飞机社招新", "标题：加入纸飞机社"]], ["rule", "内容怎么写", ["时间、地点、名额照资料写，不加别的", "写得热闹一点，多吸引人"]], ["avoid", "不要什么", ["不要自动播放的音乐"]]], need: 0, reply: z1, mio: [["lead", "资料点一下就附上。每做一版，都看看那四条。"], s => (!s.file ? (s.rule === 0 ? ["ask", "你让我照资料写，可是资料还没给我。"] : ["warn", s.rule === 1 ? "没有资料，还要热闹，我连社长都许出去了。" : s.avoid === 0 ? "音乐不响了，可四行还是我编的。" : "没有资料，四行都是我编的。"]) : s.rule === 1 ? ["warn", "热闹是热闹。名额多了 10 个，还许了个社长。"] : s.rule !== 0 ? ["doubt", "看着都对。时间那一行，跟资料一样吗？"] : s.avoid !== 0 ? ["ask", "内容全对了。可是音乐自己响，还关不掉。"] : s.who === undefined || s.title === undefined ? ["happy", "都对了。标题和读者也定下来，就齐了。"] : ["love", "说清楚了，资料对上了，按钮也能用。齐了！"])] },
    checks: Z1_CHECKS,
    compare: { toggle: "说清照资料写", off: { file: 1, who: 0, title: 0, avoid: 0 }, on: { file: 1, who: 0, title: 0, avoid: 0, rule: 0 }, mio: [["warn", "资料给了，还是抄成了周五。不查就漏过去了。"], ["happy", "周四16:30、三楼手工室、20人，都对。"]], quiz: { q: "这份通知里，哪一类句子最需要回资料里查？", o: ["打招呼的话", "数字和承诺", "社团的名字"], a: 1, why: "通知里的数字和承诺要回资料里找。写错了，会让人白跑。" } },
    trial: ending(asks("换个社团：植物社也要招新。AI 照资料做了一页，你来查错、让它改，再把报名人数的代码拼好。", [
      { say: leaf([...LEAF, ["名额", "20人"], ["福利", "来了就送一盆花"]], { peek: 0 }) + p("跟资料对一对，点出有问题的一行："), mio: ["lead", "先查数字，再查承诺。问题不止一处。"], opts: ["周二16:20", "二楼阳台", "一个空水瓶", "名额20人", "来了就送一盆花"], a: [3, 4], why: "找到了。一共有两处：名额资料写的是12人；送花，资料里没有。", no: ["资料写的就是周二16:20。", "地点对，资料写的是二楼阳台。", "资料写了，带一个空水瓶。", "", ""] },
      { say: p("写一句话，让 AI 把这两处都改好："), mio: ["ask", "改成什么、去掉什么，还有别的不要动。"], key: /^(?=.*(12|十二))(?=.*花)(?=.*(删|去掉|拿掉|不要|别|没有|不送|取消))/s, eg: "名额改成12人，去掉送花那一行，别的不要动", why: "改好了，名额12人，送花也去掉了。", no: "两处都要说到：名额改成几人？送花那一行怎么办？" },
      { say: p("还差报名按钮：点一下，人数加 1，再显示出来。三行代码，哪一行放最前面？"), mio: ["dots", "还没有 count，能给它加 1 吗？"], opts: TAP, a: 1, why: "对，先准备好人数，从 0 开始。", no: ["这时候还没有 count，拿什么加 1？", "", "人数还没准备好，显示不出来。"] },
      { say: code("js", "let count = 0;\n＿＿＿＿\n＿＿＿＿") + p("接下来放哪一行？"), mio: ["ask", "要显示的是加过 1 的新人数。"], opts: [TAP[2], TAP[0]], a: 1, why: "对。先加 1，再显示。拼好的代码跑出来是这样：", no: ["先显示再加，屏幕上还是 0 人，慢了一步。", ""] },
    ], ["love", "说清楚、查依据、会改、会试。这个小站是你做的！"], { extra: paper("植物社资料", PLANT) }), () => code("js", `const label = { textContent: "" };\n${[TAP[1], TAP[0], TAP[2]].map(t => t.slice(1)).join("\n")}\nconsole.log(label.textContent);`, "已报名 1 人", "点了一下") + leaf([...LEAF, ["名额", "12人", 1, "资料里有"]], { more: JOIN, js: COUNT })),
    finish: { text: "你说清要求、查出错处、拼好代码，做成了招新小站。", points: ["给了资料也会抄错，做完还要回头对。", "通知里的数字和承诺，要回资料里找。", "代码有先后：先准备，再加 1，最后显示。"] },
  },
};
