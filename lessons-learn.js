// AI 是怎么学会的：数学、神经元、下山、卷积、词语地图、注意力
import { p, dim, table, asks, cells, page, esc } from "./kit.js";

// ---------- U9 一个神经元 ----------
// inputs：[线索, 有多少, 权重]。总分超过门槛才亮，刚好等于不亮
const neuron = (inputs, gate = 4) => { const sum = inputs.reduce((n, [, v, w]) => n + v * w, 0), on = sum > gate; return table(["线索", "有多少", "权重", "加几分"], inputs.map(([t, v, w]) => [t, v, w, v * w])) + `<svg viewBox="0 0 320 84" style="width:min(100%,380px)" role="img" aria-label="总分 ${sum}，${on ? "亮了" : "没亮"}"><rect x="2" y="34" width="210" height="16" rx="8" fill="#ebebf3"/><rect x="2" y="34" width="${Math.max(0, Math.min(210, sum * 26))}" height="16" rx="8" fill="${on ? "#fdb644" : "#5149d3"}"/><path d="M${gate * 26 + 2} 24v36" stroke="#a8480c" stroke-width="3" stroke-dasharray="5 3"/><text x="${gate * 26 + 2}" y="76" font-size="13" text-anchor="middle" fill="#a8480c">门槛 ${gate}</text><text x="2" y="24" font-size="15" font-weight="700" fill="#26262e">总分 ${sum}</text><circle cx="264" cy="36" r="24" fill="${on ? "#fdb644" : "#d5d5de"}"/>${on ? '<circle cx="264" cy="36" r="32" fill="none" stroke="#fdb644" stroke-width="3" stroke-dasharray="6 9"/>' : ""}<rect x="254" y="58" width="20" height="10" rx="3" fill="#64646f"/></svg>` + p(on ? `${sum} 分，超过 ${gate}，浇水开关亮了。` : `${sum} 分，没有超过 ${gate}，开关不亮。`); };
const u9 = s => neuron([["土有多干", [1, 2, 3][s.dry ?? 1], [1, 2][s.w ?? 0]], ["太阳有多晒", [1, 2][s.sun ?? 0], 1], ...(s.rain === 0 ? [["雨下得有多大", 1, -1]] : [])]);

// ---------- 自己画的图 ----------
// pic：放在回答里，跟着屏幕缩小。w h 是画布大小，label 读给看不见图的人听
export const pic = (w, h, label, inner) => `<svg viewBox="0 0 ${w} ${h}" style="display:block;width:min(100%,380px);margin:10px 0" role="img" aria-label="${esc(label)}">${inner}</svg>`;
// poster：开场插图，把同样的图放进一张白卡片
export const poster = (w, h, inner) => ({ svg: `<rect x="326" y="62" width="246" height="206" rx="14" fill="#fff"/><svg x="336" y="70" width="226" height="190" viewBox="0 0 ${w} ${h}">${inner}</svg>` });
export const mix = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join(""); // 两种颜色按比例调
const words = (x, y, t, size = 14, fill = "#26262e", at = "middle") => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="${at}" fill="${fill}">${esc(t)}</text>`;
const tone = v => `${mix("#23223d", "#ffe9a8", v / 9)};color:${v < 5 ? "#fff" : "#26262e"}`; // 0 最暗，9 最亮；字的颜色跟着换
const tiles = (rows, paint, u = 26) => rows.map((r, y) => r.map((v, x) => `<rect x="${x * u}" y="${y * u}" width="${u - 2}" height="${u - 2}" rx="3" fill="${paint(v).split(";")[0]}"/>`).join("")).join("");

// ---------- U8 图和字都是数字 ----------
const GEM = ["00099000", "00999900", "09999990", "99999999", "09999990", "00999900", "00099000", "00000000"].map(r => [...r].map(Number)), EDIT = [[0, 0, 9], [3, 3, 0]];
const gem = s => GEM.map((r, y) => r.map((v, x) => { const e = EDIT[s.cell]; return e && e[0] === y && e[1] === x ? e[2] : v; })), lit = s => gem(s).flat().filter(v => v === 9).length;
const u8 = s => { const e = EDIT[s.cell], g = gem(s), name = e && `第${e[0] + 1}行第${e[1] + 1}格`, show = s.calc === 1 ? g.map(r => r.map(v => Math.max(0, v - 4))) : g;
  return cells(show, tone, s.look === 1 ? String : 0) + p(s.look === 1 ? "每格一个数：0 最暗，9 最亮。" + (e ? `${name}从 ${GEM[e[0]][e[1]]} 变成了 ${e[2]}，别的 63 个数没动。` : "一共 64 个数。") : e ? "有一格改过了。找得到吗？" : "这是你看到的样子：一颗小宝石。")
    + (s.calc === 0 ? p(`数了一遍，写着 9 的格子有 ${lit(s)} 个。`) : s.calc === 1 ? p("再把 64 个数都减 4，减到 0 就停。整张图就暗下来了。") : s.calc === 2 ? p("和原图同一个位置相减，得到：") + cells(g.map((r, y) => r.map((v, x) => Math.abs(v - GEM[y][x]))), v => (v ? "#fdb644" : "#f2f2f6"), String) + p(e ? `只有${name}不是 0，改过的就是它。` : "全是 0，两张图一模一样。") : ""); };
// 找不同：两张 5 行 5 列的心，右边有一格 8 变成 7
const HEART = ["08080", "88888", "88888", "08880", "00800"].map(r => [...r].map(Number)), heart = page(`<style>div{display:flex;gap:18px;margin-bottom:12px}section{flex:1;max-width:150px}i{float:left;width:20%;aspect-ratio:1;border:1px solid #fff;display:grid;place-items:center;font:700 14px system-ui}.off i{font-size:0}</style><div id="g" class="off">${["原图", "改过的"].map((t, k) => `<section>${t}<br>${HEART.map((r, y) => r.map((v, x) => { const c = k && y === 2 && x === 3 ? 7 : v; return `<i style="background:${tone(c)}">${c}</i>`; }).join("")).join("")}</section>`).join("")}</div><button id="b">看数字</button><script>b.onclick=()=>{b.textContent=g.classList.toggle("off")?"看数字":"看图"}</script>`, 220, "找不同");

// ---------- U10 下山 ----------
// 山谷是 y = x × x，坡度是 2x。每一步：位置减去 步子 × 坡度
const RATE = [["小步", .1], ["合适", .5], ["来回晃", .8], ["太大", 1.05]], STEPS = [1, 3, 8], FROM = [4, -3], two = v => +v.toFixed(2);
const walk = (x, rate, n) => Array.from({ length: n + 1 }, (_, i) => x * (1 - 2 * rate) ** i), u10path = s => walk(FROM[s.from ?? 0], RATE[s.rate ?? 0][1], STEPS[s.n ?? 0]);
const X = x => +(150 + x * 15.5).toFixed(1), Y = x => +(158 - x * x * 1.75).toFixed(1), VALLEY = `<path d="M${Array.from({ length: 37 }, (_, i) => i / 2 - 9).map(x => `${X(x)} ${Y(x)}`).join("L")}V172H${X(-9)}z" fill="#ece8fb" stroke="#8f88e0" stroke-width="3" stroke-linejoin="round"/>`;
const hill = xs => VALLEY + `<path d="M${xs.map(x => `${X(x)} ${Y(x) - 9}`).join("L")}" fill="none" stroke="#a8480c" stroke-width="1.5" stroke-dasharray="4 3"/>` + xs.map((x, i) => `<circle cx="${X(x)}" cy="${Y(x) - 9}" r="${i === xs.length - 1 ? 9 : 5}" fill="${i === xs.length - 1 ? "#fdb644" : i ? "#c9c3f3" : "#fff"}" stroke="${i === xs.length - 1 ? "#a8480c" : "#5149d3"}" stroke-width="2"/>`).join("") + words(150, 190, "谷底 0", 14, "#3d36b0");
const slide = xs => { const a = Math.abs(xs[0]), z = Math.abs(xs.at(-1)); return pic(300, 196, `小球从 ${xs[0]} 走到 ${two(xs.at(-1))}`, hill(xs)) + p(`位置：${xs.map(two).join(" → ")}`) + p(!z ? "正好在谷底。" : z < .1 ? `离谷底只有 ${two(z)}，算是到了。` : z > a ? `离谷底 ${two(z)}，比出发时还远。` : `离谷底还有 ${two(z)}。`); };
const toss = page(`<style>input{width:100%}svg{width:100%;display:block}</style><p>靶子在 5 米。第一次扔到 3 米，差 2 米。</p><label>下一次，按差距的 <b id="k">0.2</b> 倍去改<input id="s" type="range" min="0.2" max="2.2" step="0.2" value="0.2"></label><svg viewBox="0 0 300 70" role="img" aria-label="沙包落在哪里"><path d="M10 50h280" stroke="#8f88e0" stroke-width="4"/><path d="M150 22v36" stroke="#a8480c" stroke-width="4"/><text x="150" y="16" text-anchor="middle" font-size="14" fill="#a8480c">靶子 5 米</text><g id="d"></g></svg><p id="o"></p><button id="b">再扔一次</button> <button id="r">重来</button><script>let a;const draw=()=>{k.textContent=s.value;d.innerHTML=a.map((x,i)=>'<circle cx="'+(10+28*Math.max(0,Math.min(10,x)))+'" cy="50" r="'+(i==a.length-1?9:5)+'" fill="'+(i==a.length-1?"#fdb644":"#c9c3f3")+'" stroke="#5149d3" stroke-width="2"/>').join("");o.textContent="落点："+a.map(x=>+x.toFixed(2)).join(" → ")+" 米";b.disabled=a.length>5;b.style.opacity=b.disabled?.4:1};r.onclick=s.oninput=()=>{a=[3];draw()};b.onclick=()=>{const x=a[a.length-1];a.push(x+s.value*(5-x));draw()};r.onclick()</script>`, 300, "扔沙包");

// ---------- U11 小窗口 ----------
const IMG = [(x, y) => x > 1 && x < 6 && y > 1 && y < 6, x => x === 3 || x === 4, (x, y) => y === 3 || y === 4, () => 1].map(f => Array.from({ length: 8 }, (_, y) => Array.from({ length: 8 }, (_, x) => (f(x, y) ? 9 : 0))));
const KER = [[[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]];
const scan = (img, k) => img.slice(2).map((_, y) => img[0].slice(2).map((_, x) => k.reduce((n, r, j) => r.reduce((m, w, i) => m + w * img[y + j][x + i], n), 0)));
const heat = v => (v < 0 ? `${mix("#ffffff", "#5149d3", -v / 27)};color:${v < -13 ? "#fff" : "#26262e"}` : mix("#f2f2f6", "#fdb644", v / 27)), small = img => `<div style="max-width:180px">${cells(img, tone)}</div>`;
const score = (img, ker) => { const [a, b] = KER.map(k => scan(img, k)); return [a, b, a.map((r, y) => r.map((v, x) => Math.max(Math.abs(v), Math.abs(b[y][x]))))][ker]; };
const swept = (img, ker) => { const m = score(img, ker), n = m.flat().filter(Boolean).length; return cells(m, heat, String) + p(n ? `${m.flat().length} 个位置里，有 ${n} 个不是 0。` : `${m.flat().length} 个位置，全是 0。`); };
const u11 = s => small(IMG[s.img]) + p(s.ker === 2 ? "两个窗口各扫一遍，每个位置留下大的那个分数：" : "小窗口挨个扫过去，每停一次打一个分：") + swept(IMG[s.img], s.ker);
const STOP = Array.from({ length: 6 }, (_, y) => Array(8).fill(y === 3 ? 8 : 1)); // 横着的停止线
const lane = page(`<style>#g{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-width:300px;margin-bottom:8px}#g i{aspect-ratio:1;display:grid;place-items:center;border-radius:3px;font:700 14px system-ui}</style><div id="g"></div><p id="o"></p><button id="l">← 左移</button> <button id="r">右移 →</button><script>let x=0;const v=[1,1,1,1,8,1,1,1],draw=()=>{g.innerHTML=[0,1,2,3,4].map(y=>v.map((n,i)=>'<i style="background:'+(n>4?"#ffe9a8":"#33324f;color:#fff")+(y>0&&y<4&&i>=x&&i<x+3?";outline:3px solid #f08a24":"")+'">'+n+"</i>").join("")).join("");const w=v.slice(x,x+3);o.textContent="盖住第 "+(x+1)+"、"+(x+2)+"、"+(x+3)+" 列。每行 "+w[2]+" - "+w[0]+" = "+(w[2]-w[0])+"，三行一共 "+3*(w[2]-w[0])+" 分"};l.onclick=()=>{x=Math.max(0,x-1);draw()};r.onclick=()=>{x=Math.min(5,x+1);draw()};draw()</script>`, 330, "移动小窗口");

// ---------- U12 词语地图 ----------
const WORDS = "国王 7 8,女王 8 9,男 4 6,女 5 7,王子 6 9,公主 7 10,猫 1 2,小猫 1.5 2.5,狗 2.4 2,小狗 2.9 2.5,兔子 1 3.5,苹果 7 1,梨 7.7 1.5,香蕉 8.5 0.7,西瓜 9 2,开心 1 8,快乐 1.8 8.4,高兴 2.5 8,难过 1 6,伤心 1.8 6.4,跑步 5 2,慢跑 5.5 2.7,游泳 4.5 3.7,骑车 5.8 4".split(",").map(t => t.split(" ").map((v, i) => (i ? +v : v)));
const spot = w => WORDS.find(x => x[0] === w).slice(1), near = ([x, y], skip, n = 3) => WORDS.filter(w => w[0] !== skip).map(w => [w[0], Math.hypot(w[1] - x, w[2] - y)]).sort((a, b) => a[1] - b[1]).slice(0, n), one = v => +v.toFixed(1);
const PX = x => 8 + x * 30, PY = y => 330 - y * 31, dots = (hot, more = "") => more + WORDS.map(([t, x, y]) => words(PX(x), PY(y) + 5, t, hot.includes(t) ? 16 : 13, hot[0] === t ? "#a8480c" : hot.includes(t) ? "#3d36b0" : "#74747f")).join("");
const line = (a, b, more) => `<path d="M${PX(a[0])} ${PY(a[1])}L${PX(b[0])} ${PY(b[1])}" stroke-width="3" fill="none" ${more}/>`, GO = [["国王", "猫", "开心", "苹果"], [["男", "女"], ["猫", "小猫"]]];
const jump = s => { const from = GO[0][s.at ?? 0], [a, b] = GO[1][s.move].map(spot), [x, y] = spot(from), to = [x + b[0] - a[0], y + b[1] - a[1]]; return { from, to, best: near(to, from, 1)[0] }; };
const u12 = s => { const from = GO[0][s.at ?? 0], a = spot(from), tip = s.at === undefined ? p("你没说从哪个词出发，我先用「国王」。") : "";
  if (s.move === undefined) { const n = near(a, from); return pic(300, 336, `词语地图，离${from}最近的是${n[0][0]}`, dots([from, ...n.map(w => w[0])], n.map(w => line(a, spot(w[0]), 'stroke="#fdd08a"')).join(""))) + p(`离「${from}」最近的三个：${n.map(([t, d]) => `${t} ${one(d)}`).join("，")}。`); }
  const { to, best: [t, d] } = jump(s); return tip + pic(300, 336, `从${from}出发，落在${t}附近`, dots([from, t], line(a, to, 'stroke="#fdb644"') + `<circle cx="${PX(to[0])}" cy="${PY(to[1])}" r="17" fill="#fff0cf" stroke="#fdb644" stroke-width="3"/>`)) + p(`${from} (${a.join(", ")}) 走到 (${to.join(", ")})。`) + p(d < .01 ? `这个位置上正好是「${t}」。` : `这个位置上没有词。最近的是「${t}」，差 ${one(d)}。`); };
const drop = page(`<p>点一下地图，把“草莓”放上去。</p><svg viewBox="0 0 300 336" style="width:100%;max-width:340px;display:block;cursor:pointer" role="img" aria-label="词语地图">${dots([])}<g id="m" visibility="hidden"><circle r="7" fill="#e0483e"/><text x="11" y="5" font-size="15" font-weight="700" fill="#b3261e">草莓</text></g></svg><p id="o">还没放</p><script>const w=${JSON.stringify(WORDS)},v=document.querySelector("svg");v.onclick=e=>{const r=v.getBoundingClientRect(),q=(e.clientX-r.left)/r.width*300,u=(e.clientY-r.top)/r.height*336,x=(q-8)/30,y=(330-u)/31;m.setAttribute("visibility","visible");m.setAttribute("transform","translate("+q+" "+u+")");o.textContent="草莓在 ("+x.toFixed(1)+", "+y.toFixed(1)+")，邻居是："+w.map(a=>[a[0],Math.hypot(a[1]-x,a[2]-y)]).sort((a,b)=>a[1]-b[1]).slice(0,3).map(a=>a[0]).join("、")}</script>`, 440, "词语地图");

// ---------- U13 注意力 ----------
// 每句七个词；w[第几个词] 是读这个词时，给七个词各分多少，加起来是 1。都是预先写好的，不是模型算的
const ATT = [
  { say: "小猫追着球跑，它很开心。", t: ["小猫", "追着", "球", "跑", "它", "很", "开心"], w: { 4: [.7, .03, .05, .02, .05, .05, .1], 0: [.3, .1, .1, .1, .1, .1, .2], 6: [.45, .05, .05, .05, .25, .1, .05] } },
  { say: "小猫看见小狗。它很开心。", t: ["小猫", "看见", "小狗", "。", "它", "很", "开心"], w: { 4: [.45, .02, .4, .01, .02, .02, .08], 0: [.3, .1, .1, .1, .1, .1, .2], 6: [.45, .05, .05, .05, .25, .1, .05] } },
  { say: "小猫追着球跑，它很圆。", t: ["小猫", "追着", "球", "跑", "它", "很", "圆"], w: { 4: [.12, .05, .62, .03, .05, .05, .08], 0: [.35, .2, .15, .1, .1, .05, .05], 6: [.05, .03, .5, .02, .25, .1, .05] } }], READ = [4, 0, 6];
const TX = i => 24 + i * 42, arcs = (t, me, w) => { const top = Math.max(...w.filter((_, i) => i !== me)); return t.map((_, i) => (i === me ? "" : `<path d="M${TX(me)} 98Q${(TX(me) + TX(i)) / 2} ${74 - Math.abs(TX(me) - TX(i)) * .52} ${TX(i)} 98" fill="none" stroke="${w[i] === top && top > .2 ? "#fdb644" : "#a9a3ea"}" stroke-width="${+(w[i] * 22).toFixed(1)}"/>`)).join("") + t.map((x, i) => `<g><rect x="${TX(i) - 20}" y="98" width="40" height="46" rx="8" fill="${i === me ? "#5149d3" : "#f1f0fd"}"/>${words(TX(i), 117, x, 15, i === me ? "#fff" : "#26262e")}<text x="${TX(i)}" y="136" font-size="12.500" text-anchor="middle" fill="${i === me ? "#fff" : "#55555f"}">${Math.round(w[i] * 100)}%</text></g>`).join(""); };
const look = (t, me, w) => pic(300, 148, `读“${t[me]}”时，${t.map((x, i) => (i === me ? "" : `${x} ${Math.round(w[i] * 100)}%`)).filter(Boolean).join("，")}`, arcs(t, me, w));
const u13 = s => { const { say, t, w } = ATT[s.sent], me = READ[s.tok], [a, b] = w[me].map((v, i) => [v, i]).filter(x => x[1] !== me).sort((x, y) => y[0] - x[0]); return p(say) + look(t, me, w[me]) + p(`读「${t[me]}」的时候，看得最多的是「${t[a[1]]}」，占 ${Math.round(a[0] * 100)}%。第二是「${t[b[1]]}」，占 ${Math.round(b[0] * 100)}%。`); };
const share = page(`<style>svg{width:100%;max-width:380px;display:block}g{cursor:pointer}</style><p>你来读“她”。点一个词，就给它加 1 分，一共 10 分。</p><svg viewBox="0 0 300 148" role="img" aria-label="给每个词分关注">${arcs(["小禾", "把伞", "借给", "小岚", "。", "她", "道谢"], 5, Array(7).fill(0))}</svg><p id="o">还剩 10 分</p><button id="r">重来</button><script>const g=[...document.querySelectorAll("g")],l=[...document.querySelectorAll("path")];let a;const draw=()=>{g.forEach((e,i)=>e.lastElementChild.textContent=i==5?"":a[i]+" 分");l.forEach((e,i)=>e.setAttribute("stroke-width",a[i<5?i:6]*2));o.textContent="还剩 "+(10-a.reduce((x,y)=>x+y))+" 分"};g.forEach((e,i)=>e.onclick=()=>{if(i!=5&&a.reduce((x,y)=>x+y)<10){a[i]++;draw()}});r.onclick=()=>{a=Array(7).fill(0);draw()};r.onclick()</script>`, 300, "分一分关注");

// ---------- W12 小筛子 ----------
// 每项 [名字, a, b]。ok 是网页里真正在用的规则，rule 是写在页面上的规则，两样对不上就是毛病
const FRUIT = [["夏天的水果", [["西瓜", 9, 2], ["柠檬", 2, 9], ["芒果", 8, 3], ["杨梅", 6, 7], ["李子", 3, 6], ["桃子", 7, 2]]], ["秋天的水果", [["柿子", 9, 1], ["山楂", 3, 9], ["梨", 4, 2], ["石榴", 6, 4], ["青苹果", 6, 7], ["柚子", 5, 6]]]], SWEET = "甜度比酸度大就放进甜，其余放进酸";
const sieve = ({ list, who = "", ok, rule = "没写", count, title = "会分类的小筛子", cols = ["甜度", "酸度"], bins = ["甜", "酸"] }) => page(`<style>body{background:#fef9c3;padding:12px}main{background:#fff;border-radius:16px;padding:12px;max-width:440px;margin:auto}small{color:#a16207;font-weight:700}h1{color:#713f12}.r{background:#fefce8;color:#854d0e;border-radius:8px;padding:6px 10px;font-size:15px}.c{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}section{border-radius:12px;padding:8px;background:#ffe4e6;min-height:90px}section+section{background:#dcfce7}.k{background:#fff;border-radius:8px;padding:4px 8px;margin:6px 0;font-size:14px;line-height:1.45}.k b{display:block;font-size:16px}.k span{display:inline-block;margin-right:6px}.me{outline:3px solid #fdb644}input{width:3em;padding:4px}button{background:#a16207}</style><main>${who ? `<small>给${esc(who)}</small>` : ""}<h1>${esc(title)}</h1><p class="r">规则：${esc(rule)}</p><div class="c">${bins.map(t => `<section><b>${t}</b><div></div><b class="n"></b></section>`).join("")}</div><p>自己出一张：<br>${cols[0]} <input id="a" type="number" min="1" max="9" value="5" aria-label="${cols[0]}"> ${cols[1]} <input id="b" type="number" min="1" max="9" value="5" aria-label="${cols[1]}"></p><button id="go">筛一筛</button></main><script>const s=[...document.querySelectorAll("section")],put=(t,a,b,me)=>{const k=document.createElement("p");k.className=me?"k me":"k";k.innerHTML="<b>"+t+"</b><span>${cols[0]} "+a+"</span> <span>${cols[1]} "+b+"</span>";s[${ok}?0:1].children[1].append(k);${count ? `s.forEach((e,i)=>e.lastChild.textContent=${JSON.stringify(bins)}[i]+"："+e.querySelectorAll(".k").length+" 个")` : ""}};${JSON.stringify(list)}.forEach(x=>put(...x));go.onclick=()=>{document.querySelector(".me")?.remove();put("你出的卡",+a.value,+b.value,1)}</script>`, 470, title);
const w12 = s => { const [name, list] = FRUIT[s.set ?? 0]; return p(s.set === undefined ? "你没说哪六种水果，我先挑了夏天的。六张卡都放好了。" : `${name}，六张卡都放好了。`) + sieve({ list, who: ["自然观察小组", "四年级的小伙伴"][s.who], ok: s.rule === 0 ? "a>b" : "a>5", rule: [SWEET, "看着甜的放进甜"][s.rule], count: s.count === 0 }); };
const FLOAT = { title: "浮还是沉", list: [["塑料瓶", 9, 2], ["石头", 4, 9], ["铁钉", 1, 2], ["木块", 8, 6], ["泡沫板", 8, 1], ["铁锁", 1, 6]], cols: ["托力", "重量"], bins: ["浮", "沉"], rule: "托力比重量大就放进浮，其余放进沉", who: "科学社" };

export default {
  U9: {
    prop: { bars: [["土有多干", .66], ["太阳有多晒", .33], ["雨下得多大", .2]] }, tag: "当场算出来的", ask: "一个小开关，怎么决定亮不亮？", lead: "拨一拨线索，试着点亮开关。", mio: ["happy", "我的脑子里有好多这样的小开关。今天只看一个。"],
    task: { title: "同样的线索，换一换轻重", text: "神经元可以先想成一个打分小开关：每条线索有多少，乘上它的权重，加起来超过门槛就亮。", cards: [["one", "改线索", "土更干了，分数就更高"], ["many", "改权重", "线索没变，只是更看重它"]], mio: ["dots", "线索一个没变，开关也会变亮吗？"] },
    first: { label: "先给它这些线索：", chip: "土有多干是 2，太阳有多晒是 1，都乘 1，门槛是 4", reply: () => u9({}), mio: [["lead", "先心算一下总分，再送出。"], ["normal", "2 加 1 是 3，还没超过门槛 4，所以不亮。"]] },
    again: { label: "拨一拨，再看亮不亮：", base: "换一组线索和权重", groups: [["dry", "土有多干", ["土有多干：1", "土有多干：2", "土有多干：3"]], ["sun", "太阳有多晒", ["太阳有多晒：1", "太阳有多晒：2"]], ["w", "「土有多干」的权重", ["土的权重：1", "土的权重：2"]], ["rain", "再加一条", ["雨下得有多大：1，权重是 -1"]]], need: 0, reply: u9, mio: [["lead", "想让它亮，你会先拨哪一个？"], s => { const v = ([1, 2, 3][s.dry ?? 1]) * [1, 2][s.w ?? 0] + [1, 2][s.sun ?? 0] - (s.rain === 0 ? 1 : 0); return v > 4 ? ["love", `亮了！总分是 ${v}。试试还有没有别的办法点亮它。`] : v === 4 ? ["ask", "刚好 4 分。碰到门槛还不算，要超过才亮。"] : ["dots", `才 ${v} 分。还差一点，再拨一个。`]; }] },
    compare: { toggle: "更看重「土有多干」", off: { dry: 1, sun: 0, w: 0 }, on: { dry: 1, sun: 0, w: 1 }, mio: [["normal", "土的权重是 1，总分 3，不亮。"], ["love", "土还是那么干，只是更看重它，就亮了。"]], quiz: { q: "输入没变，判断却可能改变，原因是什么？", o: ["权重改变了各条线索的影响", "小开关猜到了你的心情", "输入没变，结果就绝不可能变"], a: 0, why: "权重像一票能顶几票。同样的线索，更看重它，总分就变了。" } },
    trial: asks("自己设计一个实验：门槛固定为 4，太阳保持是 1。让浇水开关一次亮，一次不亮，再说出原因。", [
      { say: p("先让它不亮。选一组：") + dim("太阳：1，权重 1。门槛：4"), mio: ["lead", "先算总分。刚好 4 分也不亮哦。"], opts: ["土 3，权重 2", "土 3，权重 1", "土 4，权重 1"], a: 1, why: "对。3 × 1 + 1 = 4，刚好碰到门槛，没有超过，不亮。", no: ["3 × 2 + 1 = 7，超过 4，亮了。", "", "4 × 1 + 1 = 5，超过 4，亮了。"] },
      { say: neuron([["土有多干", 3, 1], ["太阳有多晒", 1, 1]]) + p("土还是 3。现在只改一处，让它亮："), mio: ["ask", "线索都不动，还能改什么？"], opts: ["土的权重改成 2", "土的权重改成 -1", "什么都不改，再试一次"], a: 0, why: "亮了。3 × 2 + 1 = 7。", no: ["", "负的权重会减分，总分变成 -2，更不会亮。", "没改就是同一个算式，算多少遍都是 4。"] },
      { say: neuron([["土有多干", 3, 2], ["太阳有多晒", 1, 1]]) + p("为什么这次亮了？用自己的话写一句。"), mio: ["dots", "土没变，太阳没变。变的是什么？"], key: /权重|重要|看重|影响|乘|总分|超过|门槛|分/, eg: "因为土的权重变大了，总分超过了门槛", why: "说得对：权重变大，土这条线索加的分就多，总分超过了门槛。", no: "想想刚才改了哪个数，它怎么让总分变多的？" },
    ], ["love", "你会调小开关了！很多很多个连起来，就是我的脑子。"]),
    finish: { text: "你调了线索和权重，让一个小开关亮了又灭。", points: ["总分超过门槛，小开关才亮。", "调高重要程度，那条线索更能影响结果。", "一个神经元会给线索打分，再按门槛做一次小判断。"] },
  },
  U8: {
    prop: poster(206, 206, tiles(GEM, tone)), tag: "当场算出来的", ask: "一张图，怎么变成一堆数字？", lead: "点一格改明暗，看看数字怎么变。", mio: ["happy", "你看见一颗小宝石，我看见 64 个数。换到我这边来看看。"],
    task: { title: "同一张小图，两种看法", text: "像素是图片里的一个小格，就像拼豆画里的一颗豆子。每格有多亮，用一个数字记下来。", cards: [["pic", "看图", "你一眼就看出是什么"], ["code", "看数字", "电脑用它来算、来比"]], mio: ["dots", "只改一个数，图会变多少？"] },
    first: { label: "先给我一张小图：", chip: "把这张小图拿给 AI 看", reply: () => u8({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["dots", "你看着像宝石。可我不会「看着像」，我得先要数字。"]] },
    again: { label: "动手改一改、算一算：", base: "还是这张小图", groups: [["look", "怎么看", ["看图", "看数字"]], ["cell", "改哪一格", ["第1行第1格从0调到9", "第4行第4格从9调到0"]], ["calc", "让它算一算", ["数一数亮的格子有几个", "整张调暗，每个数减 4", "跟原图相减，找找哪里不同"]]], need: 0, reply: u8,
      mio: [["lead", "先点「看数字」，再改一格看看。"], s => (s.calc === 2 ? (s.cell >= 0 ? ["love", "不用盯着图找。减一减，不是 0 的就是改过的。"] : ["normal", "一格也没改，减出来当然全是 0。改一格再减。"]) : s.calc === 1 ? ["happy", "整张变暗，就是 64 道减法。这个我很快。"] : s.calc === 0 ? ["happy", lit(s) === 32 ? "32 个。看着发亮的地方，就是写着 9 的格子。" : `${lit(s)} 个。原图是 32 个，${lit(s) > 32 ? "多" : "少"}了 1 个。`] : s.look === 1 ? (s.cell >= 0 ? ["normal", "只有那一个数变了，它周围的数一个都没动。"] : ["normal", "我眼里的图就是这样，8 行 8 列的数。"]) : s.cell >= 0 ? ["ask", "图上看得出哪格变了。变了多少呢？点「看数字」。"] : ["dots", "还是原来那张图。换成「看数字」试试。"])] },
    compare: { toggle: "第1行第1格从0调到9", off: { look: 1 }, on: { look: 1, cell: 0 }, mio: [["normal", "没改的时候，左上角是 0。"], ["happy", "左上角变成 9，亮了。别的 63 个数还是老样子。"]], quiz: { q: "你把一个格子改亮后，其他格子没变。这说明什么？", o: ["图片只能整张一起改", "每个格子都能用自己的数字记录", "数字只能用来数格子"], a: 1, why: "一格一个数，改哪个数，就只有哪一格变。" } },
    trial: asks("换个情境：玩一次找不同。先用眼睛找，再用数字找。最后让电脑比一比两个词。", [
      { say: p("右边那张，有一格改了一点点。眼睛找不到，就点「看数字」。") + heart + p("改的是哪一格？"), mio: ["lead", "先用眼睛找十秒，再看数字。"], opts: ["第2行第4格", "第4行第3格", "第3行第4格"], a: 2, why: "对，8 变成了 7。差这么一点，眼睛很难看出来，数字一比就知道。", no: ["第2行第4格两边都是 8。往下一行看看。", "第4行第3格两边都是 8。往上一行看看。", ""] },
      { say: p("字也能编号，就像每位同学有学号。电脑里的编号是这样的：") + table(["字", "编号"], [..."小猫狗"].map(c => [c, c.codePointAt()])) + p("“小猫”和“小狗”，电脑怎么看出是两个词？"), mio: ["ask", "把两个词都换成编号，再一个一个比。"], opts: ["第一个编号一样，第二个不一样", "狗的编号小，所以狗没有猫重要", "要先看过猫和狗的照片才行"], a: 0, why: "对。“小”都是 23567，后面一个是 29483，一个是 29399，不相等就是不同的字。", no: ["", "编号只用来区分，像学号一样，大小不代表重要。", "比编号不用照片，两个数不相等就够了。"] },
      { say: p("写下一个格子的变化，再说说数字和亮度有什么联系。"), mio: ["dots", "想想那颗心，8 变成 7 的那格，亮了还是暗了？"], key: /(大|高|9|加|多)[^。；]*亮|(小|低|0|7|减|少)[^。；]*(暗|黑)|亮[^。；]*(大|高)|(暗|黑)[^。；]*(小|低)/, eg: "第3行第4格从8变成7，暗了一点，数字越大越亮", why: "说清楚了：数字大就亮，数字小就暗，每格各记各的。", no: "还差一半：数字变大或变小的时候，那一格是变亮还是变暗？" },
    ], ["love", "图和字都换成了数字，我就能算、能比了。"]),
    finish: { text: "你改了格子里的数字，还用减法找出了眼睛看不出的变化。", points: ["图片的每格都能记成一个数字。", "文字也能用编号来计算和比较。", "图片和文字都能变成数字，AI 会对这些数字做计算。"] },
  },

  U10: {
    prop: poster(300, 196, hill(walk(8, .22, 3))), tag: "当场算出来的", ask: "小球闭着眼，怎么走到谷底？", lead: "换几种步子，看看小球走到哪。", mio: ["happy", "我学东西，就像这颗小球下山：错得越少，站得越低。"],
    task: { title: "往低处走，一步迈多大？", text: "训练是不断调整，让模型错得更少，像沿山坡往低处走。小球看得到脚下往哪边斜，看不到整座山。", cards: [["one", "步子小", "稳，可是要走很多步"], ["many", "步子大", "快，也可能迈过了头"]], mio: ["dots", "步子越大，是不是越快到？先猜一个。"] },
    first: { label: "先走一小步：", chip: "从 4 出发，用小步走 1 步", reply: () => slide(u10path({})), mio: [["lead", "点一下那句话，再点「送出」。"], ["normal", "往低处挪了一点点，从 4 到 3.2。方向对，还远着呢。"]] },
    again: { label: "三样都选好，看它走到哪：", base: "让小球下山", groups: [["from", "从哪边出发", ["从右边的 4 出发", "从左边的 -3 出发"]], ["rate", "步子大小", ["小步：0.1", "合适：0.5", "来回晃：0.8", "太大：1.05"]], ["n", "走几步", ["走 1 步", "走 3 步", "走 8 步"]]], need: 1, reply: s => slide(u10path(s)),
      mio: [["lead", "每行挑一个。想看它跑飞，就选「太大」走 8 步。"], s => [s.n === 2 ? ["normal", "走了 8 步还差一点。慢，可是一直在往下。"] : ["dots", "每步都往下，就是太小。多走几步看看。"], ["love", s.n ? "第一步就到了，后面再走也还在谷底。" : "这个谷，这样一步正好到底。别的谷就不一定了。"], s.n === 2 ? ["happy", "晃来晃去，一次比一次晃得小，最后停在谷底边上。"] : ["ask", "迈过谷底，跑到对面去了。再多走几步呢？"], s.n === 0 ? ["warn", "一步迈到对面，反倒更高了。再走会怎样？"] : ["warn", "越跳越远，停不下来！多走也没用，得改步子。"]][s.rate]] },
    compare: { toggle: "把步子调小", off: { from: 0, rate: 3, n: 2 }, on: { from: 0, rate: 0, n: 2 }, mio: [["warn", "步子太大，走 8 步，比出发的时候还高。"], ["happy", "同样 8 步，小步稳稳往下，就快到了。"]], quiz: { q: "发现小球越跳越远，最值得先试什么？", o: ["再加大步子", "多走就一定会自己变好", "减小步子，重走并比较"], a: 2, why: "每步都迈过头，走得越多越远。先把步子改小，再从同一个地方走一遍比一比。" } },
    trial: asks("换个情境：扔沙包，靶子在 5 米。扔近了就加点力，扔远了就减点力。每次改多少，才能又快又准？", [
      { say: p("把滑杆拉到 2.2，连着扔 4 次。") + toss + p("沙包怎么样了？"), mio: ["lead", "差多少，乘上你选的倍数，就是下一次改多少。"], opts: ["离靶子越来越近", "在靶子两边跳，越来越远", "每次都落在同一个地方"], a: 1, why: "对。差 2 米却改 4.4 米，改过了头，下一次差得更多。", no: ["看看落点：3、7.4、2.12、8.46，离 5 越来越远。", "", "滑杆拉到 2.2 了吗？再点几次「再扔一次」。"] },
      { say: p(`小禾每次只改差距的 0.2 倍，四次落在：${[0, 1, 2, 3].map(i => two(5 - 2 * .8 ** i)).join("、")} 米。她该怎么想？`), mio: ["ask", "看看每一次离 5 米是远了，还是近了。"], opts: ["方向对，就是慢。多扔几次，或者改大一点", "0.2 倍没有用，永远扔不到", "已经到靶子了，不用再改"], a: 0, why: "对。每次都更近，只是一点一点挪。步子小，可能要多走几步。", no: ["", "3 米变成 3.98 米，明明在靠近，只是慢。", "3.98 米离 5 米还差 1 米多，没到。"] },
      { say: p("回到上面的小网页，找一个倍数：再扔 3 次，离靶子就不到 0.2 米。写下你找到的倍数。"), mio: ["dots", "太小太慢，太大跳过头。中间哪个数好？"], key: /(^|[^\d.])(0?\.[68]|1(\.[024])?)(?![\d.])|一倍(?!半)/, eg: "1.2 倍，三次以后只差一点点", why: "找到了。0.6 到 1.4 之间的都行，再小太慢，再大就晃得久。", no: "写一个滑杆上的倍数。扔 3 次试试，看最后落点和 5 差多少，不到 0.2 才行。" },
    ], ["love", "试一下，看差多少，再改。我学东西也是这么一步步来的。"]),
    finish: { text: "你换了几种步子，看着小球走到谷底，也看着它跑飞。", points: ["步子小，可能要多走几步。", "步子太大会滚过谷底，甚至越滚越远。", "训练可以一步步减少错误。"] },
  },

  U11: {
    prop: poster(206, 206, tiles(IMG[0], tone) + '<rect x="24" y="50" width="78" height="78" rx="6" fill="none" stroke="#f08a24" stroke-width="6"/>'), tag: "当场算出来的", ask: "没有眼睛，怎么找到图的边？", lead: "移动小方框，找图里亮暗变化的地方。", mio: ["happy", "我看图不是一眼看完，是拿个小窗口，一块一块扫过去。"],
    task: { title: "换个窗口，找到的不一样", text: "卷积是让小窗口在图上挨个看，每次看三行三列。窗口里有一套打分办法，决定它留意哪种变化。", cards: [["look", "找竖向边缘", "拿右边的数减左边的数"], ["look", "找横向边缘", "拿下面的数减上面的数"]], mio: ["dots", "两边一样亮，减出来是几？"] },
    first: { label: "先停在一个地方看：", chip: "把小窗口停在亮方块的左边", reply: () => `<div style="max-width:240px">${cells(IMG[0].map((r, y) => r.map((v, x) => ({ v, on: x < 3 && y > 1 && y < 5 }))), c => tone(c.v) + (c.on ? ";outline:3px solid #f08a24" : ""), c => c.v)}</div>` + p("橙框里每行都是 0、0、9。右边减左边：9 - 0 = 9。\n三行加起来，这里打 27 分。"), mio: [["lead", "点一下那句话，再点「送出」。"], ["normal", "左边暗，右边亮，差得多，分数就高。这里有一条边。"]] },
    again: { label: "挑一个窗口，扫一张图：", base: "从左上角扫到右下角", groups: [["ker", "用哪个窗口", ["找竖向边缘", "找横向边缘", "两个窗口都用"]], ["img", "扫哪张图", ["亮方块", "一条竖线", "一条横线", "全都一样亮"]]], need: 1, reply: u11,
      mio: [["lead", "两行各挑一个。「全都一样亮」那张也扫一扫。"], ({ ker, img }) => (img === 3 ? ["dots", "哪儿都一样亮，减出来全是 0。换哪个窗口都一样。"] : ker === 2 ? (img ? ["normal", "这张图只有一个方向的边，全靠其中一个窗口找到。"] : ["love", "左右的边、上下的边拼到一起，方块的轮廓出来了！"]) : img && ker !== img - 1 ? ["ask", `${img === 1 ? "竖线上下一样亮，找横向" : "横线左右一样亮，找竖向"}边缘的窗口看不见它。换一个窗口？`] : ker ? ["happy", "橙色是下面更亮，蓝色是上面更亮。上下两条边找到了。"] : ["happy", "橙色是右边更亮，蓝色是左边更亮。左右两条边找到了。"])] },
    compare: { toggle: "换成找横向边缘", off: { ker: 0, img: 0 }, on: { ker: 1, img: 0 }, mio: [["normal", "找竖向边缘：左右两边分数高，中间是 0。"], ["normal", "图没变，窗口变了：这回是上下两边分数高。"]], quiz: { q: "方框里的格子一样亮。为什么查到的是0？", o: ["没检测到这个方向的亮暗变化", "图里没有数字", "图片一定坏了"], a: 0, why: "一样的数相减就是 0。0 分只说明这个方向上没有亮暗变化。" } },
    trial: asks("换个情境：小车要沿着地上的白线走。镜头里只有明暗格子，你来帮它挑小窗口。", [
      { say: p("8 是白线，1 是地面。推着橙框走一遍。") + lane + p("停在哪里，分数最高？"), mio: ["lead", "点「右移」，盯着下面那行算式。"], opts: ["盖住第 1、2、3 列", "盖住第 3、4、5 列", "盖住第 5、6、7 列"], a: 1, why: "对，21 分。左边是地面，右边是白线，这里是白线的左边缘。", no: ["那里全是地面，1 - 1 = 0，没有变化。", "", "那里是 -21 分：左边亮、右边暗，是白线的右边缘。"] },
      { say: p("前面横着一条停止线。小车还用找竖向边缘的窗口去扫：") + small(STOP) + swept(STOP, 0) + p("全是 0，小车没看见停止线。怎么办？"), mio: ["ask", "停止线明明在那儿。是图不好，还是窗口不对？"], opts: ["把停止线涂得更亮", "把车开慢一点，多扫几遍", "再加一个找横向边缘的窗口"], a: 2, why: "对。每个窗口能留意不同的小线索，要几个一起用。", no: ["再亮也是左右一样亮，减出来还是 0。", "同一个窗口扫一百遍，算式都一样，还是 0。", ""] },
      { say: p("加上找横向边缘的窗口，再扫一遍：") + swept(STOP, 1) + p("那么，一个窗口打 0 分，就说明那里什么都没有吗？写一句你的想法。"), mio: ["dots", "刚才停止线也是 0 分。可它在不在？"], key: /方向|变化|一样亮|别的|另一?个|换|不一定|不是|不能|不说明|看不见|没看见|停止线/, eg: "不一定，只说明这个方向上没有亮暗变化，换个窗口可能就看见了", why: "对。0 分是「这个窗口没发现」，不是「那里没东西」。", no: "想想停止线：第一个窗口给它打了几分？第二个窗口呢？" },
    ], ["love", "很多小窗口一起扫，再把线索拼起来，我就能认东西了。"]),
    finish: { text: "你用两种小窗口扫了同一张图，找到了不同方向的边。", points: ["一个小窗口只找它认识的变化。", "不同的小窗口各找不同的线索。", "小窗口一次看一小块，沿途找线索，再把线索组合起来。"] },
  },

  U12: {
    prop: poster(300, 210, [["国王", 60, 60], ["女王", 128, 34], ["猫", 60, 160], ["小猫", 122, 140], ["苹果", 236, 170], ["梨", 246, 126]].map(([t, x, y], i) => `<rect x="${x - 30}" y="${y - 20}" width="60" height="30" rx="15" fill="${["#ece8fb", "#ffeccd", "#e0f3e4"][i >> 1]}"/>${words(x, y + 2, t, 18, "#3b2a63")}`).join("")), tag: "照课程里的地图当场算", ask: "“国王”和“女王”住得近吗？", lead: "在词语地图上找邻居、试方向。", mio: ["happy", "在我这儿，每个词都有地址。意思有关系的，常常住得近。"],
    task: { title: "看远近，也看方向", text: "词向量是用一串数字表示词，像给词一张地图地址。这里只用两个数，真的模型会用几百上千个。", cards: [["look", "找邻居", "离得近的词，意思常有关系"], ["one", "走方向", "从“男”走到“女”，再从别处照着走"]], mio: ["dots", "从国王出发，照「男到女」的方向走，会碰到谁？"] },
    first: { label: "先看看地图：", chip: "把 24 个词放到地图上", reply: () => pic(300, 336, "词语地图，24 个词", dots([])) + p("每个词有两个数：往右多少，往上多少。国王在 (7, 8)，猫在 (1, 2)。"), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "看出来了吗？水果在右下，小动物在左下，心情在左边。"]] },
    again: { label: "挑一个词，再试试方向：", base: "在词语地图上", groups: [["at", "从哪个词出发", ["国王", "猫", "开心", "苹果"]], ["move", "照一个方向走", ["去掉男，加上女", "去掉猫，加上小猫"]]], need: 0, reply: u12,
      mio: [["lead", "先只挑一个词看邻居，再加一个方向。"], s => { if (s.move === undefined) return [["happy", "女王、王子、公主都在旁边，是一家子。"], ["happy", "小猫最近，狗和兔子也不远，都是小动物。"], ["ask", "快乐、高兴很近。可「伤心」也不远，意思正好相反。"], ["happy", "梨、香蕉、西瓜，邻居全是水果。"]][s.at]; const { from, best: [t, d] } = jump(s); return d < .01 ? ["love", `正好走到「${t}」，意思也对得上。`] : from === "国王" ? ["ask", "落在国王和女王中间。没有「小国王」这个词。"] : ["warn", `最近的是「${t}」，可意思对不上。方向只是线索。`]; }] },
    compare: { toggle: "从猫换成国王", off: { at: 1, move: 0 }, on: { at: 0, move: 0 }, mio: [["warn", "“猫减男加女”落在空地上，边上是小猫。这不算答案。"], ["love", "同样的方向，从国王出发，正好走到女王。"]], quiz: { q: "“猫减男加女”没找到对应的词，说明什么？", o: ["每个类比都一定成立", "猫一定没有性别", "地图方向只是线索，还要核对词的意思"], a: 2, why: "有的词照方向走得通，有的走不通。走到哪儿，都要看意思对不对。" } },
    trial: asks("换个情境：地图上要添新词，你来当绘图员。先给“草莓”找位置，再算一步方向。", [
      { say: drop + p("放在哪里最合适？"), mio: ["lead", "多点几个地方，看看邻居都是谁。"], opts: ["(5, 5)，在正中间，跟谁都不远", "(8, 1)，苹果、梨和香蕉旁边", "(2, 3)，小猫和兔子旁边"], a: 1, why: "对。草莓是水果，邻居也该是水果。", no: ["正中间的邻居是骑车、游泳这些，跟草莓没什么关系。", "", "兔子也许爱吃草莓，可草莓不是小动物，意思不是一类。"] },
      { say: p("“男”在 (4, 6)，“女”在 (5, 7)。从男走到女，是往右 1、往上 1。\n“王子”在 (6, 9)，照这个方向走，会到哪里？"), mio: ["ask", "两个数，各加 1。算算看。"], opts: ["(5, 8)，这里没有词", "(7, 8)，是国王", "(7, 10)，是公主"], a: 2, why: "对。6 + 1 = 7，9 + 1 = 10，正好是公主。", no: ["这是各减了 1，方向走反了。", "往右走对了，往上那一步走成了往下。", ""] },
      { say: p("“开心”和“伤心”离得不远。只看地图，能知道它们意思相反吗？你会怎么查？写一句。"), mio: ["dots", "它们为什么会住得近？都是在说什么？"], key: /意思|字典|词典|句子|例句|读一?读|造句|问|查(字|词|一)|心情|情绪/, eg: "不能，要放到句子里读一读，看意思对不对", why: "对。它们都在说心情，所以离得近，意思却相反。地图给线索，意思要自己核对。", no: "再写具体一点：去哪里查，或者用什么办法看它们的意思？" },
    ], ["love", "你给草莓安了家！有了地址，我就能算谁和谁有关系。"]),
    finish: { text: "你在地图上找了邻居、走了方向，也看到它有走不通的时候。", points: ["地图上近的两个词，意思也可能相反。", "词语地图的方向还要对着词义查。", "用数字给词安排位置，就能用远近和方向表示一些词义联系。"] },
  },

  U13: {
    prop: poster(300, 148, arcs(ATT[0].t, 4, ATT[0].w[4])), tag: "粗细是预先写好的演示", ask: "“它很开心”，“它”是谁？", lead: "点几个词，看看线都连到了哪。", mio: ["happy", "你读到「它」，会往回看一眼。我也会，只是我给每个词都分一点。"],
    task: { title: "每个词，看多看少不一样", text: "注意力是读一个词时，给其他词分配不同的关注，像读故事时回头看看“它”说的是谁。线越粗，看得越多。", cards: [["many", "都看一样多", "每个词都分到 14%"], ["one", "挑重点看", "有关系的词，多分一些"]], mio: ["dots", "先猜猜：读到「它」，最粗的线会连到谁？"] },
    first: { label: "先每个词都看一样多：", chip: "小猫追着球跑，它很开心。", reply: () => look(ATT[0].t, 4, Array(7).fill(1 / 7)) + p("每个词都分到 14%。线一样粗，看不出“它”跟谁有关系。"), mio: [["lead", "点一下那句话，再点「送出」。"], ["dots", "平均分，等于没重点。换成有轻有重的试试。"]] },
    again: { label: "换成有轻有重的：", base: "看看线连到哪", groups: [["sent", "哪句话", ATT.map(a => a.say.slice(0, -1))], ["tok", "读哪个词", ["读“它”", "读“小猫”", "读最后一个词"]]], need: 1, reply: u13,
      mio: [["lead", "先读「它」。再把句子换成「它很圆」，看线往哪边跑。"], ({ sent, tok }) => [[["happy", "读「它」时，我主要看着「小猫」。"], ["normal", "换成读「小猫」，线就散开了，跟读「它」时不一样。"], ["normal", "读「开心」，我往回找是谁开心：小猫，还有它。"]], [["ask", "小猫 45%，小狗 40%，差不多粗。到底谁开心？"], ["normal", "读「小猫」时，线没有特别粗的。换「它」看看。"], ["ask", "「小猫」的线最粗。可这句话真的说了是小猫吗？"]], [["love", "只改了最后一个词，「它」就从看小猫变成看球了！"], ["normal", "读「小猫」时，多看了一眼它在做什么：追着。"], ["happy", "什么东西是圆的？我往回找，找到了球。"]]][sent][tok]] },
    compare: { toggle: "换成“小猫追着球跑”", off: { sent: 1, tok: 0 }, on: { sent: 0, tok: 0 }, mio: [["ask", "两条线差不多粗。只看线，说不准是谁。"], ["happy", "球不会开心，所以这句里，线都往小猫那边去。"]], quiz: { q: "只看这次连线图，你能确定什么？", o: ["最粗的线一定能消除句子歧义", "能看出线有多粗，还要读句子判断“它”是谁", "小猫在所有句子中都最重要"], a: 1, why: "线粗只说明这次看得多。换一句话，粗细就变了。" } },
    trial: asks("换个情境：这回你来当注意力。读一句借伞的话，把 10 分关注分给不同的词。", [
      { say: share + p("读“她”的时候，最该多看哪个词？"), mio: ["lead", "想想道谢的是谁，再把分加给那个词。"], opts: ["小禾", "小岚", "把伞"], a: 1, why: "对。伞借给了小岚，道谢的是借到伞的人。", no: ["小禾是借出伞的人。借到伞的才会道谢。", "", "伞不会道谢。"] },
      { say: p("再看一句：") + look(["小禾", "遇见", "小岚", "，", "她", "笑", "了"], 4, [.42, .03, .4, .02, .03, .07, .03]) + p("谁笑了？"), mio: ["ask", "看看线，再读读句子。说得准吗？"], opts: ["小禾，她的线粗一点点", "小岚，她离“她”更近", "看不出来，句子没说清"], a: 2, why: "对。两条线差不多粗，句子里也没有别的线索。", no: ["42% 和 40% 只差一点点，不能当证据。", "离得近不等于就是她。上一句里靠的是意思，不是远近。", ""] },
      { say: p("“小禾遇见小岚，她笑了。”改一改这句话，让人一看就知道是谁笑了。"), mio: ["dots", "把「她」换成什么，就不用猜了？"], key: /小[禾岚](?:[^，。她]{0,6})(笑|乐)/, eg: "小禾遇见小岚，小岚笑了。", why: "这下不用猜了。写给我看的话，也这样说清名字。", no: "还是有个「她」要猜。把笑的那个人的名字写出来。" },
    ], ["love", "你把名字写清楚，我就不会看错人。"]),
    finish: { text: "你看了线的粗细，也找到了连线说不准的时候。", points: ["AI 读每个词时，关注的地方可能不同。", "线的粗细给出线索，还要读句子才知道“它”是谁。", "怕弄混，就把“它”换成名字。"] },
  },

  W12: {
    prop: { table: [["水果", "甜度", "酸度", "放进"], ["西瓜", 9, 2, "甜"], ["柠檬", 2, 9, "酸"], ["杨梅", 6, 7, "？"]] }, tag: "能点的小网页", ask: "电脑没尝过，怎么分甜酸？", lead: "按一条规则给水果卡分“甜”“酸”。", mio: ["happy", "我没有舌头，只看得见卡片上的两个数。规则得你来定。"],
    task: { title: "分得对不对，看规则", text: "每张水果卡上有两个数：甜度和酸度，都是 1 到 9。小筛子按一条规则，把卡片放进“甜”或“酸”。", cards: [["short", "没说规则", "AI 自己挑了一条，也没告诉你"], ["clear", "说清规则", "比哪两个数，怎么算甜"]], mio: ["dots", "甜 6、酸 7 的水果，你会放哪边？"] },
    first: { label: "先只说一句：", chip: "做一个水果小筛子", reply: () => w12({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "规则写着「没写」。一张张看：杨梅甜 6、酸 7，放对了吗？"]] },
    again: { label: "再说清几件事：", base: "做一个水果小筛子", groups: [["who", "给谁用", ["给自然观察小组用", "给四年级的小伙伴用"]], ["set", "哪六种水果", ["夏天的水果", "秋天的水果"]], ["rule", "分栏规则", [SWEET, "看着甜的放进甜"]], ["count", "加数量", ["每一栏下面加一行，写出这一栏有几个水果"]]], need: 0, reply: w12,
      mio: [["lead", "送出以后，在网页里自己出一张卡，筛一筛。"], s => (s.rule === 0 ? (s.count === 0 ? ["love", "六张都放对了，两栏各有几个也写着。可以用了。"] : ["happy", "六张都放对了。规则说清楚，我就老老实实比两个数。"]) : s.count === 0 ? ["warn", `数量写上了。可是${s.set === 1 ? "梨和青苹果" : "杨梅"}放错了，数出来的也不准。`] : s.rule === 1 ? ["warn", `「看着甜」我量不了，只好看甜度过没过 5。${s.set === 1 ? "梨和青苹果" : "杨梅"}放错了。`] : s.set === 1 ? ["ask", "梨甜 4、酸 2，怎么进了酸栏？我偷偷用了哪条规则？"] : ["ask", "杨梅甜 6、酸 7，怎么进了甜栏？我偷偷用了哪条规则？"])] },
    compare: { toggle: "说清分栏规则", off: { who: 0, set: 0 }, on: { who: 0, set: 0, rule: 0 }, mio: [["warn", "看着整整齐齐，杨梅却放错了。我只看了甜度。"], ["happy", "杨梅回到酸栏。6 比 7 小，照规则就该在这儿。"]], quiz: { q: "想查出规则写没写对，先看哪张卡最有用？", o: ["杨梅，甜 6、酸 7", "西瓜，甜 9、酸 2", "柠檬，甜 2、酸 9"], a: 0, why: "西瓜和柠檬差得远，用错规则也常常放对。两个数挨得近的，最容易露馅。" } },
    trial: asks("换个情境：科学社做了一个分“浮”“沉”的小筛子。你来当检查员，找出它的毛病，再改好。", [
      { say: p("托力是水往上托的力。照着写出来的规则，一张张对。") + sieve({ ...FLOAT, ok: "b<5" }) + p("哪张卡放错了栏？"), mio: ["lead", "别看哪张像，比一比卡上的两个数。"], opts: ["石头，托力 4，重量 9", "铁钉，托力 1，重量 2", "塑料瓶，托力 9，重量 2"], a: 1, why: "对。1 没有 2 大，铁钉该沉。木块也错了：8 比 6 大，该浮。", no: ["4 没有 9 大，放进沉，照规则是对的。", "", "9 比 2 大，放进浮，照规则是对的。"] },
      { say: p("规则写得好好的，它却没照着做。在上面自己出几张卡，比如托力 9、重量 6，看看它偷偷用的是哪一条？"), mio: ["ask", "一次只改一个数，看它什么时候换栏。"], opts: ["重量小于 5 就放进浮", "托力大于 5 就放进浮", "按东西的名字分"], a: 0, why: "对。重量从 4 变成 5 它就换栏，托力怎么改都不管用。", no: ["", "木块的托力有 8，却在沉那一栏。不是看托力。", "你出的卡没有名字，它也照样分了栏。"] },
      { say: p("在代码里，lift 是托力，weight 是重量。这一行该改成哪一句？"), mio: ["dots", "把写出来的规则念一遍，再找一样的那句。"], opts: ["`box = lift > 5 ? '浮' : '沉'`", "`box = weight < 3 ? '浮' : '沉'`", "`box = lift > weight ? '浮' : '沉'`"], a: 2, why: "对。托力比重量大就浮，其余都沉，两个数都用上了。", no: ["这句只看托力。托力 8、重量 9 的东西也会被放进浮。", "这句还是只看重量，铁钉重 2，照样放错。", ""] },
      { say: p("改好了，也加上了数量：") + sieve({ ...FLOAT, ok: "a>b", count: 1 }) + p("一张托力 5、重量 5 的卡，会进哪一栏？先想，再筛一筛。"), mio: ["ask", "一样大的时候，规则里是怎么说的？"], opts: ["浮", "沉", "两栏都有"], a: 1, why: "对。5 没有比 5 大，归到「其余」，进沉。这种刚好一样的，最该试一试。", no: ["5 比 5 大吗？规则说要「比重量大」才算浮。", "", "一张卡只进一栏。再读一遍规则的后半句。"] },
    ], ["love", "是你一张张比出来的。写着规则，不等于真的照着做。"]),
    finish: { text: "你说清了分栏规则，还查出一个没照规则做的小筛子。", points: ["电脑分类，靠的是一条看数字的规则。", "没说清规则，AI 就自己挑一条，还不一定告诉你。", "检查的时候，先试两个数挨得近的和一样大的。"] },
  },
};
