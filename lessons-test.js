// 测试和检查：代码看着对，跑一跑才知道
import { p, code, table, page, log, sql, mark, asks, write } from "./kit.js";

// ---------- 一起用的 ----------
const lit = v => (v === true ? "True" : v === false ? "False" : JSON.stringify(v).replace(/,|":/g, "$& ")), sum = l => l.reduce((n, v) => n + v, 0), tick = (got, want) => `${got} ${got === want ? "✓" : "✗"}`;
// src 是一个 Python 函数，f 是同样逻辑的 JS，cs 是一组组参数。f 抄错了，check.mjs 真跑的时候会对不上
const shown = (src, f, cs) => code("py", `${src}\n\nprint(${cs.map(a => `${/def (\w+)/.exec(src)[1]}(${a.map(lit).join(", ")})`).join(", ")})`, cs.map(a => f(...a)).join(" "));
const sheet = (rows, head = "应该") => table(["用例", head, "算出来"], rows.map(([t, want, got]) => ({ r: [t, want, tick(got, want)], c: got === want ? "ok" : "bad" })));
const run = (src, f, want, cs, say, head) => shown(src, f, cs) + sheet(cs.map(a => [say(...a), want(...a), f(...a)]), head); // want 是需求要的，say 把参数说成人话
// 「挑一个用例」的题：算出来和应该的不一样，就是抓到了；抓不到的，把跑出来的结果告诉他
const hunt = (f, want, cs, say) => ({ opts: cs.map(a => say(...a)), a: cs.flatMap((a, i) => (f(...a) === want(...a) ? [] : [i])), no: cs.map(a => `跑了一下：${say(...a)}，应该得“${want(...a)}”，算出来也是“${f(...a)}”。对得上，抓不到毛病。`) });
const some = (s, list) => list.flatMap(([k, v]) => (k === "" || s[k] === 0 ? [v] : [])); // 点了哪几个用例，名字空着的一直都在
const says = (head, none) => function (s) { const t = this.groups.flatMap(([k, , o]) => (s[k] >= 0 ? [o[s[k]]] : [])); return t.length ? `${head}${t.join("；")}。` : none; }; // 送出去的那句话：开头加上挑的词块
const THREE = /(?<!\d)3\D*$|^\D*三\D*$/; // 写「3」「三天」「0 + 3 = 3」都算

// ---------- T1 用例要碰到边界、T3 改一处，别改坏 ----------
const TEAM = [["> 12", a => a > 12], [">= 12", a => a >= 12], [">= 11", a => a >= 11]], team = ok => a => (ok(a) ? "进阶组" : "入门组");
const t1 = s => { const [c, ok] = TEAM[s.c ?? 0]; return run(`def group(age):\n    if age ${c}:\n        return "进阶组"\n    return "入门组"`, team(ok), team(TEAM[1][1]), some(s, [["", [8]], ["a", [11]], ["b", [12]], ["d", [13]], ["", [16]]]), a => `${a} 岁`); };
const book = c => `def book_cost(prices):\n    total = sum(prices)\n${c ? `    if total ${c}:\n        return total - 2\n    return total` : "    return total - 2"}`, paid = ok => l => (ok(sum(l)) ? sum(l) - 2 : sum(l)), owe = paid(t => t >= 10);
const FIX = [[book(">= 9"), paid(t => t >= 9)], [book(), paid(() => 1)], [book(">= 10"), owe], [book("> 10"), paid(t => t > 10)]];
const t3 = s => { const [src, f] = FIX[s.fix ?? 3], cs = some(s, [["z", [[]]], ["n", [[9]]], ["", [[10]]], ["e", [[11]]]]), bad = cs.filter(([l]) => f(l) !== owe(l)).length; return run(src, f, owe, cs, l => (l.length ? `${l} 元` : "空列表")) + p(`试了 ${cs.length} 个，${bad ? `${bad} 个对不上` : "都对得上"}。`); };
const fine = n => [`def fine(days):\n    if days < ${n}:\n        return 0\n    return days - 7`, d => (d < n ? 0 : d - 7)], late = d => Math.max(0, d - 7), LATE = [[3], [7], [9], [12]], lent = d => `借了 ${d} 天`;

// ---------- T2 先写期望，再看结果 ----------
const COUNT = "def count_members(ages):\n    count = 0\n    for age in ages:\n        if age > 12:\n            count = count + 1\n    return count", count = l => l.filter(a => a > 12).length, MIX = [[11, 12, 13]];
const t2 = s => {
  if (s.m === undefined) return shown(COUNT, count, [MIX]) + p("打印了 1。有一个人年满 12 岁……听着也像那么回事。");
  const mine = [s.e, s.x, s.m + 1], off = ["空名单里一个人也没有，该写 0。", "年满 12 岁包括刚好 12 岁，[12] 该写 1。", "[11, 12, 13] 里年满 12 岁的有两个，该写 2。"].filter((_, i) => mine[i] !== i);
  return run(COUNT, count, l => mine[Math.min(l.length, 2)], [[[]], [[12]], MIX], lit, "你写的期望") + p(off.length ? "照需求再看一遍你的期望：\n" + off.join("\n") : "期望都照需求写对了，却有两行对不上。毛病在代码：第 4 行的 > 漏掉了刚好 12 岁的人。");
};
const VISIT = ["小岚", "小澈", "小岚"];

// ---------- T4 读懂人数汇总并说清修法 ----------
const CLUBS = [["纸桥社 2 人，阅读社 1 人", { 纸桥社: 2, 阅读社: 1 }], ["空名单", {}], ["只有纸桥社 2 人", { 纸桥社: 2 }]], all = o => sum(Object.values(o)), SUMS = [["1", 0, "3", () => 3], ["1", 1, 'summary["total"]', o => 1 + Object.keys(o).length], ["counts[club]", 0, 'summary["total"]', all]]; // 每种改法：第 4 行加什么、从几开始、最后打印什么
const t4 = ({ where = 0, test = 1 }) => { const [add, zero, last, f] = SUMS[where], list = test ? CLUBS.slice(0, 1) : CLUBS; return code("py", `def build_summary(counts):\n    total = ${zero}\n    for club in counts:\n        total = total + ${add}\n    return {"total": total}\n\nfor counts in [${list.map(c => lit(c[1])).join(", ")}]:\n    summary = build_summary(counts)\n    print(${last})`, list.map(c => f(c[1])).join("\n")) + sheet(list.map(([t, o]) => [t, all(o), f(o)])); };
const shelf = add => `def count_books(shelves):\n    total = 0\n    for s in shelves:\n        total = ${add ? "total + " : ""}shelves[s]\n    return total`, lastOne = o => Object.values(o).at(-1) ?? 0, SHELF = { 绘本: 5, 科普: 8 };

// ---------- W19 门票小算盘 ----------
// 一排按钮，按哪个就显示哪个的结果；下面一张自测表。judge 是网页里真用的那句判断，h 是按的数
const gate = ({ title, rule, hs, unit, judge, rows }) => page(`<style>body{background:#cffafe}main{background:#fff;border-radius:16px;padding:14px 16px;max-width:430px;margin:auto}h1{color:#164e63}#k{display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:6px}button{padding:6px 2px;min-height:62px;background:#0e7490;font-size:15px}small{display:block;font-size:13px}table{width:100%;margin-top:12px;border-collapse:collapse;font-size:14px;text-align:left}th,td{padding:4px;border-bottom:1px solid #cffafe}.no{color:#b4450b;font-weight:700}</style><main><h1>${title}</h1><p>${rule}</p><div id="k"></div>${rows ? '<table><thead><tr><th>自测</th><th>期望</th><th>实际</th><th>结果</th></tr></thead><tbody id="t"></tbody></table>' : ""}</main><script>const f=h=>${judge};${JSON.stringify(hs)}.forEach(h=>{const b=document.createElement("button");b.textContent=h+"${unit}";b.onclick=()=>b.innerHTML=h+"${unit}<small>"+f(h)+"</small>";k.append(b)});${rows ? `t.innerHTML=${JSON.stringify(rows)}.map(([h,w])=>"<tr><td>"+h+"</td><td>"+w+"</td><td>"+f(h)+"</td>"+(f(h)===w?"<td>通过":'<td class="no">没过')+"</td></tr>").join("")` : ""}</script>`, rows ? 340 : 210, title);
const w19 = s => {
  const line = s.line === 1 ? 130 : 120, good = s.fix === 0, rows = [[line - 12, "免票"], [line + 1, "买儿童票"], [line + 15, "买儿童票"], ...(s.add >= 0 ? [[[line, "买儿童票"], [line - 1, "免票"]][s.add]] : [])];
  return p(`${good ? "改好了，刚好到线的也要买票。" : s.fix === 1 ? "我又看了一遍，觉得没问题。" : "做好了。"}自测表 ${rows.length} 行，${s.add === 0 && !good ? "有 1 行没过。" : "全部通过。"}`) + gate({ title: "门票小算盘", rule: `身高线 ${line} 厘米：不到线免票，到线买儿童票。按一个身高试试：`, hs: [line - 12, line - 1, line, line + 1, line + 15], unit: " 厘米", judge: `h${good ? ">=" : ">"}${line}?"买儿童票":"免票"`, rows });
};
const horse = good => gate({ title: "旋转木马", rule: "5 岁到 12 岁自己坐，5 岁和 12 岁也算。更小的大人陪，更大的不能坐。", hs: [4, 5, 11, 12, 13], unit: " 岁", judge: `h<5?"大人陪":h<${good ? "=" : ""}12?"自己坐":"不能坐"` });

// ---------- V1 先读 AI 的代码 ----------
const LO = ["age > 10", "age >= 10"], HI = ["age < 14", "age <= 14", "age < 15"];
const v1 = ({ lo = 0, hi = 0, j = 0 }, ages = [9, 10, 12, 14, 15]) => run(`def can_join(age):\n    if ${LO[lo]} ${j ? "or" : "and"} ${HI[hi]}:\n        return "可以报名"\n    return "不能报名"`, a => { const l = lo ? a >= 10 : a > 10, h = [a < 14, a <= 14, a < 15][hi]; return (j ? l || h : l && h) ? "可以报名" : "不能报名"; }, a => (a >= 10 && a <= 14 ? "可以报名" : "不能报名"), ages.map(a => [a]), a => `${a} 岁`);

// ---------- V2 检查 AI 的解释 ----------
const SCORES = [[8, 5, 9], [8, 9, 5], [3, 6, 10], [10, 6, 3]], SAYS = ["① scores 里放了三个分数。", "② best 先记下第一个分数。", "③ 循环里每看到一个分数，就把 best 换成它。", "④ 最后打印 best。"];
const best = (l, plain) => code("py", `scores = ${lit(l)}\nbest = scores[0]\nfor s in scores:\n${plain ? "    best = s" : "    if s > best:\n        best = s"}\nprint(best)`, plain ? l.at(-1) : Math.max(...l));
const v2 = s => { const l = SCORES[s.n], top = Math.max(...l), end = l.at(-1); return p(SAYS[s.k + 1]) + [() => code("py", `scores = ${lit(l)}\nbest = scores[0]\nprint(best)`, l[0]) + p(`循环还没开始，best 是 ${l[0]}，正是第一个分数。这句讲对了。`), () => p("AI 写的代码，真跑一遍：") + best(l) + p("要是照第③句写，代码会是这样：") + best(l, 1) + p(top === end ? `两边都打印 ${top}。这组分数分不出第③句讲得对不对。` : `一个打印 ${top}，一个打印 ${end}。第③句讲错了：分数更大，才会换。`), () => best(l) + p(`最后一行是 print(best)，打印了 ${top}。这句讲对了。`)][s.k](); };
const WORDS = 'n = 0\nfor w in words:\n    if len(w) > 1:\n        n = n + 1\nprint(n)';

// ---------- V3 先想好用例 ----------
const FEE = c => `def class_fee(people):\n    total = people * 5\n    if people ${c} 10:\n        total = total - 10\n    return total`, feeA = n => n * 5 - (n > 10 ? 10 : 0), feeB = n => n * 5 - (n >= 10 ? 10 : 0), v3n = s => [...new Set([...([[1, 2, 3], [9, 11, 20], [0, 9, 10]][s.set] ?? []), ...([[10], [50]][s.more] ?? [])])];
const v3 = ns => table(["人数", "该交", "第一份", "第二份"], ns.map(n => [n, feeB(n), ...[feeA, feeB].map(f => ({ h: mark(tick(f(n), feeB(n)), f(n) === feeB(n)) }))])) + (ns.includes(10) ? p("10 人那一行，第一份没减钱。这时再打开代码看，只差一个等号：") + shown(FEE(">"), feeA, [[10]]) + shown(FEE(">="), feeB, [[10]]) : p("两份代码算得一模一样，看不出谁有毛病。"));

// ---------- V4 AI 说修好了 ----------
const CARD = '    if not has_card:\n        return "不能借"\n', lend = (card, c) => `def can_borrow(count, has_card):\n${card}    if count ${c} 3:\n        return "不能借"\n    return "可以借"`, can = ok => (n, card) => (ok(n, card) ? "可以借" : "不能借");
const LEND = [[lend(CARD, ">"), can((n, card) => card && n <= 3)], [lend("", ">="), can(n => n < 3)], [lend(CARD, ">="), can((n, card) => card && n < 3)]], v4 = s => run(...LEND[s.v ?? 1], LEND[2][1], some(s, [["a", [2, true]], ["", [3, true]], ["b", [4, true]], ["c", [1, false]]]), (n, card) => `${n === 3 ? "刚好" : "借了"} ${n} 本，${card ? "有证" : "没有证"}`);
const ring = n => [`def alarm(day):\n    if day < ${n}:\n        return "响"\n    return "不响"`, d => (d < n ? "响" : "不响"), d => (d <= 5 ? "响" : "不响")], week = d => "周" + "一二三四五六日"[d - 1];

// ---------- V6 综合：检查成绩小工具 ----------
// 两条线、三句话的小工具。a 和 b 是上面、下面那条线用的符号
const level = (name, x, [hi, lo], words, [a, b]) => { const over = (v, op, n) => (op === ">" ? v > n : v >= n); return [`def ${name}(${x}):\n    if ${x} ${a} ${hi}:\n        return "${words[0]}"\n    if ${x} ${b} ${lo}:\n        return "${words[1]}"\n    return "${words[2]}"`, v => words[over(v, a, hi) ? 0 : over(v, b, lo) ? 1 : 2]]; };
const grade = (...ops) => level("grade", "score", [90, 60], ["优秀", "合格", "再练练"], ops), tip = (...ops) => level("tip", "rain", [70, 30], ["带伞", "看看天", "不用带"], ops), RAIN = [[0], [29], [30], [69], [70], [100]];
const v6 = (v, ns) => { const [src, f] = v ? grade(">=", ">=") : grade(">", ">"), want = grade(">=", ">=")[1], bad = ns.filter(n => f(n) !== want(n)); return run(src, f, want, ns.map(n => [n]), n => `${n} 分`) + p(bad.length ? `${bad.join(" 分和 ")} 分对不上。` : "三个都对得上。"); };

// ---------- R4 这段代码要不要改 ----------
const longest = l => l.reduce((b, w) => (w.length >= b.length ? w : b), "");
const JOBS = [
  { need: "6 岁以下免费。6 岁到 12 岁交 5 元，12 岁也算。13 岁及以上交 10 元。", src: "def ticket(age):\n    if age < 6:\n        return 0\n    if age < 12:\n        return 5\n    return 10", f: a => (a < 6 ? 0 : a < 12 ? 5 : 10), want: a => (a < 6 ? 0 : a <= 12 ? 5 : 10), cs: [[[3], [9], [20]], [[6], [12], [13]]], say: a => `${a} 岁`, bad: "12 岁该交 5 元，它收了 10 元" },
  { need: "把名单里的分数加起来。空名单是 0。", src: "def total_score(scores):\n    total = 0\n    for s in scores:\n        total = total + s\n    return total", f: sum, want: sum, cs: [[[[5]], [[3, 4]]], [[[]], [[0, 0]]]], say: lit },
  { need: "返回名单里最长的词。一样长时，返回先出现的那个。", src: 'def longest(words):\n    best = ""\n    for w in words:\n        if len(w) >= len(best):\n            best = w\n    return best', f: longest, want: l => l.reduce((b, w) => (w.length > b.length ? w : b), ""), cs: [[[["猫", "长颈鹿"]], [["长颈鹿", "猫"]]], [[["猫"]], [["老虎", "熊猫"]]]], say: l => l.join("、"), bad: "老虎和熊猫一样长，该返回先出现的老虎" },
];
const r4 = s => { const { need, src, f, want, cs, say, bad } = JOBS[s.w], fix = s.d === 1; return p("需求：" + need) + run(src, f, want, cs[s.t], say) + p(!s.t ? (fix ? "你说要改。可这几个例子全对，说不出哪里错。先拿到证据再改。" : "你说不用改。普通的例子是都对，可特别的例子还没试，早了一点。") : bad ? (fix ? `你说要改，有证据：${bad}。` : `你说不用改。可表里有一行对不上：${bad}。`) : fix ? "你说要改。可是空名单对，两个 0 分也对。没毛病的代码，一改反而可能改坏。" : "你说不用改。空名单和两个 0 分都对，放着就好。"); };

// ---------- W20 两队计分板 ----------
const w20page = ({ names, all, lead }) => page(`<style>body{background:#ffe4e6;text-align:center}main{background:#fff;border-radius:16px;padding:14px 16px;max-width:400px;margin:auto}h1,b{color:#881337}.t{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.t div{background:#fff1f2;border-radius:12px;padding:10px 6px}.t p{font-size:40px;line-height:1.2;font-weight:700;margin:2px 0 6px}.t button{background:#be123c}#r{background:#fff;color:#be123c;border:2px solid #be123c}</style><main><h1>两队计分板</h1><div class="t">${names.map((n, i) => `<div><b>${n}</b><p id="s${i}">0</p><button id="b${i}">+1</button></div>`).join("")}</div>${lead >= 0 ? '<p id="l"></p>' : ""}<button id="r">重新开始</button></main><script>const n=${JSON.stringify(names)};let x=0,y=0;const show=()=>{s0.textContent=x;s1.textContent=y;${["l.textContent=x>y?n[0]+'领先':y>x?n[1]+'领先':'打平'", "l.textContent='加油加油！冲呀！'"][lead] ?? ""}};b0.onclick=()=>{x++;show()};b1.onclick=()=>{y++;show()};r.onclick=()=>{x=0;${all ? "y=0;" : ""}show()};show()</script>`, 280, "两队计分板");
const w20 = s => { const names = [["红队", "蓝队"], ["海豚队", "雄鹰队"]][s.teams] ?? ["甲队", "乙队"], ok = s.reset === 1, who = s.lead === 0; return p("做好了，点点看。我也照着点了一遍，记在下面。") + w20page({ names, all: ok, lead: s.lead }) + log([[names[0] + " +1", `按两下，2 : 0${who ? `，${names[0]}领先` : ""}`], [names[1] + " +1", `按一下，2 : 1${who ? `，${names[0]}领先` : ""}`], ["重新开始", ok ? `0 : 0，两队都归零了${who ? "，打平" : ""}` : `0 : 1，${names[1]}的分还在${who ? `，还写着${names[1]}领先` : ""}`, ok ? "ok" : "bad"]]); };
// 投票板。没改好的时候，撤回只减了总票数
const vote = good => page(`<style>body{background:#fef3c7;text-align:center}main{background:#fff;border-radius:16px;padding:14px 16px;max-width:400px;margin:auto}#v{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#v button{padding:8px 2px;background:#b45309}#u{background:#fff;color:#92400e;border:2px solid #b45309}p{font-weight:700}</style><main><h1>班会吃什么</h1><div id="v"></div><p id="a"></p><button id="u">撤回上一票</button></main><script>const n=["饺子","面条","炒饭"],c=[0,0,0],h=[];let all=0;const bs=n.map((t,i)=>{const b=document.createElement("button");b.onclick=()=>{c[i]++;all++;h.push(i);show()};v.append(b);return b}),show=()=>{bs.forEach((b,i)=>b.textContent=n[i]+" "+c[i]+" 票");a.textContent="一共 "+all+" 票"};u.onclick=()=>{if(!h.length)return;const i=h.pop();all--;${good ? "c[i]--;" : ""}show()};show()</script>`, 220, "班会投票板");

// ---------- Z2 综合：读书打卡统计 ----------
const DAYS = [[12, 9], [12, 0, 9], [0], []], z2 = s => { const op = s.c ? ">=" : ">", hit = l => l.filter(v => (s.c ? v >= 0 : v > 0)); return run(s.w ? `def total_pages(pages):\n    total = 0\n    for p in pages:\n        if p ${op} 0:\n            total = total + p\n    return total` : `def read_days(pages):\n    count = 0\n    for p in pages:\n        if p ${op} 0:\n            count = count + 1\n    return count`, l => (s.w ? sum(hit(l)) : hit(l).length), l => (s.w ? sum(l) : l.length), [[DAYS[s.l]]], l => (l.length ? lit(l) : "空列表")); };
const CHECKINS = { cols: ["student", "day", "pages"], rows: [["小岚", "周一", 12], ["小澈", "周一", 8], ["小禾", "周一", 10], ["小岚", "周二", 0], ["小澈", "周二", 15], ["小禾", "周三", 10], ["小岚", "周三", 9], ["小澈", "周四", 7]] };

const RAN = "当场算出来的";
export default {
  T1: {
    prop: { code: ["if age > 12:", '    return "进阶组"', 'return "入门组"'] }, tag: RAN, ask: "试了两次都对，就没毛病了吗？", lead: "换几个靠近门槛的数字，看看哪次出错。", mio: ["doubt", "这段代码我试了两次，都对。可我总觉得哪里不踏实。"],
    task: { title: "离门槛远，还是贴着门槛", text: "社团分组：年满12岁进进阶组，其他人进入门组。代码写好了，我们挑几个年龄去试，看哪个能抓到毛病。", cards: [["one", "离门槛很远", "试 8 岁和 16 岁"], ["many", "贴着门槛", "试 11 岁、12 岁和 13 岁"]], mio: ["dots", "同一段代码，换个年龄去试，结论会不一样吗？"] },
    first: { label: "先随手挑两个年龄：", chip: "用 8 岁和 16 岁试试分组代码", reply: () => t1({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["normal", "两个都对得上。这就能说代码没毛病了吗？"]] },
    again: { label: "再添几个年龄，也可以换掉条件：", groups: [["a", "门槛下", ["11岁"]], ["b", "正好", ["12岁"]], ["d", "门槛上", ["13岁"]], ["c", "代码里的条件", ["条件写成 age > 12", "条件写成 age >= 12", "条件写成 age >= 11"]]], say: says("除了 8 岁和 16 岁，再试试："), need: 0, reply: t1,
      mio: [["lead", "三种条件，只有一种是对的。用年龄把另外两种抓出来。"], s => (s.c === 1 ? (s.a === 0 && s.b === 0 && s.d === 0 ? ["love", "门槛下、正好、门槛上都试过，全对。这才放心。"] : ["ask", "这份全对。门槛边上的三个年龄，你都试了吗？"]) : s.c === 2 ? (s.a === 0 ? ["love", "抓到了！11 岁还没满 12，却进了进阶组。"] : ["dots", "全对得上。可是 11 岁会怎样？你还没试。"]) : s.b === 0 ? ["love", "抓到了！刚好 12 岁该进进阶组，它给了入门组。"] : ["dots", "全对得上。可是刚好 12 岁的，你还没试。"])] },
    compare: { toggle: "加上 12 岁", off: { a: 0, d: 0 }, on: { a: 0, b: 0, d: 0 }, mio: [["normal", "试了四个年龄，全对。看着没毛病。"], ["warn", "只多试了一个 12 岁，毛病就露出来了。"]], quiz: { q: "哪个年龄最能看出分组和需求不符？", o: ["11岁", "12岁", "13岁"], a: 1, why: "条件少了等号，只有刚好 12 岁会分错。11 岁和 13 岁怎么写都对。" } },
    trial: asks("换个情境：图书角买书满10元减2元。没买书就付0元。挑一个能抓到毛病的例子。", [
      { say: code("py", book("> 10")) + p("sum(prices) 是把价钱加起来，方括号里是每本书的价钱。\n哪个例子最能看出“满10元”被漏掉了？"), mio: ["lead", "点一个例子，我就拿它去跑。"], ...hunt(FIX[3][1], owe, [[[9]], [[]], [[10]], [[11]]], lit), why: "抓到了。[10] 该付 8 元，它算成了 10 元。" },
      { say: run(FIX[3][0], FIX[3][1], owe, [[[10]], [[6, 4]]], lit) + p("买两本书的 [6, 4] 也抓到了。为什么？"), mio: ["dots", "一本 10 元，两本 6 元和 4 元。它们哪里一样？"], opts: ["买两本书就容易算错", "6 比 4 大", "加起来正好也是 10 元"], a: 2, why: "对。门槛看的是总价，两种买法都正好踩在 10 元上。", no: ["换成 [6, 5] 也是两本，总价 11，它就算对了。", "哪本贵没关系，代码只看加起来的总价。", ""] },
      { say: p("体育课：跳绳一分钟满 100 个就算达标。要检查这个程序，你会试哪三个数？写下来。"), mio: ["ask", "想想门槛在哪儿，下面、正好、上面各要一个。"], key: /(?=[\s\S]*(?<!\d)100(?!\d))(?=[\s\S]*(?<!\d)\d{1,2}(?!\d))(?=[\s\S]*(?<!\d)(1\d[1-9]|1[1-9]0|[2-9]\d\d)(?!\d))/, eg: "99、100、101", why: "好。不到的、正好的、超过的都有，门槛写错了就跑不掉。", no: "三个数里要有正好 100 的，再加一个不到的、一个超过的。" },
    ], ["love", "你会挑用例了！门槛在哪儿，就去哪儿试。"]),
    finish: { text: "你用一个刚好踩在门槛上的数，抓到了藏着的毛病。", points: ["门槛下、门槛上、刚好在门槛，各试一个。", "离门槛很远的数，条件写错了也能算对。", "试一试要求里最容易漏掉的那个数。"] },
  },
  T2: {
    prop: { table: [["名单", "期望", "实际"], ["[ ]", "0", "？"], ["[12]", "？", "？"], ["[11,12,13]", "？", "？"]] }, tag: RAN, ask: "先看到结果，你还查得出错吗？", lead: "先写下该得到什么，再运行核对。", mio: ["dots", "我一看到结果，就觉得它说得对。这样可不好。"],
    task: { title: "先看结果，还是先写期望", text: "需求：统计年满12岁的社团报名人数，空名单返回0。代码已经写好，我们用两种办法查它。", cards: [["short", "直接看结果", "打印了 1，看着差不多"], ["clear", "先写期望", "照需求写下该得几，再去对"]], mio: ["ask", "名单是 11、12、13 岁。照需求，你说该数出几个？"] },
    first: { label: "先直接运行：", chip: "跑一下 [11, 12, 13]，看看打印什么", reply: () => t2({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["doubt", "它说 1。对不对呢？没有东西可以对，我说不上来。"]] },
    again: { label: "先写期望，再运行：", base: "照需求，我写下的期望是", groups: [["e", "空名单", ["空名单得 0", "空名单得 1"]], ["x", "恰好12岁", ["[12] 得 0", "[12] 得 1"]], ["m", "混合名单", ["[11, 12, 13] 得 1", "[11, 12, 13] 得 2", "[11, 12, 13] 得 3"]]], say: says("照需求，我写下的期望是：", "直接运行，看看打印什么。"), need: 1, reply: t2,
      mio: [["lead", "别看代码，只看需求：年满12岁，每人计一次。"], s => (s.e === 1 ? ["ask", "空名单里没有人，怎么会数出 1 个？"] : s.m === 2 ? ["ask", "11 岁还没满 12，别把他算进去。"] : s.x === 0 && s.m === 0 ? ["warn", "全对上了！可期望写错了，毛病就这么溜走了。"] : s.x === 0 || s.m === 0 ? ["dots", "你的两个期望不一样：一个算 12 岁，一个没算。"] : ["love", "期望写对了，毛病自己跳了出来。"])] },
    compare: { toggle: "先写下期望", off: {}, on: { e: 0, x: 1, m: 1 }, mio: [["doubt", "只有一个 1，说不出对还是错。"], ["happy", "有了期望，哪一行不对，一眼就看见。"]], quiz: { q: "哪处改动能让12岁也计入人数？", o: ["第5行改为加年龄", "第2行改为1", "第4行 > 改为 >="], a: 2, why: "> 12 不要刚好 12 岁的，>= 12 才要。改完，用同样的期望再对一遍。" } },
    trial: asks("换个情境：数一数今天图书角来了几个人。同一个人来两次，只算一个人。先写期望，再看结果。", [
      { say: p(`今天的登记：${VISIT.join("、")}。\n先别管代码。照要求，该数出几个人？写一个数。`), mio: ["lead", "写下来就不许改了哦。先读一遍要求。"], key: /^\D*[2二两]\D*$/, eg: "2", why: "好，期望写下来了：2 个人。", no: "再读一遍要求：同一个人来两次，只算一个人。小岚来了两次。" },
      { say: p("现在运行：") + shown("def count_people(names):\n    return len(names)", l => l.length, [[VISIT]]) + p("你写的是 2，它打印 3。该怎么办？"), mio: ["ask", "两个数打架了。先回去看需求。"], opts: ["把期望改成 3，就对上了", "期望不动，去改代码：它把小岚数了两遍", "把小岚从登记里划掉一次"], a: 1, why: "对。期望是照需求写的，需求没变，期望就不变。", no: ["这样是对上了，可小岚还是被数了两遍。毛病让你盖住了。", "", "今天划掉了，明天又有人来两次怎么办？"] },
      { say: p("把检查写成代码，以后每次都能再跑一遍。空着的那行写什么？") + code("py", `names = ${lit(VISIT)}\n＿＿＿＿\nactual = count_people(names)\nprint(actual == expected)`), mio: ["dots", "expected 是期望，actual 是实际算出来的。"], opts: ["`expected = 2", "`expected = actual", "`expected = 3"], a: 0, why: "对。打印 True 才算过，现在打印 False，等代码改好了再跑。", no: ["", "这时候 actual 还没算出来。就算挪到后面，拿结果当期望，永远都是 True。", "3 是现在那段错的代码算的，不是要求里的。"] },
    ], ["love", "先写期望再看结果，你就不会被带跑了。"]),
    finish: { text: "你先照需求写下期望，再运行，一眼看出了对不上的地方。", points: ["期望照着需求写，不照着结果写。", "年满12岁包括刚好12岁。", "对不上的时候，先回头看需求，别急着改期望。"] },
  },
  T3: {
    prop: { chat: ["10 元的修好了！", "那 9 元的呢？"] }, tag: RAN, ask: "修好了这一处，别处还好吗？", lead: "用同一组输入试三个修法。", mio: ["happy", "10 元的算错了？小事，我一改就好！……大概吧。"],
    task: { title: "只试坏的，还是都试一遍", text: "满10元减2元，不满就不减。原来的代码漏掉了刚好 10 元。修法有三种，都能把 10 元算对，可别处就不一定了。", cards: [["one", "只试 10 元", "刚才坏的那个，现在好了"], ["many", "旧例子也试", "空列表、9元、11元，再跑一遍"]], mio: ["dots", "三种修法，10 元都能算对。你怎么挑？"] },
    first: { label: "先请 AI 改一下：", chip: "10元该付8元，你算成了10元，帮我改好", reply: () => p("改好了，直接减2就行。") + t3({ fix: 1 }), mio: [["lead", "点一下那句话，再点「送出」。"], ["happy", "10 元对了！只试了这一个，就能收下吗？"]] },
    again: { label: "挑一个修法，再加几个旧例子：", groups: [["fix", "用哪个修法", ["修法 A：满额线改为9", "修法 B：直接减2", "修法 C：补上等号"]], ["z", "没买书", ["空列表"]], ["n", "不满", ["9元"]], ["e", "超过", ["11元"]]], say: says("10 元照样试，再看："), need: 0, reply: t3,
      mio: [["lead", "10 元每次都会试。旧例子加不加，你来定。"], s => { const n = [s.z, s.n, s.e].filter(v => v === 0).length; return s.fix === undefined ? ["ask", "还没挑修法。这是原来的代码，10 元没减成。"] : s.fix === 2 ? (n === 3 ? ["love", "四个全对，还只多写了一个等号。就它了。"] : ["happy", "都对。把旧例子加齐了，才好下结论。"]) : s.fix === 0 ? (s.n === 0 ? ["warn", "10 元修好了，9 元却坏了。不满 10 元也减了 2 元。"] : ["dots", "都对得上。可满额线改成了 9，9 元会怎样？"]) : s.z === 0 ? ["warn", "没买书，还倒找 2 元！这可不行。"] : s.n === 0 ? ["warn", "9 元不满 10 元，也给减了 2 元。"] : ["dots", "都对得上。可这份代码见谁都减 2 元……"]; }] },
    compare: { toggle: "旧例子也试一遍", off: { fix: 1 }, on: { fix: 1, z: 0, n: 0, e: 0 }, mio: [["normal", "只看 10 元，修法 B 好好的。"], ["warn", "一试旧例子，原来对的坏了两个。"]], quiz: { q: "哪个修法满足需求、保留其他用例，也改动最小？", o: ["修法 A", "修法 B", "修法 C"], a: 2, why: "A 弄坏了 9 元，B 弄坏了 9 元和空列表。只有 C 四个都对。" } },
    trial: asks("换个情境：借书 7 天以内不收钱，从第 8 天起每天 1 角。原来借 3 天会算出 -4，AI 改了一下，说 3 天的修好了。", [
      { say: code("py", fine(10)[0]) + p("3 天的确实好了。挑一个旧例子再试，看它有没有把别处改坏。"), mio: ["lead", "先读第 2 行，猜猜谁会吃亏，再点。"], ...hunt(fine(10)[1], late, LATE, lent), why: "找到了。借了 9 天，超了 2 天，该交 2 角，它算成 0。" },
      { say: run(...fine(10), late, LATE, lent) + p("第 2 行该改成什么？"), mio: ["ask", "几天以内才不收钱？"], opts: ["`if days < 3:", "`if days < 7:", "`if days < 9:"], a: 1, why: "对。不到 7 天返回 0，第 7 天算 7 - 7，也是 0。", no: ["那 3 天又会算出 -4，刚修好的又坏了。", "", "借 8 天该交 1 角，它会算成 0。"] },
      { say: run(...fine(7), late, LATE, lent) + p("四个都对了。下次改好一处后，你会再试哪些旧用例？写下来。"), mio: ["dots", "只试刚修好的那个，够不够？"], key: /以前|原来|原先|旧|之前|全|都|每|同一|一样|其他|别的|所有/, eg: "把原来对的例子都再跑一遍", why: "就这么办。原来对的，也得再跑一遍。", no: "除了刚修好的那个，还有哪些例子要再跑？" },
    ], ["love", "修一处，查一圈。这样修才算真的修好。"]),
    finish: { text: "你用同一组例子比了三个修法，挑出了没碰坏别处的那个。", points: ["每种修法都用同一组输入检查。", "坏的修好了，还要再试原来对的。", "都能算对的话，选改动最小的那个。"] },
  },
  T4: {
    prop: { table: [["社", "人数"], ["纸桥社", "2"], ["阅读社", "1"], ["一共", "2？"]] }, tag: RAN, ask: "明明 3 个人，怎么算成 2 个？", lead: "找出代码要改的地方，再挑数字试一试。", mio: ["doubt", "纸桥社 2 人，阅读社 1 人，它说一共 2 人。它在数什么呀？"],
    task: { title: "同一个毛病，两种说法", text: "需求：把各社人数加起来。原来第 4 行写的是 total + 1，看到一个社就加 1，数的是社，不是人。请 AI 来改，看你怎么说。", cards: [["short", "只说不对", "“应该是 3，帮我改好”"], ["clear", "说清位置和试法", "改哪一行，再拿哪些名单试"]], mio: ["dots", "你只告诉我答案是 3，我可能就只给你一个 3。"] },
    first: { label: "先只说不对：", chip: "总人数应该是 3，你算成了 2，帮我改好", reply: () => p("好的，现在打印 3 了。") + t4({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "对上了。可你看最后一行，我是怎么「算」出 3 的？"]] },
    again: { label: "说清改哪里、怎么试：", groups: [["where", "改哪里", ["把最后一行改成 print(3)", "把 total 的初值改成1", "第4行加 counts[club]"]], ["test", "拿什么试", ["再试空名单得0、单社2人得2", "只试原来那两个社"]]], need: 1, reply: t4,
      mio: [["lead", "每行挑一个。有的改法会碰巧算对，看你抓不抓得住。"], s => [[["warn", "换了名单还是 3。这个 3 是写死的，不是算出来的。"], ["dots", "对是对上了。可我只是把答案写了上去。"]], [["warn", "空名单也有 1 个人！从 1 开始数，刚才是碰巧对的。"], ["dots", "3 对上了。是真对，还是碰巧？多试一个就知道。"]], [["love", "三个都对。每看到一个社，就加上这个社的人数。"], ["happy", "改对了。空名单和单社也试一下，更放心。"]]][s.where][s.test]] },
    compare: { toggle: "多试空名单和单社", off: { where: 1, test: 1 }, on: { where: 1, test: 0 }, mio: [["normal", "初值改成 1，3 人正好对上。"], ["warn", "一试空名单，它说有 1 个人。原来是碰巧。"]], quiz: { q: "哪条修改请求说清了位置和试法？", o: ["第4行加 counts[club]；再试空名单得0、单社2人得2", "把最后一行改成 print(3)", "把 total 的初值改成1"], a: 0, why: "它说了改哪一行、改成什么，还说了拿什么名单去查。" } },
    trial: write("图书角有两个书架：绘本 5 本，科普 8 本，一共该是 13 本，程序却打印 8。给 AI 写一条修改请求：改第几行、改成什么、改完再拿什么例子试。", {
      extra: shown(shelf(), lastOne, [[SHELF]]), tag: RAN, ph: "第……行，改成……，改完再试……",
      needs: [[/第\s*[4四]\s*行|total\s*=/, "要改第几行"], [/加|\+|累计|求和/, "那一行要改成做什么"], [/试|测|检查|用例|空|没有书/, "改完再拿什么例子试"]],
      make: g => { const cs = [[SHELF], ...(g[2] ? [[{}], [{ 绘本: 5 }]] : [])]; return { html: p(`${g[1] ? `改好了${g[0] ? "" : "，我猜你说的是第 4 行"}：每个书架的书都加进去。` : "你没说改成什么，我先原样跑一遍。"}${g[2] ? "没有书架、只有一个书架，也都试了。" : ""}`) + run(shelf(g[1]), g[1] ? all : lastOne, all, cs, o => Object.entries(o).map(([k, v]) => `${k} ${v} 本`).join("，") || "没有书架"), text: "" }; },
      checks: (_, g) => [["说清改第几行", g[0]], ["说清改成什么", g[1]], ["说清改完怎么试", g[2]]], eg: "第4行改成 total = total + shelves[s]，改完再试没有书架得0、一个书架5本得5", end: ["love", "位置、改法、试法都有了。照你这条，谁来改都不会走样。"] }),
    finish: { text: "你读懂了人数是怎么算少的，还说清了怎么改、怎么试。", points: ["总人数要加每社人数，再用空名单和单社查。", "请 AI 改代码，说清改哪里、改成什么、怎么试。", "只对上一个答案，可能是碰巧，也可能是写死的。"] },
  },
  W19: {
    prop: { web: ["门票小算盘", "108 厘米  免票", "120 厘米  ？", "121 厘米  买儿童票"] }, tag: "真的网页，可以按", ask: "自测表全通过，就能交货了吗？", lead: "给公园门口做一个按身高算门票的小网页，再配一张自测表。", mio: ["happy", "我做网页，还自己测了一遍。三行全通过，厉害吧？"],
    task: { title: "同一个小算盘，换一张自测表", text: "身高不到线的免票，到线的买儿童票，刚好到线也要买票。网页下面有张自测表：先写期望，再看实际。", cards: [["one", "自测三行", "离线远的都有，刚好到线的没有"], ["many", "再加一行", "把你怀疑的那个身高也放进去"]], mio: ["dots", "表是我自己写的。没写进去的，我就没测。"] },
    first: { label: "先说清规矩，让它做：", chip: "做一个门票小算盘，身高线 120 厘米，刚好到线也要买票", reply: () => w19({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "表里全通过。五个按钮你也都按一遍，跟规矩对一对？"]] },
    again: { label: "再说几句，让它改：", groups: [["add", "自测表再加一行", ["自测加上刚好到线的身高", "自测加上比线矮 1 厘米的身高"]], ["fix", "请它改一改", ["刚好到线的也要买票", "你再检查一遍"]], ["line", "身高线", ["身高线还是 120 厘米", "身高线改成 130 厘米"]]], need: 0, reply: w19,
      mio: [["lead", "一样一样加，送出以后按一按，再看自测表。"], s => { const h = s.line === 1 ? 130 : 120; return s.fix === 0 ? (s.add === 0 ? ["love", "改好了，刚好到线那一行也通过了。"] : ["happy", "改对了。自测表再加上刚好到线的，下回就不怕了。"]) : s.add === 0 ? ["warn", `没过！${h} 厘米该买票，我放他免票了。`] : s.fix === 1 ? ["dots", `我说没问题，其实什么也没改。你按一下 ${h} 厘米。`] : s.add === 1 ? ["dots", "矮 1 厘米的也通过。毛病不在这一行。"] : ["ask", `表里全通过。${h} 厘米那个按钮，你按了吗？`]; }] },
    compare: { toggle: "自测加上刚好到线", off: {}, on: { add: 0 }, mio: [["normal", "三行都通过，看着可以交货了。"], ["warn", "网页一点没变，多测一行，毛病就藏不住了。"]], quiz: { q: "如果自测表只能多放一个身高，放哪一个最早就能发现它？", o: ["刚好到线的身高", "比线矮 12 厘米的身高", "比线高 15 厘米的身高"], a: 0, why: "离线远的，条件写错也能判对。刚好到线的，一错就露馅。" } },
    trial: asks("换个情境：旋转木马也做了一个小算盘。你来当检查员，把毛病按出来，再告诉 AI 怎么改。", [
      { say: p("五个年龄都按一遍，和上面的规矩对一对。哪个显示错了？") + horse(), mio: ["lead", "这次有两条线：5 岁和 12 岁。都要按到。"], opts: ["5 岁", "12 岁", "13 岁"], a: 1, why: "找到了。12 岁也算，可以自己坐，它却说不能坐。", no: ["按一下 5 岁，显示「自己坐」。规矩说 5 岁也算，没错。", "", "13 岁超过了 12 岁，「不能坐」是对的。"] },
      { say: p("怎么跟 AI 说，它才改得对？写一句。"), mio: ["ask", "说清是哪个年龄，应该显示什么。"], key: /(?=[\s\S]*(12|十二))(?=[\s\S]*(自己坐|(?<!不)可以|(?<!不)能坐|也算|包括|包含))/, eg: "12 岁应该显示自己坐，现在显示不能坐", why: "清楚。哪个年龄、该显示什么，都说了。", no: "说清两件事：是几岁的，应该显示什么？" },
      { say: p("它说改好了：") + horse(1) + p("你先做哪一件？"), mio: ["dots", "上一次它也说做好了。"], opts: ["直接发给大家用", "只按一下 12 岁", "五个年龄再按一遍"], a: 2, why: "对。12 岁修好了，还得看看别的有没有被碰坏。", no: ["它说改好了，你还没看过呢。先按一按。", "12 岁是该看。可万一改的时候碰坏了 5 岁或 13 岁呢？", ""] },
    ], ["love", "按得到的都按过了，这才叫查完。"]),
    finish: { text: "你做出一个门票小算盘，还给自测表补上了最要紧的一行。", points: ["自测表先写期望，再看实际。", "自测全通过，只说明写进表里的那几行没错。", "刚好到线的那个数，一定要放进去试。"] },
  },
  V1: {
    prop: { code: ["def can_join(age):", "  if age > 10 and age < 14:", '    return "可以报名"'] }, tag: RAN, ask: "代码能运行，就是写对了吗？", lead: "拿报名要求里的数字试试 AI 的代码。", mio: ["happy", "报名的代码我写好啦，一运行就出结果，没有报错！"],
    task: { title: "先读需求，再读代码", text: "需求：10 岁到 14 岁都可以报名，10 岁和 14 岁也算。AI 很快写好了。我们一边读一边改第 2 行，看谁进得来。", cards: [["one", "能运行", "没报错，也打印出了结果"], ["look", "写对了", "需求里的每个数，拿去试都对"]], mio: ["dots", "需求里有两个数，10 和 14。代码里它们写成什么样？"] },
    first: { label: "先随手试一个年龄：", chip: "用 12 岁试一下 AI 写的报名代码", reply: () => v1({}, [12]), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "12 岁对了。再读读第 2 行，和需求对得上吗？"]] },
    again: { label: "改第 2 行，每次试五个年龄：", base: "把 AI 的第 2 行改成这样，再试五个年龄", groups: [["lo", "下限怎么写", LO], ["hi", "上限怎么写", HI], ["j", "两边怎么连", ["and：两边都要满足", "or：满足一边就行"]]], say: says("第 2 行这样写："), need: 1, reply: s => v1(s),
      mio: [["lead", "> 不含那个数，>= 才含。每行挑一个，拼出第 2 行。"], s => (s.j ? ["warn", "用 or，满足一边就放行。9 岁和 15 岁全混进来了。"] : !s.lo && !s.hi ? ["ask", "这是 AI 原来写的。10 岁和 14 岁都被挡在门外。"] : !s.lo ? ["dots", "14 岁进来了，10 岁还在门外。"] : !s.hi ? ["dots", "10 岁进来了，14 岁还在门外。"] : s.hi === 2 ? ["love", "也对！年龄都是整数，小于 15 就是到 14 为止。"] : ["love", "五个年龄都对。需求说的「也算」，写进去了。"])] },
    compare: { toggle: "两头都带上等号", off: { lo: 0, hi: 0, j: 0 }, on: { lo: 1, hi: 1, j: 0 }, mio: [["warn", "照样能运行，可是错了两个。"], ["love", "只多了两个等号，10 岁和 14 岁就能报名了。"]], quiz: { q: "AI 原来的代码，对 9、10、14 岁分别输出什么？", o: ["不能报名 / 不能报名 / 不能报名", "不能报名 / 可以报名 / 可以报名", "可以报名 / 可以报名 / 可以报名"], a: 0, why: "10 不大于 10，14 也不小于 14，所以这两个都被挡住了。" } },
    trial: asks("换个情境：每个报名的人发 3 张贴纸，算一共要准备多少张。没人报名就是 0 张。AI 写了一段代码，先读，再说它对不对。", [
      { say: code("py", "def stickers(names):\n    return len(names) + 3") + p("len(names) 是名单里有几个人。\n先别运行。要是没人报名，它会说准备几张？写一个数。"), mio: ["lead", "没人，len(names) 就是 0。接着往下算。"], key: THREE, eg: "3", why: "对，它会算 0 + 3，说要准备 3 张。可没人报名，该是 0 张。", no: "照着代码算，别照着需求算：没人时 len(names) 是 0，再加 3。" },
      { say: run("def stickers(names):\n    return len(names) + 3", l => l.length + 3, l => l.length * 3, [[[]], [["小岚"]], [["小岚", "小澈"]]], l => l.join("和") || "没有人") + p("AI 把哪件事弄错了？"), mio: ["dots", "三行全错。它到底在算什么？"], opts: ["名单数错了", "没有返回结果", "把“每人 3 张”写成了“总共多加 3 张”"], a: 2, why: "对。需求是每人 3 张，要乘；它写成了加。", no: ["人数没数错：没有人是 0，一个人是 1。看看数完以后做了什么。", "有 return，也打印出来了，只是数不对。", ""] },
      { say: p("第 2 行应该怎么写？写代码，或者用话说都行。") + code("py", "def stickers(names):\n    ＿＿＿＿"), mio: ["ask", "每人 3 张，几个人就有几个 3。"], key: /(\*|×|乘)\s*(以|上)?\s*[3三]|[3三]\s*(\*|×|乘)/, eg: "return len(names) * 3", why: "对，人数乘 3。没有人是 0 张，两个人是 6 张。", no: "几个人就有几个 3。人数和 3 之间，该用什么算？" },
    ], ["love", "你先读再试，AI 的代码就骗不了你。"]),
    finish: { text: "你读出了 AI 代码里和需求对不上的那一行。", points: ["能运行，不等于写对了。", "年龄上限和下限都值得试一次。", "用零人试一试，容易找出把乘法写成加法的错。"] },
  },
  V2: {
    prop: { chat: ["每看到一个就换成它", "真的？跑给我看"] }, tag: RAN, ask: "AI 讲得很顺，讲对了吗？", lead: "跑一遍程序，核对 AI 的讲解。", mio: ["happy", "代码看不懂？我来讲！我讲得可顺了。"],
    task: { title: "同一句解释，换一组分数查", text: "AI 写了一段找最高分的代码，又讲了四句。代码没错，可四句里有一句讲得不对。我们换几组分数，把它查出来。", cards: [["short", "只听它讲", "四句都很顺，挑不出毛病"], ["look", "拿分数去跑", "看打印的和它讲的一样不一样"]], mio: ["dots", "讲错的那一句，听上去可一点也不像错的。"] },
    first: { label: "先请 AI 讲一讲：", chip: "给我讲讲这段代码是怎么找最高分的", reply: () => best(SCORES[0]) + p(SAYS.join("\n")), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "四句里有一句和代码不一样。先猜一句，下一步去查。"]] },
    again: { label: "挑一组分数，再挑一句来查：", base: "我来核对 AI 的解释", groups: [["n", "换一组分数", SCORES.map(l => "分数换成 " + l.join("、"))], ["k", "查哪一句", ["第②句", "第③句", "第④句"]]], need: 1, reply: v2,
      mio: [["lead", "第①句一看就对，不用查。剩下三句，一句一句来。"], s => { const l = SCORES[s.n]; return s.k === 0 ? ["normal", "第②句和代码一样。换一句接着查。"] : s.k === 2 ? ["normal", "第④句和代码一样。换一句接着查。"] : l.at(-1) === Math.max(...l) ? ["dots", "最高分正好排在最后，碰巧一样。换组分数再查？"] : ["love", "查到了！照第③句讲的做，留下的是最后一个分数。"]; }] },
    compare: { toggle: "换成 8、9、5", off: { n: 0, k: 1 }, on: { n: 1, k: 1 }, mio: [["normal", "8、5、9：两边都是 9，好像它讲得没错。"], ["love", "8、9、5：一个 9，一个 5。讲错了，跑不掉。"]], quiz: { q: "要证明第③句讲错了，用哪组分数更好？", o: ["8、5、9：两种说法都得 9，分不出来", "8、9、5：照第③句会得 5，实际是 9", "两组都一样"], a: 1, why: "要选一组让两种说法得出不同结果的分数，才查得出谁对。" } },
    trial: asks("换个情境：AI 又写了一段代码，数一数名单里的词，也讲了四句。把讲错的那句找出来，再改对。", [
      { say: code("py", `words = ["猫", "长颈鹿", "狗"]\n${WORDS}`) + p("len(w) 是这个词有几个字。\n哪一句和代码不一样？"), mio: ["lead", "一句对一行，重点看中间那个 if。"], opts: ["words 里放了三个词", "每看到一个词，n 就加 1", "n 从 0 开始数", "最后打印 n"], a: 1, why: "对。它漏讲了 if：字数超过 1 的词，才会加 1。", no: ["数一数：猫、长颈鹿、狗，是三个词。这句没错。", "", "n = 0 就是从 0 开始。这句没错。", "最后一行就是 print(n)。这句没错。"] },
      { say: code("py", `words = ["猫", "长颈鹿", "狗"]\n${WORDS}`, 1) + p("真跑一遍，打印 1。\n要是照 AI 那句讲的，每看到一个词就加 1，该打印几？写一个数。"), mio: ["dots", "名单里有三个词，每个都加 1。"], key: THREE, eg: "3", why: "对，该是 3。可实际是 1，两个数不一样，这就是证据。", no: "每看到一个词就加 1，名单里有几个词就加几次。" },
      { say: p("换一组词再查。哪一组查不出毛病，用了也白用？"), mio: ["ask", "找一组两种说法碰巧一样的。"], opts: ["猫、狗", "猫、长颈鹿", "老虎、大象、长颈鹿"], a: 2, why: "对。三个词都超过一个字，两种说法都得 3，分不出来。", no: ["代码打印 0，照它讲的是 2。不一样，查得出来。", "代码打印 1，照它讲的是 2。不一样，查得出来。", ""] },
      { say: p("把 AI 讲错的那句改对。写一句。"), mio: ["ask", "什么样的词，n 才加 1？"], key: /(字|长)[\s\S]*(加|才|算|\+)|(加|才|算|\+)[\s\S]*(字|长)/, eg: "字数超过 1 的词，n 才加 1", why: "这样讲就和代码一样了。", no: "把 if 那一行也讲进去：几个字的词，才会加 1？" },
    ], ["love", "讲得顺不顺没关系，跑出来一样才算讲对。"]),
    finish: { text: "你换了一组分数，查出了 AI 讲错的那一句。", points: ["逐句用程序的运行结果查解释。", "换一组输入，能查出碰巧说对的解释。"] },
  },
  V3: {
    prop: { paper: ["每人 5 元", "满 10 人", "总额减 10 元"] }, tag: RAN, ask: "两份代码都说自己对，听谁的？", lead: "挑几个人数，试出两份代码的差别。", mio: ["doubt", "我写了两份，长得差不多。你能看出哪份有毛病吗？"],
    task: { title: "随手试，还是先想好再试", text: "需求：班费每人 5 元。满 10 人，总额减 10 元。先别看代码，照着需求想：该拿哪几个人数去试？", cards: [["short", "随手挑几个", "想到几就是几"], ["clear", "照着需求挑", "没有人、差一点、刚好满"]], mio: ["dots", "先看代码，就容易跟着它的想法走。所以先别看。"] },
    first: { label: "先随手挑两个人数：", chip: "用 3 人和 20 人，试试两份班费代码", reply: () => v3([3, 20]), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "两份都全对。那到底用哪一份？"]] },
    again: { label: "只能留三个人数，挑一组。还能再加一个：", base: "用这几个人数，试试两份班费代码", groups: [["set", "挑一组人数", ["1、2、3", "9、11、20", "0、9、10"]], ["more", "再加一个", ["再加刚好 10 人", "再加 50 人"]]], say: says("用这几个人数，试试两份班费代码："), need: 0, reply: s => v3(v3n(s)),
      mio: [["lead", "想一想需求里的那个数，再挑。"], s => (s.set === 2 ? ["love", "三个就够了：没有人、差一个、刚好满。"] : s.more === 0 ? ["love", "加上 10 人，马上就分出来了。"] : s.more === 1 ? ["dots", "50 人早就满了，两份都会减。"] : s.set === 0 ? ["dots", "1、2、3 都离 10 人好远，减钱那一步没走到。"] : ["dots", "9 和 11 就挨着 10，偏偏把 10 跳过去了。"])] },
    compare: { toggle: "加上刚好 10 人", off: { set: 1 }, on: { set: 1, more: 0 }, mio: [["normal", "9、11、20，看着很认真，两份还是一样。"], ["happy", "多一个 10 人，第一份就现了原形。"]], quiz: { q: "只能留三个用例，哪一组最好？", o: ["1、2、3", "9、11、20", "0、9、10"], a: 2, why: "0 看没人时对不对，9 看不该减的，10 看刚好该减的。" } },
    trial: asks("换个情境：读书积分，每本 2 分，满 5 本再多加 3 分。先想好用例和期望，再补上代码。", [
      { say: p("先不看代码。你要拿哪三个本数去试？写下来。"), mio: ["lead", "需求里的那个数是几？它和它前面的都要试。"], key: /(?=[\s\S]*(?<!\d)5(?!\d))(?=[\s\S]*(?<!\d)[0-4](?!\d))(?:[\s\S]*?\d+(?!\d)){3}/, eg: "0、4、5", why: "好，刚好 5 本和不到 5 本的都有了。", no: "要写三个数。刚好 5 本的要有，不到 5 本的也要有。" },
      { say: p("再写期望：刚好 5 本，该得几分？"), mio: ["ask", "先算每本 2 分，再看满没满 5 本。"], key: /(?<!\d)13(?!\d)|十三/, eg: "13", why: "对，5 × 2 = 10，满 5 本再加 3，是 13 分。", no: "5 本每本 2 分，是 10 分。刚好 5 本算不算「满 5 本」？" },
      { say: code("py", "def points(books):\n    total = books * 2\n    ＿＿＿＿\n        total = total + 3\n    return total") + p("现在看代码。空着的那行用哪一句？拿 4 本和 5 本想一想。"), mio: ["dots", "你写的期望：5 本得 13 分。4 本呢？"], opts: ["`if books >= 5:", "`if books > 5:", "`if books >= 4:"], a: 0, why: "对。0 本得 0 分，4 本得 8 分，5 本得 13 分，和期望一样。", no: ["", "5 不大于 5，刚好 5 本就只得 10 分，和你写的 13 对不上。", "那 4 本也会加 3 分，得 11 分。4 本还没满 5 本。"] },
    ], ["love", "用例先想好，代码写成什么样都带不偏你。"]),
    finish: { text: "你先照着需求想好用例，再用它们分出了两份代码。", points: ["先照需求想好用例，再看代码。", "用0、9、10人查两种价格。", "用例不在多，要能让对的和错的分出来。"] },
  },
  V4: {
    prop: { chat: ["修好了！", "没带证的也能借？"] }, tag: RAN, ask: "AI 说“修好了”，你信吗？", lead: "修完再测一遍，看看别的地方有没有坏。", mio: ["joy", "修好了修好了！你说的那个毛病，我试过，没了！"],
    task: { title: "它试一个，你试四个", text: "图书角借书：没有借书证不能借，已经借了 3 本或更多不能再借。原来的代码在“刚好 3 本”时出错，请 AI 来修。", cards: [["one", "信它一句话", "它只试了刚好 3 本"], ["many", "旧用例再跑", "2 本、4 本、没有证，也都跑一遍"]], mio: ["dots", "我只看了你说的那一处。别的地方，我没看。"] },
    first: { label: "先请 AI 修：", chip: "“刚好 3 本”还让借，帮我修一下", reply: () => p("修好了，刚好 3 本现在不能借。") + v4({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "3 本真的好了。不过，代码怎么变短了？"]] },
    again: { label: "换一份代码看，再加几个旧用例：", groups: [["v", "看哪一份", ["原来的代码", "AI 修改后的代码", "两处都对的版本"]], ["a", "没借满", ["借了 2 本，有证"]], ["b", "借多了", ["借了 4 本，有证"]], ["c", "没有证", ["借了 1 本，没有证"]]], say: says("刚好 3 本照样试，再看："), need: 0, reply: v4,
      mio: [["lead", "刚好 3 本每次都会试。不挑代码，就看 AI 修改后的。"], s => { const n = [s.a, s.b, s.c].filter(v => v === 0).length; return s.v === 0 ? (s.c === 0 ? ["ask", "原来的错在 3 本。可没有证的，它拦得住。"] : ["ask", "这是原来的代码，刚好 3 本还让借。"]) : s.v === 2 ? (n === 3 ? ["love", "四个用例全对。这回才是真的修好了。"] : ["happy", "这份都对。旧用例加齐了，再说修好。"]) : s.c === 0 ? ["warn", "没有证的也能借了！我把查借书证的两行弄丢了。"] : ["dots", "都对得上。原来就对的那几个，都试过了吗？"]; }] },
    compare: { toggle: "再试没有证的", off: { v: 1, a: 0, b: 0 }, on: { v: 1, a: 0, b: 0, c: 0 }, mio: [["normal", "2 本、3 本、4 本都对，好像真修好了。"], ["warn", "修好了 3 本，弄丢了借书证。修一处，坏一处。"]], quiz: { q: "AI 这次修改怎么样？", o: ["全修好了", "3 本的问题修好了，但把借书证的检查弄丢了", "什么都没修"], a: 1, why: "新毛病它没说，因为它自己也没试。你试了，才知道。" } },
    trial: asks("换个情境：闹钟周一到周五响，周末不响。原来周五不响，AI 改了一下，说修好了。代码里 1 是周一，7 是周日。", [
      { say: code("py", ring(7)[0]) + p("周五确实响了。挑一天再试，看它有没有弄坏别的。"), mio: ["lead", "点一天，我就拿它去跑。"], ...hunt(ring(7)[1], ring(7)[2], [[1], [5], [7], [6]], week), why: "抓到了。周六该睡懒觉，它也响了。" },
      { say: p("它又弄坏了一处。你怎么回它？写一句，说清哪天不对、该怎样。"), mio: ["ask", "别只说「还是不对」。说清是哪一天。"], key: /六|周末|6/, eg: "周六不该响，周末两天都不响，改完把七天都试一遍", why: "这样说，它就知道改哪里了。", no: "说清是哪一天不对。它才知道该改哪里。" },
      { say: p("AI 说：“这次真的修好了。”你把七天都跑了一遍：") + run(...ring(6), [1, 2, 3, 4, 5, 6, 7].map(d => [d]), week) + p("收不收？"), mio: ["dots", "看它说的，还是看表里的？"], opts: ["它说“真的”修好了，收", "它错过两次，不收", "七天都对得上，收"], a: 2, why: "对。收不收看证据，不看它说得多肯定，也不看它错过几次。", no: ["是该收，可理由不对。上次它也说修好了。", "以前错过，是以前的事。这次七天都对得上，就可以收。", ""] },
    ], ["love", "我说修好了不算，你试过才算。"]),
    finish: { text: "你把旧用例重跑了一遍，抓到 AI 修一处、坏一处。", points: ["修好新问题后，也要重试原来正确的情况。", "AI 说修好了，只是一句话，跑出来的结果才是证据。", "告诉 AI 哪个用例不对、应该怎样，它才好改。"] },
  },
  V6: {
    prop: { bars: [["优秀 90 分起", .95], ["合格 60 分起", .7], ["再练练", .4]] }, tag: RAN, ask: "AI 交来的代码，你收不收？", lead: "选几组分数试一试，再决定收不收这份代码。", mio: ["normal", "我会交两次。有没有毛病，我不告诉你。"],
    task: { title: "你来当验收的人", text: "需求：90 分及以上是“优秀”，60 到 89 分是“合格”，60 分以下是“再练练”。挑几个分数去试，再说收还是不收。", cards: [["one", "第一次交来的", "也许有问题，也许没有"], ["many", "第二次交来的", "拿同一组分数，再查一遍"]], mio: ["dots", "需求里有两条线。你先想好要试哪几个分数。"] },
    first: { label: "先随手试三个分数：", chip: "用 30 分、75 分、95 分，试第一次交来的代码", reply: () => v6(0, [30, 75, 95]), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "三句评语都出现了，还都对。那就收？"]] },
    again: { label: "挑一份代码，再挑三个分数：", base: "我来验收，用这几个分数试", groups: [["v", "哪一份", ["第一次交来的代码", "第二次交来的代码"]], ["lo", "合格线附近", ["59 分", "60 分"]], ["hi", "优秀线附近", ["89 分", "90 分"]], ["end", "两头", ["0 分", "100 分"]]], say: says("我来验收，用这几个分数试："), need: 1, reply: s => v6(s.v, [[59, 60][s.lo], [89, 90][s.hi], [0, 100][s.end]]),
      mio: [["lead", "想好了再点。哪几个分数，最容易让它露馅？"], s => (s.v ? (s.lo && s.hi ? ["love", "两条线都对了。同一组分数再查过，可以收。"] : ["ask", s.lo || s.hi ? "都对。可还有一条线没踩到，再试一次再收？" : "都对。可 60 和 90 还没试，再试一次再收？"]) : s.lo && s.hi ? ["love", "两条线都错了。不收，让它把 60 和 90 都改好。"] : s.lo ? ["warn", "60 分该是合格。不收！90 分那条线也查查。"] : s.hi ? ["warn", "90 分该是优秀。不收！60 分那条线也查查。"] : ["dots", "三个都对。可 60 和 90 一个都没试，别急着收。"])] },
    compare: { toggle: "换成第二次交来的", off: { v: 0, lo: 1, hi: 1, end: 1 }, on: { v: 1, lo: 1, hi: 1, end: 1 }, mio: [["warn", "第一次交来的：60 分和 90 分都判低了。"], ["happy", "第二次交来的：同样三个分数，全对。"]], quiz: { q: "第一次交来的代码，收不收？", o: ["收，全部通过", "不收，有一处边界不对", "不收，有两处边界不对"], a: 2, why: "60 分判成了“再练练”，90 分判成了“合格”，两条线都少了等号。" } },
    trial: asks("换个情境：看下雨的可能性，决定带不带伞。70 及以上“带伞”，30 到 69“看看天”，30 以下“不用带”。你来验收，这次不替你打勾。", [
      { say: p("先写下你要试的数，至少四个。"), mio: ["lead", "两条线在哪儿？线上的、线下一点的，都写上。"], key: /(?=[\s\S]*(?<!\d)30(?!\d))(?=[\s\S]*(?<!\d)70(?!\d))(?:[\s\S]*?\d+(?!\d)){4}/, eg: "29、30、69、70", why: "两条线都有了。下面我用这六个数来跑：0、29、30、69、70、100。", no: "至少四个数。30 和 70 这两条线，都要正好踩上。" },
      { say: p("第一次交来的，打印的顺序和那六个数一样：") + shown(...tip(">", ">="), RAIN) + p("收不收？"), mio: ["dots", "一个一个数，第五个是 70 的结果。"], opts: ["收，全部通过", "不收，有一处边界不对", "不收，有两处边界不对"], a: 1, why: "对。70 该“带伞”，它说“看看天”。30 那条线是好的。", no: ["再数一遍：第五个是 70，需求说 70 及以上带伞。", "", "30 判成“看看天”是对的。只有一条线有毛病。"] },
      { say: p("第二次交来的，还是那六个数：") + shown(...tip(">=", ">="), RAIN) + p("收不收？"), mio: ["ask", "用同一组数再查一遍。"], opts: ["收，六个用例都通过", "不收，30 还是错的", "不收，70 还是错的"], a: 0, why: "对，六个都和需求一样，可以收。", no: ["", "第三个是 30，打印“看看天”，和需求一样。", "第五个是 70，这次打印“带伞”，已经改好了。"] },
      { say: p("tip 收下了。用它数一周里有几天要带伞，空着的那行写哪句？") + code("py", "def count_rainy(week):\n    count = 0\n    for rain in week:\n        ＿＿＿＿\n            count = count + 1\n    return count"), mio: ["dots", "哪一句不用自己再写一遍那条线？"], opts: ["`if rain > 70:", '`if tip(rain) == "看看天":', '`if tip(rain) == "带伞":'], a: 2, why: "对。tip 已经查过了，直接用它，就不会把那条线又写错一遍。", no: ["刚好 70 的那天就漏掉了。那条线又写错了一遍。", "这样数的是“看看天”的日子，不是带伞的。", ""] },
    ], ["love", "收还是不收，你都说得出为什么。验收合格！"]),
    finish: { text: "你选好分数，查了两份代码，自己决定了收不收。", points: ["有一个分数线上的结果算错，就还得修。", "用同一组输入把修好的版本再测一遍。", "收不收，看用例的结果，不看它像不像对的。"] },
  },
  R4: {
    prop: { board: ["门票", "总分", "最长的词", "改？", "不改？"] }, tag: RAN, ask: "AI 写的代码，一定要改吗？", lead: "试试 AI 写的三段代码，决定哪段要改。", mio: ["doubt", "三段都是我写的。也许有毛病，也许全对。我不说。"],
    task: { title: "先拿到证据，再说改不改", text: "一段一段来：读需求，挑例子去试，再决定。有毛病就改，没毛病就别动。猜对了不算，要说得出证据。", cards: [["bad", "不试就改", "好的代码也可能被改坏"], ["ok", "试过再定", "对不上才改，都对就放着"]], mio: ["dots", "不用改，也是一种答案。你敢选吗？"] },
    first: { label: "先不试，全都重写：", chip: "三段代码都给我重写一遍吧", reply: () => p("好的，都重写了。算总分的那段，我换了个写法，先拿第一个分数，再加后面的：") + code("py", "def total_score(scores):\n    total = scores[0]\n    for s in scores[1:]:\n        total = total + s\n    return total\n\nprint(total_score([3, 4]))\nprint(total_score([]))", "7\nIndexError", "空名单报错了") + p("[3, 4] 还是 7。空名单原来得 0，现在没有第一个分数可拿，出错了。"), mio: [["lead", "点一下那句话，再点「送出」。"], ["warn", "糟了。没先试一试就重写，反而写坏了一处。"]] },
    again: { label: "挑一段，试一试，再下决定：", base: "先别重写，我一段一段查", groups: [["w", "看哪一段", ["门票", "总分", "最长的词"]], ["t", "拿什么试", ["试几个普通的例子", "试几个特别的例子"]], ["d", "你的决定", ["不用改", "要改"]]], say: says("先别重写，我一段一段查："), need: 1, reply: r4,
      mio: [["lead", "特别的例子，就是刚好到线、空的、一样长的那些。"], s => (!s.t ? (s.d ? ["ask", "说要改，得指得出哪一行错。现在还指不出来。"] : ["dots", "也许真不用改。可特别的例子还没试呢。"]) : s.w === 1 ? (s.d ? ["warn", "它没毛病呀。别手痒，改了可能更糟。"] : ["love", "对，不用改。试过了才敢这么说。"]) : s.d ? ["love", "对，要改。你手里有证据，指得出是哪一个。"] : ["ask", "再看看表，有一行对不上。这段得改。"])] },
    compare: { toggle: "换特别的例子，再决定", off: { w: 2, t: 0, d: 0 }, on: { w: 2, t: 1, d: 1 }, mio: [["normal", "普通的词都对，于是说不用改。"], ["happy", "两个词一样长，毛病出来了。决定也跟着变了。"]], quiz: { q: "算总分的那段代码，改不改？", o: ["不用改，四个用例都通过", "要改，空名单算错了", "要改，少加了一个"], a: 0, why: "空名单得 0，5 得 5，3 和 4 得 7，两个 0 得 0。没有错，就不动它。" } },
    trial: asks("再来两段新的。一样不告诉你有没有毛病：看结果，自己决定要不要改。", [
      { say: p("需求：把苹果平均分，每人拿到一样多的整个苹果，分不完的留着。算每人几个。") + shown("def each(apples, kids):\n    return apples // kids", (a, k) => Math.floor(a / k), [[7, 2], [6, 3], [2, 5]]) + p("// 是只要整数的除法。这段改不改？"), mio: ["lead", "三个结果：7 个 2 人、6 个 3 人、2 个 5 人。"], opts: ["要改，7 个 2 人分应该是 3.5", "不用改，三个都和需求一样", "要改，2 个 5 人分不该是 0"], a: 1, why: "对。每人 3 个、2 个、0 个，都是整个的，剩下的留着。不用改。", no: ["需求说要整个的苹果。每人 3 个，剩 1 个留着，没错。", "", "2 个苹果 5 个人，每人一个整的都分不到，就是 0。"] },
      { say: p("需求：比谁跑得快，用时少的赢，一样快就是“平手”。") + code("py", 'def faster(lan, che):\n    if lan < che:\n        return "小岚"\n    return "小澈"') + p("挑一组成绩去试，看它要不要改。"), mio: ["ask", "普通的都试过了？那特别的是哪一组？"], ...hunt((a, b) => (a < b ? "小岚" : "小澈"), (a, b) => (a < b ? "小岚" : a > b ? "小澈" : "平手"), [[12, 15], [15, 12], [13, 13]], (a, b) => `小岚 ${a} 秒，小澈 ${b} 秒`), why: "抓到了。都是 13 秒，该是平手，它说小澈赢了。这段要改。" },
      { say: p("补上一行，把它改好：") + code("py", 'def faster(lan, che):\n    ＿＿＿＿\n        return "平手"\n    if lan < che:\n        return "小岚"\n    return "小澈"'), mio: ["dots", "什么时候才是平手？"], opts: ["`if lan <= che:", "`if lan > che:", "`if lan == che:"], a: 2, why: "对，两个 = 是问「一样吗」。别的行都没动，原来对的还是对的。", no: ["那小岚跑得更快的时候，也会变成平手。", "那小澈跑得更快的时候，会变成平手。", ""] },
    ], ["love", "该改的改，不该改的不动。两样你都会了。"]),
    finish: { text: "你试了几段代码，分清了哪段要改、哪段不用动。", points: ["先按要求试一遍，再决定要不要改。", "没毛病的代码别乱动，一改可能就坏了。", "刚好到线的、空的、一样长的，都要试一试。"] },
  },
  W20: {
    prop: { web: ["两队计分板", "红队 0", "蓝队 1 ？", "重新开始"] }, tag: "真的网页，可以按", ask: "按了“重新开始”，真的归零了吗？", lead: "给运动会做一块两队计分板，把每个按钮都照请求试一遍。", mio: ["happy", "运动会要开始啦！计分板交给我，按钮一个都不少。"],
    task: { title: "同一块计分板，说清怎么归零", text: "两个队各有分数和一个“+1”，还有一个“重新开始”。做好以后别只看，把每个按钮都按一遍。", cards: [["short", "只要个按钮", "没说按下去以后怎样"], ["clear", "说清按下去怎样", "“两队都回到 0”，一试就知道"]], mio: ["dots", "按钮摆在那儿，不等于按下去是对的。"] },
    first: { label: "先只说要个按钮：", chip: "做一块两队计分板，再放一个“重新开始”按钮", reply: () => p("做好了，点点看。") + w20page({ names: ["甲队", "乙队"] }), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "先给两队都加几分，再按「重新开始」。看见什么了？"]] },
    again: { label: "再说清几件事：", groups: [["teams", "哪两队", ["红队和蓝队", "海豚队和雄鹰队"]], ["reset", "重新开始时", ["重新开始要好用一点", "两队都回到 0"]], ["lead", "分数下面加一行", ["哪队分高就写哪队领先，一样就写打平", "写得热闹一点"]]], say: says("做一块两队计分板，再放一个“重新开始”按钮。要求："), need: 0, reply: w20,
      mio: [["lead", "一样一样加，送出以后每个按钮都按按看。"], s => (s.reset === undefined ? ["warn", "第二队的分没归零！你没说，我也没发现。"] : s.reset === 0 ? ["dots", "「好用一点」是怎样？我猜不出来，毛病还在。"] : s.lead === 0 ? ["love", "两队都归零，谁领先也写对了。你再按一遍？"] : s.lead === 1 ? ["dots", "归零对了。可「热闹一点」没说要写谁领先。"] : ["happy", "两队都归零了。还可以加一行，写出谁领先。"])] },
    compare: { toggle: "说清两队都回到 0", off: { teams: 0, lead: 0 }, on: { teams: 0, lead: 0, reset: 1 }, mio: [["warn", "看着一样，可按完重新开始，蓝队还领先。"], ["happy", "这回两队都是 0，打平，可以开下一场了。"]], quiz: { q: "怎么按，才能发现「重新开始」有毛病？", o: ["两队都加几分，再按重新开始", "一打开就按重新开始", "只给红队加分，再按重新开始"], a: 0, why: "本来就是 0 的，看不出归没归零。两队都有分，才查得全。" } },
    trial: asks("换个情境：班会要投票选吃什么，AI 做了一块投票板。每个按钮都按一按，找出毛病，告诉它怎么改。", [
      { say: p("先投几票，再按「撤回上一票」。哪里不对？") + vote(), mio: ["lead", "每按一下，就看看三个票数，再看看一共几票。"], opts: ["投票的时候，票数不动", "撤回以后，三样都变成 0 票", "撤回以后，总数少了，那一样没少"], a: 2, why: "找到了。总数减了 1，投的那一样还是原来的票数，加起来对不上。", no: ["再投一票看看：那一样加 1，总数也加 1，没错。", "按撤回以后，三样的票数一个也没变。再看看是谁变了。", ""] },
      { say: p("写一句话告诉 AI：按撤回以后，应该怎样？"), mio: ["ask", "说一句能试出来的话。"], key: /减|少|退|扣|去掉|对得上/, eg: "按撤回，刚才投的那一样也要减 1 票", why: "好，这句能试：投一票，撤回，看它减没减。", no: "按下撤回，刚才投的那一样，票数应该怎么变？" },
      { say: p("它改好了：") + vote(1) + p("现在怎么查，最放心？"), mio: ["dots", "有没有哪种按法，你还没试过？"], opts: ["投一票，撤回，对了就行", "每个都投、都撤，没票时也按一下撤回", "看看颜色和字有没有变"], a: 1, why: "对。没票的时候也按过了，没有变成 -1 票，这才放心。", no: ["撤回要看。可别的按钮有没有被改坏，也得按一按。", "", "颜色没变，不等于按下去是对的。"] },
    ], ["love", "每个按钮都按过，运动会和班会都能用了。"]),
    finish: { text: "你做出一块计分板，按出了藏在“重新开始”里的毛病。", points: ["按钮按下去该怎样，要在请求里说清。", "先弄出几分，再按归零，才看得出归没归零。", "改好一处，每个按钮再按一遍。"] },
  },
  Z2: {
    prop: { table: [["小岚", "页数"], ["周一", "12"], ["周二", "0"], ["周三", "9"]] }, tag: RAN, db: { checkins: CHECKINS }, ask: "读了 0 页的那天，算打卡吗？", lead: "用0页记录试程序，再把读书榜查清楚。", mio: ["doubt", "小岚周二来打卡了，可是读了 0 页。我该数几天？"],
    task: { title: "有 0 的那天，放不放进去试", text: "晨读角要数打卡天数。规矩是：有记录就算打过卡，读了0页也算。先查程序，再查用它做出来的榜单。", cards: [["one", "只试读了书的", "两天都有页数：[12, 9]"], ["many", "把 0 页也放进去", "三天里有一天是 0：[12, 0, 9]"]], mio: ["dots", "0 加进去，总页数不变。那天数呢？"] },
    first: { label: "先试两天都读了书的：", chip: "用 [12, 9] 试试数打卡天数的程序", reply: () => z2({ l: 0 }), mio: [["lead", "点一下那句话，再点「送出」。"], ["normal", "两天，数出 2。对上了。可小岚的 0 页还没试。"]] },
    again: { label: "换一份记录，换一种算法：", base: "帮我查查晨读角的程序", groups: [["l", "拿哪份记录试", ["[12, 9]", "[12, 0, 9]", "[0]", "空列表"]], ["w", "算什么", ["数打卡天数", "加总页数"]], ["c", "代码里的条件", ["条件写成 p > 0", "条件写成 p >= 0"]]], say: says("帮我查查晨读角的程序："), need: 1, reply: z2,
      mio: [["lead", "三行都挑一个。看看哪种记录，会让它算错。"], s => { const zero = s.l === 1 || s.l === 2; return s.w ? (zero ? ["happy", "加页数时，0 加不加都一样，所以怎么写都对。"] : ["normal", "总页数对得上。换成带 0 页的，数数天数看？"]) : s.c ? (zero ? ["love", "对了。读了 0 页的那天，也数上了。"] : ["happy", "对得上。再拿带 0 页的试一次，才放心。"]) : zero ? ["warn", "少了一天！p > 0 把读了 0 页的那天丢掉了。"] : s.l === 3 ? ["dots", "空的得 0，没错。可这里面也没有 0 页呀。"] : ["dots", "对得上。可这份记录里没有 0 页，毛病还藏着。"]; }] },
    compare: { toggle: "把 0 页也放进去试", off: { l: 0, w: 0, c: 0 }, on: { l: 1, w: 0, c: 0 }, mio: [["normal", "没有 0 页，程序看着好好的。"], ["warn", "放进一个 0 页，就少数了一天。"]], quiz: { q: "哪个测试例子能让这个错误露出来？", o: ["[12, 9]", "[12, 0, 9] 或 [0]"], a: 1, why: "条件是 p > 0，只有碰到 0 页那天才会漏。没有 0，就碰不到它。" } },
    trial: asks("程序查好了，AI 照打卡表做了一张读书榜，看着很整齐。交出去之前，拿原来的打卡表一个一个对。", [
      { say: table(["谁", "哪天", "几页"], CHECKINS.rows) + p("AI 做的榜单：") + table(["名次", "谁", "总页数"], [[1, "小澈", 30], [2, "小岚", 29], [3, "小禾", 20]]) + p("哪个数字和打卡表对不上？"), mio: ["lead", "从打卡表里挑出一个人的，加一加，再对榜单。"], opts: ["小澈 30 页", "小岚 29 页", "小禾 20 页"], a: 1, why: "找到了。小岚的几天加起来，不是 29。", no: ["小澈是 8 + 15 + 7 = 30，对得上。换一个人。", "", "小禾是 10 + 10 = 20，对得上。换一个人。"] },
      { say: p("只把小岚的记录查出来：") + sql("SELECT student, day, pages FROM checkins WHERE student = '小岚'", CHECKINS.cols, CHECKINS.rows.filter(r => r[0] === "小岚")) + p("榜单上小岚的总页数该改成几？写一个数。"), mio: ["ask", "三天加起来。AI 好像把别人的页数也加给她了。"], key: /(?<!\d)21(?!\d)|二十一/, eg: "21", why: "对，12 + 0 + 9 = 21。29 是多加了小澈周一的 8 页。", no: "把小岚的三条加起来：12 + 0 + 9。" },
      { say: p("榜单上还要写每人打卡几天。小岚该写几天？"), mio: ["dots", "周二那天读了 0 页，可是有记录。"], key: THREE, eg: "3", why: "对，三天。周二有记录，就算打过卡。", no: "规矩是有记录就算。数一数小岚有几条记录，0 页的也数。" },
      { say: p("AI 说：“榜单已经检查过了，没有问题。”你靠什么放心交出去？"), mio: ["ask", "刚才那个 29，它也没说有问题。"], opts: ["每个数都能从打卡表里加出来", "它说检查过了", "名次从高到低，排得很整齐"], a: 0, why: "对。每个数都指得出是从哪几条记录来的，才算查清楚。", no: ["", "29 页那次，它也没觉得有问题。", "有错的那张也排得很整齐，小岚照样是第二名。"] },
    ], ["love", "程序查过，数字也对过。这张榜可以贴出去了。"]),
    finish: { text: "你用 0 页那天查出了程序的毛病，又把榜单对了一遍。", points: ["把0页也放进测试，才知道会不会漏记。", "回原表才能查到是谁、哪天、读了几页。", "榜单看着整齐，数字也可能是错的。"] },
  },
};
