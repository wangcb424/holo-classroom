// Python 基础和「列表与循环」那一章
import { p, dim, code, table, asks, page, mark, esc } from "./kit.js";

// ---------- D1 变量会变，赋值有顺序 ----------
// 按「什么时候复制、中间加几」拼出代码，顺便记下每一行做完以后盒子里是什么
const copy = ({ when = 0, add = 0 }) => {
  const n = [3, 10][add], lines = ["cards = 4", `cards = cards + ${n}`, "cards = cards - 2"]; lines.splice(when + 1, 0, "backup = cards"); let c, b;
  const rows = lines.map(l => { if (l[0] === "b") b = c; else c = l.includes("+") ? c + n : l.includes("-") ? c - 2 : 4; return { r: [l, c, b ?? "还没有"], c: l[0] === "b" ? "ok" : "" }; });
  return code("py", [...lines, "print(cards, backup)"].join("\n"), `${c} ${b}`) + table(["做完这一行", "cards", "backup"], rows);
};

// ---------- 这一批共用的 ----------
const py = (lines, out, note) => code("py", lines.join("\n"), out?.join("\n"), note), arr = a => `[${a.map(v => (typeof v === "string" ? `"${v}"` : v)).join(", ")}]`;
const pick = groups => ({ groups, say: s => "`" + groups.filter(g => s[g[0]] >= 0).map(g => g[2][s[g[0]]].replace(/^`/, "")).join("\n") }); // 词块里有代码的，送出去一行一句，不夹句号
const HAND = { ph: "写在这里。代码里的标点用英文的" };
// 自己写一行代码：空格多少、标点是不是全角都放过。ways 是几种写法，对上一种就行
const typed = (...ways) => new RegExp(`^\\s*(${ways.map(l => l.match(/[\w一-龥]+|\S/g).map((t, i, a) => (i ? (/^\w/.test(t) && /\w$/.test(a[i - 1]) ? "\\s+" : "\\s*") : "") + (/[\w一-龥]/.test(t) ? t : `[\\${t}${String.fromCharCode(t.charCodeAt(0) + 0xfee0)}${t === '"' ? "'“”" : ""}]`)).join("")).join("|")})\\s*$`);
// 排顺序：每行前面有号码，把号码按先后写出来。ways 是排得通的几种，像 "431"
const sort = (goal, lines, ways) => ({ say: p(goal) + py(lines.map((l, i) => "①②③④"[i] + " " + l)) + p("把号码按先后写下来："), key: new RegExp(`^[^\\d①-④]*(${ways.map(w => [...w].map(d => `[${d}${"①②③④"[d - 1]}]`).join("[^\\d①-④]*")).join("|")})[^\\d①-④]*$`), eg: [...ways[0]].join(" ") });
// 一个循环走一遍：sum 每轮都加，big 只数过了门槛 gate 的。zero 是写进循环里的那个清零，loud 是缩进去的那个 print。cols 是表里要看的几列
const tally = ({ name = "counts", list, sum, big, gate, zero, loud, cols }) => {
  const keys = [sum, big].filter(Boolean), box = Object.fromEntries(keys.map(k => [k, 0])), out = [];
  const src = [`${name} = ${arr(list)}`, ...keys.filter(k => k !== zero).map(k => `${k} = 0`), `for n in ${name}:`, zero && `    ${zero} = 0`, sum && `    ${sum} = ${sum} + n`, big && `    if n > ${gate}:\n        ${big} = ${big} + 1`, ...keys.map(k => `${k === loud ? "    " : ""}print(${k})`)].filter(Boolean);
  const rows = list.map((n, i) => { if (zero) box[zero] = 0; const was = box[sum], ok = n > gate; if (sum) box[sum] += n; if (big && ok) box[big]++; if (loud) out.push(box[loud]); return cols.map(([, k]) => ({ i: i + 1, n, was, ok: ok ? "成立" : "不成立", ...box })[k]); });
  for (const k of keys) if (k !== loud) out.push(box[k]);
  return { ...box, html: py(src, out) + table(cols.map(c => c[0]), rows) };
};

// ---------- D2 条件判断要看边界 ----------
const AGES = [11, 12, 13], OPS = [[">", a => a > 12], [">=", a => a >= 12], ["==", a => a === 12]];
const door = ({ age = 1, op = 0 }) => {
  const a = AGES[age], [sign, test] = OPS[op], got = test(a) ? "开放组" : "准备组", want = a >= 12 ? "开放组" : "准备组";
  return py([`age = ${a}`, `if age ${sign} 12:`, '    group = "开放组"', "else:", '    group = "准备组"', "print(group)"], [got]) + table(["看什么", "结果"], [[`${a} ${sign} 12`, test(a) ? "成立，走上面" : "不成立，走 else"], ["程序放进", got], { r: ["规矩说该进", want], c: got === want ? "ok" : "bad" }]);
};

// ---------- D3 循环里的累计 ----------
const RANGE = [[1, 4], [1, 5], [0, 5], [1, 3]];
const give = ({ range = 0, add = 0 }) => {
  const [from, to] = RANGE[range], ns = Array.from({ length: to - from }, (_, i) => from + i), lost = [1, 2, 3, 4].filter(n => !ns.includes(n)); let t = 0;
  const rows = ns.map((n, i) => [i + 1, n, `加 ${add ? n : 1}`, (t += add ? n : 1)]);
  return py(["tickets = 0", `for number in range(${from}, ${to}):`, `    tickets = tickets + ${add ? "number" : 1}`, "print(tickets)"], [t]) + table(["第几轮", "number", "这轮", "tickets"], rows) + p((lost.length ? `${lost.join("、")} 号没拿到。` : from ? "1 到 4 号都拿到了，没有多发。" : "1 到 4 号都拿到了，还多发了一张 0 号。") + (add ? `发出去 ${ns.length} 张，tickets 却是 ${t}。` : ""));
};

// ---------- D4 列表与字典 ----------
const AT = [["scores", 1], ["scores", 3], ["slots", "绘画"], ["slots", "书法"]];
const drawer = ({ at = 0, how = 0 }) => {
  const [box, k] = AT[at], list = box === "scores", was = list ? { 0: 3, 1: 5, 2: 2 } : { 绘画: 3, 机器人: 2 }, now = { ...was }, spot = `${box}[${list ? k : `"${k}"`}]`, err = !(k in was) && (list || how < 2); // 字典里没有的名字：直接放值是新开一格，先读再加减才报错
  if (!err) now[k] = how === 2 ? 10 : was[k] + [1, -1][how];
  const out = err ? (list ? "IndexError" : "KeyError") : list ? arr(Object.values(now)) : `{${Object.entries(now).map(([n, v]) => `'${n}': ${v}`).join(", ")}}`;
  return py([list ? "scores = [3, 5, 2]" : 'slots = {"绘画": 3, "机器人": 2}', `${spot} = ${how === 2 ? 10 : `${spot} ${"+-"[how]} 1`}`, `print(${box})`], [out], err ? `（报错：没有${list ? "这个编号" : "这个名字"}）` : "") + table([list ? "编号" : "名字", "原来", "现在"], Object.entries(now).map(([n, v]) => ({ r: [n, was[n] ?? "没有", v], c: v === was[n] ? "" : "ok" }))) + (err ? p(list ? "只有 0、1、2 号三格，没有 3 号。一格也没改成。" : "没有叫「书法」的抽屉，拿不出数来加减。") : "");
};

// ---------- D5 函数的参数和返回值 ----------
const bonus = ({ n = 0, how = 0, use = 0 }) => {
  const v = [3, 10][n], r = v + 2;
  return py(["def add_bonus(score):", "    " + ["return score + 2", "print(score + 2)", "score + 2"][how], "", `final = add_bonus(${v})`, `print(final${use ? " + 1" : ""})`], [...(how === 1 ? [r] : []), use ? (how ? "TypeError" : r + 1) : how ? "None" : r], use && how ? "（报错：None 不能加 1）" : "") + table(["看哪里", "是什么"], [["送进去的 score", v], ["机器自己显示的", how === 1 ? r : "没有"], { r: ["交回来，放进 final", how ? "None，没有结果" : r], c: how ? "bad" : "ok" }]);
};

// ---------- D6 找出报名程序的问题 ----------
const NAMED = [[12, 12, 12], [9, 10, 11]];
const signup = ({ cond, add, list }) => {
  const ages = NAMED[list] ?? [11, 12, 13], want = ages.filter(a => a >= 12).length, sign = cond === 0 ? ">=" : ">"; let c = 0;
  const rows = ages.map(a => { const ok = cond === 0 ? a >= 12 : a > 12, x = add === 0 ? 1 : a; if (ok) c += x; return [a, ok ? "成立" : "不成立", ok ? `加 ${x}` : "不加", c]; });
  return py([`ages = ${arr(ages)}`, "count = 0", "# 年满12岁的报名者，每人计一次", "for age in ages:", `    if age ${sign} 12:`, `        count = count + ${add === 0 ? 1 : "age"}`, 'print("符合条件", count)'], [`符合条件 ${c}`]) + table(["age", `${sign} 12 吗`, "这轮", "count"], rows) + `<p>照规矩自己数：该有 ${want} 人。${mark(c === want ? "对上了" : "对不上", c === want)}</p>`;
};

// ---------- W21 零花钱账本 ----------
const WEEKS = [["开学第一周", [["买练习本", 5], ["坐公交", 4], ["买牛奶", 3], ["修自行车", 8], ["买贴纸", 2]]], ["运动会那周", [["买彩笔", 7], ["吃早点", 6], ["坐公交", 4], ["买跳绳", 9], ["买信封", 3]]]], CLUB = [["买星图", 12], ["买电池", 6], ["租帐篷", 20], ["买热可可", 9], ["坐车", 8]];
// 点一笔就划掉，不算它。from、to 是从第几笔加到第几笔：写错了，就有一笔怎么点总数都不动
const ledger = (items, { who, when, name = "零花钱账本", budget = 0, keep = 0, from = 0, to = items.length }) => page(`<style>body{background:#dcfce7}main{background:#fff;border-radius:16px;padding:14px 16px;max-width:380px;margin:auto}h1{color:#14532d;margin:0}small{color:#15803d;font-weight:700}#l button{display:flex;justify-content:space-between;width:100%;background:none;color:inherit;border-radius:0;border-bottom:1px dashed #86efac;padding:8px}#l .off{text-decoration:line-through;color:#64748b}.s{padding:5px 12px;border-radius:10px;background:#f0fdf4;font-weight:700;color:#14532d}#k{background:#fef9c3;color:#713f12}</style><main><small>给${esc(who)}</small><h1>${esc(name)}</h1><p>${esc(when)}${budget ? ` · 每周预算 ${budget} 元` : ""}</p><div id="l"></div><p class="s" id="t"></p><p class="s" id="r"></p>${keep ? '<p class="s" id="k"></p>' : ""}</main><script>const a=${JSON.stringify(items)},on=a.map(()=>true),B=${budget},K=${keep};function sum(){let n=0;for(let i=${from};i<${to};i++)if(on[i])n+=a[i][1];t.textContent="一共花了 "+n+" 元";r.textContent=B?"还剩 "+(B-n)+" 元":"还剩：没说预算，算不出";if(K)k.textContent="最少留 "+K+" 元："+(B?B-n>=K?"还够用":"要省着点":"没说预算，不知道")}a.forEach((x,i)=>{const b=document.createElement("button");b.innerHTML="<span>"+x[0]+"</span><b>"+x[1]+" 元</b>";b.onclick=()=>{on[i]=!on[i];b.className=on[i]?"":"off";b.setAttribute("aria-pressed",!on[i]);sum()};l.append(b)});sum()</script>`, keep ? 500 : 460, name);
const w21 = s => { const [when, items] = WEEKS[s.week ?? 0], miss = [s.week === undefined && "哪一周", s.budget === undefined && "预算是多少"].filter(Boolean); return p(miss.length ? `账本做好了。你没说${miss.join("、")}${s.week === undefined ? "，我先放了开学第一周的账" : ""}。` : "账本做好了。") + ledger(items, { who: s.who === 1 ? "我自己" : s.who === 0 ? "小禾" : "同学", when, budget: [40, 50][s.budget], keep: [15, 20][s.keep], from: s.rule === 0 ? 0 : 1 }) + dim("点一笔，把它划掉；再点一下，放回来。看看总数跟着变没有。"); };

// ---------- K51 列表：一排编号的格子 ----------
const FRUIT = ["苹果", "香蕉", "梨"], SHELF = [["香蕉", "梨"], ["苹果", "梨"], [...FRUIT, "榴莲"]];
const shelf = ({ list, at = 2 }) => { const a = SHELF[list] ?? FRUIT; return py([`items = ${arr(a)}`, "print(len(items))", `print(items[${at}])`], [a.length, a[at] ?? "IndexError"], a[at] ? "" : "（报错：没有这一格）") + table(["编号", "格子里"], a.map((t, i) => ({ r: [`${i} 号`, t], c: i === at ? "ok" : "" }))); };

// ---------- K53 for 循环：一项一项地做 ----------
const BASKET = [[...FRUIT, "榴莲"], ["苹果"], []];
const lap = ({ list, last }) => {
  const a = BASKET[list] ?? FRUIT, out = a.flatMap(t => (last === 1 ? [t, "吃完了"] : [t])), rows = a.map((t, i) => [`第 ${i + 1} 轮`, t, last === 1 ? `${t}、吃完了` : t]); if (last === 0) { out.push("吃完了"); rows.push(["转完以后", "—", "吃完了"]); }
  return py([`items = ${arr(a)}`, "for item in items:", "    print(item)", ...(last >= 0 ? [["", "    "][last] + 'print("吃完了")'] : [])], out, out.length ? "" : "（什么都没显示）") + (rows.length ? table(["第几轮", "item 是", "显示"], rows) : "") + p(`列表有 ${a.length} 项，${a.length ? `转了 ${a.length} 轮` : "一轮也没转"}。`);
};

// ---------- K54 K56 K5P K5C：都用 tally ----------
const PLATES = [[3, 5, 2, 4], [3, 5, 2, 6], [3]], fill = s => tally({ list: PLATES[s.list] ?? [3, 5, 2], sum: "total", zero: s.zero === 1 && "total", cols: [["第几轮", "i"], ["n", "n"], ["加之前", "was"], ["加之后", "total"]] });
const GATE = [3, 4, 5, 7], many = s => { const list = s.list === 0 ? [4, 4, 4] : [2, 5, 4, 7], gate = GATE[s.gate ?? 0]; return { list, gate, ...tally({ list, big: "big", gate, cols: [["第几轮", "i"], ["n", "n"], [`n > ${gate}`, "ok"], ["big", "big"]] }) }; };
const night = s => { const list = [6, 3, 8, 5, ...(s.more >= 0 ? [[7, 4, 2][s.more]] : [])], gate = [4, 6, 2][s.gate ?? 0]; return { list, gate, ...tally({ name: "signups", list, sum: "total", big: "big", gate, zero: s.zero === 1 && "big", cols: [["n", "n"], ["total", "total"], [`n > ${gate}`, "ok"], ["big", "big"]] }) }; };
const broken = s => {
  const run = (list, more) => tally({ name: "signups", list, sum: "total", big: "big", gate: 3, cols: [["n", "n"], ["total", "total"], ["数它吗", "ok"], ["big", "big"]], ...more }), list = s.list === 0 ? [4, 9, 1, 6] : [5, 2, 7], good = run(list), r = run(s.bug === 3 ? list.slice(0, -1) : list, [{ zero: "total" }, { loud: "total" }, { gate: 5 }][s.bug]);
  return r.html + `<p>本来该显示 ${good.total} 和 ${good.big}，各一行。${mark(s.bug >= 0 ? "对不上" : "对上了", !(s.bug >= 0))}</p>`;
};

export default {
  D1: {
    prop: { code: ["cards = 4", "backup = cards", "cards = cards + 3", "print(backup)"] }, tag: "当场算出来的", ask: "数字变了，抄下来的那份会变吗？", lead: "走一遍代码，猜盒子最后装着什么。", mio: ["doubt", "我有 4 张卡，先抄下来，再拿 3 张。抄的那份会变成 7 吗？"],
    task: { title: "同一个数，早抄和晚抄", text: "变量像贴了名字的盒子，= 把右边的值放进左边的盒子。我们把「复制」那一行挪一挪，看看结果差在哪。", cards: [["one", "先复制，再加", "4 先存进 backup，然后才加 3"], ["many", "先加，再复制", "加完变成 7，再存进 backup"]], mio: ["dots", "只挪了一行，打印出来会一样吗？"] },
    first: { label: "先跑这段代码：", chip: "`cards = 4\nbackup = cards\ncards = cards + 3\ncards = cards - 2\nprint(cards, backup)", reply: () => copy({}), mio: [["lead", "从上往下读一遍，心里猜个答案，再送出。"], ["normal", "cards 变了两次，backup 还是 4。它存的是当时的数。"]] },
    again: { label: "改一改，再跑一遍：", base: "换个写法再跑", groups: [["when", "什么时候复制", ["加之前复制", "加之后、减之前复制", "减之后复制"]], ["add", "中间加几", ["加 3", "加 10"]]], need: 1, reply: copy, mio: [["lead", "两样都选好，猜一猜 backup 是几，再送出。"], s => (s.when === 0 ? ["normal", "复制得早，后面怎么加都跟它没关系。"] : s.when === 1 ? ["happy", "加完才复制，所以存下的是加过的数。"] : ["ask", "最后才复制，两个盒子就一样了。"])] },
    compare: { toggle: "加完再复制", off: { when: 0, add: 0 }, on: { when: 1, add: 0 }, mio: [["normal", "先复制，backup 是 4。"], ["love", "只挪了一行，backup 就成了 7。顺序真要紧。"]], quiz: { q: "为什么 backup 没随 cards 改变？", o: ["所有变量会一起改变", "它保存了当时的整数值", "print 会恢复旧值"], a: 1, why: "backup = cards 只在那一刻把数字放过去，后来 cards 再变，它不知道。" } },
    trial: asks("换个情境：引号里的内容是文字。先猜，再看电脑怎么算；最后拼一段自己的代码。", [
      { say: code("py", 'count = 3\nlabel = "3"\nprint(count + 2)\nprint(label + "2")') + p("两行分别输出什么？"), mio: ["lead", "一个是数字 3，一个是带引号的「3」。加起来一样吗？"], opts: ["5 和 5", "5 和 32", "32 和 32"], a: 1, why: "对。数字相加算总和，文字相加会拼起来，「3」接上「2」就是 32。", no: ["第二行有引号。带引号的是文字，不会算加法。", "", "第一行没有引号，3 和 2 都是数字。"] },
      { say: p("哪一行是在把数字相加？"), mio: ["ask", "看看哪一行没有引号。"], opts: ['`print(label + "2")', "`print(count + 2)", '`label = "3"'], a: 1, why: "对，count 里装的是数字。", no: ["这一行有引号，是把两张纸条接起来。", "", "这一行只是放进盒子，没有相加。"] },
      { say: p("现在写一段：先放入 4 张卡片，再加 3 张，最后显示 7。中间那一行该写什么？") + code("py", "cards = 4\n＿＿＿＿\nprint(cards)"), mio: ["dots", "要让 cards 从 4 变成 7，还得放回同一个盒子。"], opts: ["`cards + 3", "`backup = cards + 3", "`cards = cards + 3"], a: 2, why: "对。右边先算出 7，再放回左边的 cards。", no: ["算是算了，可没有放进盒子，cards 还是 4。", "7 放进了 backup，打印的却是 cards。", ""] },
    ], ["love", "你会读代码了！一行一行走，就不会猜错。"]),
    finish: { text: "你一行一行走完代码，看清了盒子里的数什么时候变。", points: ["复制数字时，两个盒子各存一份。", "复制放在哪一步，决定拿到哪个值。", "数字相加算总和，文字相加会拼起来。"] },
  },
  D2: {
    prop: { code: ["age = 12", "if age > 12:", '    group = "开放组"', "else:", '    group = "准备组"'] }, tag: "当场算出来的", ask: "年满 12 岁，刚好 12 岁算不算？", lead: "换几个年龄，检查报名条件。", mio: ["happy", "我是活动门口的检查员。你写条件，我照着放人。"],
    task: { title: "同一道门，写 > 还是 >=", text: "规矩是「年满 12 岁进开放组」。if 像门口的检查：条件成立走上面，不成立走 else。换几个年龄，看谁被放错了。", cards: [["one", "写成 >", "大于 12 才成立"], ["ok", "写成 >=", "大于 12 或等于 12 都成立"]], mio: ["dots", "就差一个等号。会放错哪个人呢？"] },
    first: { label: "先用 12 岁试：", chip: '`age = 12\nif age > 12:\n    group = "开放组"\nelse:\n    group = "准备组"\nprint(group)', reply: () => door({}), mio: [["lead", "12 > 12 成立吗？先在心里答，再送出。"], ["warn", "12 不比 12 大，条件不成立。刚好 12 岁被挡住了。"]] },
    again: { label: "换年龄，也换条件：", base: "改两行，再跑一遍", ...pick([["age", "谁来了", ["`age = 11", "`age = 12", "`age = 13"]], ["op", "条件怎么写", ["`if age > 12:", "`if age >= 12:", "`if age == 12:"]]]), need: 1, reply: door, mio: [["lead", "每行挑一个。哪个年龄最容易看出毛病？"], s => { const a = AGES[s.age]; return s.op === 1 ? (a === 12 ? ["love", "刚好 12 岁也进来了，这才叫「年满」。"] : ["happy", `${a} 岁放对了。>= 用 11、12、13 去试，都不出错。`]) : s.op === 0 ? (a === 12 ? ["warn", "12 > 12 不成立，刚好 12 岁被挡在外面。"] : ["dots", `${a} 岁放对了。可是换 12 岁来，> 就要出错。`]) : a === 13 ? ["warn", "== 只认 12。13 岁早就满了，反而进不来。"] : ["ask", `${a} 岁放对了。可 == 只认 12，叫 13 岁来试试？`]; }] },
    compare: { toggle: "把 > 改成 >=", off: { age: 1, op: 0 }, on: { age: 1, op: 1 }, mio: [["warn", "同一个 12 岁，写 > 就进了准备组。"], ["love", "加一个等号，他就进了开放组。"]], quiz: { q: "只拿 11 和 13 去试，能发现 > 写错了吗？", o: ["能，11 岁会放错", "能，13 岁会放错", "不能，这两个都放对了"], a: 2, why: "11 和 13 写 > 写 >= 结果都一样，只有刚好 12 才看得出差别。" } },
    trial: asks("换个情境：小卖部搞活动，满 20 元减 3 元。先猜结果，再挑数去试，最后自己改一行。", [
      { say: p("小林正好买了 20 元的东西。") + py(["price = 20", "if price > 20:", "    price = price - 3", "print(price)"]) + p("会打印多少？"), mio: ["lead", "先看 if 那一行，20 过得去吗？"], opts: ["17", "20", "3"], a: 1, why: "对。20 > 20 不成立，没有减。小林少优惠了 3 元。", no: ["减 3 之前要先过 if 这一关。20 > 20 成立吗？", "", "3 是减掉的数，打印的是 price。"] },
      { say: p("要查这条规矩写没写对，拿哪三个价钱去试？"), mio: ["ask", "毛病爱藏在哪儿？想想刚才的 12 岁。"], opts: ["5、10、15", "50、100、200", "19、20、21"], a: 2, why: "对。少一点、刚刚好、多一点，三个都试到了。", no: ["这三个都不满 20，本来就不减，看不出毛病。", "这三个都超过 20，写 > 写 >= 都会减，看不出差别。", ""] },
      { say: p("把空着的那行写出来。刚好 20 元也要减：") + py(["price = 20", "＿＿＿＿", "    price = price - 3", "print(price)"]), mio: ["dots", "别忘了 if，也别忘了行末的冒号。"], key: typed("if price >= 20:", "if 20 <= price:"), eg: "if price >= 20:", why: "改好了，再跑一遍：", no: "要让 20 也成立。「大于或等于」是在 > 后面紧跟一个 =。开头有 if，行末有冒号。" },
      { say: py(["price = 20", "if price >= 20:", "    price = price - 3", "print(price)"], [17]) + p("再来一条规矩：不满 6 岁免票。刚好 6 岁的要买票。条件怎么写？"), mio: ["ask", "这回，刚好的那个人要不要算进去？"], opts: ["`if age < 6:", "`if age <= 6:", "`if age > 6:"], a: 0, why: "对。「不满 6」不包括 6，所以不带等号。", no: ["", "刚好 6 岁已经满了，要买票。<= 会让他也免票。", "方向反了，这样是大孩子免票。"] },
    ], ["love", "你会找边界了！以后先试「刚刚好」的那个数。"], HAND),
    finish: { text: "你换了几个年龄，找出门口那行少写的一个等号。", points: ["只写 > 12 会漏掉12岁。", "“年满12岁”也包括刚好12岁。", "查条件时，少一点、刚刚好、多一点，三个数都试一次。"] },
  },
  D3: {
    prop: { bars: [["1 号，拿到了", 1], ["2 号，拿到了", 1], ["3 号，拿到了", 1], ["4 号，没拿到", 0]] }, tag: "当场算出来的", ask: "想发 4 张，为什么只发了 3 张？", lead: "数发了几张号码牌，找出多发或少发的地方。", mio: ["doubt", "代码里明明写着 4，可 4 号同学说他没拿到。"],
    task: { title: "range 的结束数，写几才对", text: "要给 1 到 4 号每人发一张号码牌。range(1, 4) 依次给出 1、2、3，到 4 之前停下。改一改头和尾，看看发给了谁。", cards: [["one", "结束数写 4", "1、2、3，走到 4 之前就停"], ["many", "结束数写 5", "1、2、3、4，走到 5 之前才停"]], mio: ["dots", "发到几号，结束数就写几？好像不对。"] },
    first: { label: "先跑这段代码：", chip: "`tickets = 0\nfor number in range(1, 4):\n    tickets = tickets + 1\nprint(tickets)", reply: () => give({}), mio: [["lead", "一轮发一张。数一数会转几轮，再送出。"], ["warn", "只转了 3 轮，4 号没拿到。结束数自己不算在里面。"]] },
    again: { label: "换头尾，也换每轮加什么：", base: "改两处，再发一次", ...pick([["range", "号码从几到几", ["`range(1, 4)", "`range(1, 5)", "`range(0, 5)", "`range(1, 3)"]], ["add", "每轮给 tickets 加什么", ["`tickets + 1", "`tickets + number"]]]), need: 1, reply: give, mio: [["lead", "目标：1 到 4 号每人一张，tickets 正好是张数。"], s => (s.add === 1 ? ["ask", `${[6, 10, 10, 3][s.range]} 是号码加起来的和。数张数，每轮只加 1。`] : [["warn", "到 4 之前就停了，4 号没拿到。"], ["love", "写到 5，4 号也拿到了，正好 4 张。"], ["ask", "打印了 5，多一张。看表里第 1 轮，发给了几号？"], ["dots", "才转 2 轮。结束数写小了，发得更少。"]][s.range])] },
    compare: { toggle: "结束数从 4 改成 5", off: { range: 0, add: 0 }, on: { range: 1, add: 0 }, mio: [["warn", "写 4，只发到 3 号。"], ["love", "写 5，才发到 4 号。"]], quiz: { q: "想给 1 到 10 号各发一张，range 怎么写？", o: ["range(1, 11)", "range(1, 10)", "range(0, 10)"], a: 0, why: "结束数不算在里面。要发到 10 号，就写到 11。" } },
    trial: asks("换个情境：小禾有个存钱罐，第 1 天存 1 元，第 2 天存 2 元，第几天就存几元。先猜，再找毛病，最后自己写。", [
      { say: py(["total = 0", "for day in range(1, 6):", "    total = total + day", "print(total)"]) + p("会打印多少？"), mio: ["lead", "这次每轮加的是 day，不是 1。"], opts: ["5", "21", "15"], a: 2, why: "对，1 + 2 + 3 + 4 + 5 = 15。", no: ["5 是天数。这里每轮加的是 day，不是 1。", "多加了第 6 天。range(1, 6) 走到 6 之前就停。", ""] },
      { say: p("有人动了动代码，5 天过去，存钱罐里只有 5 元：") + py(["for day in range(1, 6):", "    total = 0", "    total = total + day", "print(total)"], [5]) + p("哪一行放错了地方？"), mio: ["ask", "一轮一轮走，看看 total 每轮开头是几。"], opts: ["`for day in range(1, 6):", "`    total = 0", "`    total = total + day"], a: 1, why: "对。每天一早都把罐子倒空，只留下第 5 天的 5 元。它该放在循环前面，只做一次。", no: ["这一行没错，第 1 天到第 5 天都走到了。", "", "这一行没错，它把当天的钱加进去。"] },
      { say: p("小禾还要浇花：第 3 天到第 7 天，每天一次，第 7 天也浇。补上空着的那行：") + py(["times = 0", "＿＿＿＿", "    times = times + 1", "print(times)"]), mio: ["dots", "从 3 开始。结束数写几，才走得到 7？"], key: /^\s*for\s+\w+\s+in\s+range\s*[(（]\s*3\s*[,，]\s*8\s*[)）]\s*[:：]\s*$/, eg: "for day in range(3, 8):", why: "对。3、4、5、6、7，正好浇 5 次，8 不算在里面。", no: "照这个样子写：for day in range(开头, 结束): 。第 7 天也要浇，结束数写 7 就停早了。" },
    ], ["love", "多一个、少一个，都瞒不过你了。"], HAND),
    finish: { text: "你数清了循环转几轮，给 4 号同学找回了号码牌。", points: ["range 的结束数不算在里面。", "数有几个，每轮加 1；算总和，每轮加那个数。", "每循环一次，就给总数加一批。清零写进循环，就白加了。"] },
  },
  D4: {
    prop: { table: [["编号", "0", "1", "2"], ["分数", "3", "5", "2"]] }, tag: "当场算出来的", ask: "找东西，报编号还是报名字？", lead: "按编号找分数，再按社团名找人数。", mio: ["happy", "我有两种柜子。一种贴编号，一种贴名字。"],
    task: { title: "只改一格，别的动不动", text: "列表像一排编号的储物格，编号从 0 开始。字典像贴了名称的抽屉，报名字就能找到。各改一格，看看别的变没变。", cards: [["one", "列表", "报编号：scores[1] 是第二格"], ["file", "字典", "报名字：slots[\"绘画\"] 是绘画的名额"]], mio: ["dots", "要是报错了编号，或者没有那个名字呢？"] },
    first: { label: "先改列表里的一格：", chip: "`scores = [3, 5, 2]\nscores[1] = scores[1] + 1\nprint(scores)", reply: () => drawer({}), mio: [["lead", "1 号是第几格？找到它，再送出。"], ["normal", "编号从 0 开始，所以 1 号是第二格。5 变成了 6。"]] },
    again: { label: "换一格，换一种改法：", base: "改一格，再看整个柜子", ...pick([["at", "改哪一格", ["`scores[1]", "`scores[3]", '`slots["绘画"]', '`slots["书法"]']], ["how", "怎么改", ["加 1", "减 1", "直接换成 10"]]]), need: 1, reply: drawer, mio: [["lead", "有两格原来是没有的。猜猜改它会怎样？"], s => (s.at === 1 ? ["warn", "想改第三格吧？第三格是 2 号，没有 3 号。"] : s.at === 3 ? (s.how === 2 ? ["love", "没有「书法」也能直接放进去，字典多了一个抽屉。"] : ["warn", "我找不到「书法」，不知道原来是几，没法加减。"]) : s.at === 0 ? ["normal", "只有 1 号那格变了，0 号和 2 号没动。"] : ["happy", "按名字找到「绘画」，只改了它，机器人没动。"])] },
    compare: { toggle: "改成按名字找", off: { at: 0, how: 1 }, on: { at: 2, how: 1 }, mio: [["normal", "1 号减了 1。可 1 号是谁的分数？光看编号不知道。"], ["happy", "「绘画」少了 1 个名额。看代码就知道改了什么。"]], quiz: { q: "想取出第三格的2，应写哪个？", o: ["scores[1]", "scores[2]", "scores[3]"], a: 1, why: "编号从 0 数起，第三格是 2 号。scores[3] 没有这一格，会报错。" } },
    trial: asks("换个情境：小卖部记货，班里排值日。先猜，再补一行，再找毛病。", [
      { say: py(['stock = {"铅笔": 8, "橡皮": 3}', 'stock["铅笔"] = stock["铅笔"] - 2', 'print(stock["铅笔"], stock["橡皮"])']) + p("有人买走 2 支铅笔。会打印什么？"), mio: ["lead", "先找名字，再改数。没提到的别动。"], opts: ["6 1", "8 3", "6 3"], a: 2, why: "对。只有「铅笔」那格少了 2。", no: ["第二行只写了「铅笔」，橡皮没人动，还是 3。", "减完又放回了「铅笔」抽屉，不再是 8。", ""] },
      { say: p("又有人买走 1 块橡皮。补上空着的那行：") + py(['stock = {"铅笔": 6, "橡皮": 3}', "＿＿＿＿", 'print(stock["橡皮"])']), mio: ["dots", "照着刚才铅笔那行写。改完要放回同一个抽屉。"], key: typed('stock["橡皮"] = stock["橡皮"] - 1', 'stock["橡皮"] -= 1'), eg: 'stock["橡皮"] = stock["橡皮"] - 1', why: "对，橡皮剩 2 块。", no: "等号左边写放回哪个抽屉，右边写「那个抽屉里的数 - 1」。名字要带引号，外面是方括号。" },
      { say: p("值日表有三个人，想显示最后一个，却报错了：") + py(['names = ["小林", "小禾", "小航"]', 'names[0] = "小雨"', "print(names[3])"], ["IndexError"], "（报错：没有这个编号）") + p("哪一行要改？"), mio: ["ask", "三个人，编号最大是几？"], opts: ["`print(names[3])", '`names[0] = "小雨"', '`names = ["小林", "小禾", "小航"]'], a: 0, why: "对。最后一个是 2 号，写成 names[2] 就能显示小航。", no: ["", "0 号有这一格，把小林换成小雨，没问题。", "三个名字写得好好的，编号是 0、1、2。"] },
      { say: p("班里要记每个人借了几本书，一报名字就能查到。用哪种？"), mio: ["ask", "要报名字查，还要查得到数。"], opts: ['`["小林", "小禾"]', '`{"小林": 2, "小禾": 5}', "`[2, 5]"], a: 1, why: "对，字典把名字和数放在一起，一报「小禾」就拿到 5。", no: ["只有名字，没记借了几本。", "", "只有数，看不出 2 是谁借的。"] },
    ], ["love", "报编号，报名字，你都找得准了。"], HAND),
    finish: { text: "你按编号改了列表，又按名字改了字典，一格也没改错。", points: ["改一个编号，只会改变那一格。", "按名字查找，就能改对应的值。", "列表编号从 0 开始，有三格，最后一格是 2 号。"] },
  },
  D5: {
    prop: { chat: ["屏幕上有 5 呀！", "可我手里是空的。", "那你问机器要了吗？"] }, tag: "当场算出来的", ask: "屏幕上明明有，为什么说没拿到？", lead: "看函数交回什么，屏幕又显示什么。", mio: ["doubt", "加分机器喊了一声「5」，可它没把 5 递给我。"],
    task: { title: "一台机器，喊出来和交回来", text: "函数像一台小机器：def 给它起名字，return 把结果交回来。print 只管把字显示在屏幕上。换着写，看 final 接到了什么。", cards: [["short", "print", "显示在屏幕上，给人看"], ["tool", "return", "交回结果，程序还能接着用"]], mio: ["dots", "屏幕上看着都是 5，差别在哪儿？"] },
    first: { label: "先开一次机器：", chip: "`def add_bonus(score):\n    return score + 2\n\nfinal = add_bonus(3)\nprint(final)", reply: () => bonus({}), mio: [["lead", "3 送进机器，叫 score。出来是几？"], ["normal", "return 把 5 交回来，final 接住了，才打印得出来。"]] },
    again: { label: "改改机器，再接着用：", base: "改三处，再开一次机器", ...pick([["n", "送进去几", ["`add_bonus(3)", "`add_bonus(10)"]], ["how", "机器里那一行", ["`return score + 2", "`print(score + 2)", "`score + 2"]], ["use", "拿到以后", ["`print(final)", "`print(final + 1)"]]]), need: 1, reply: bonus, mio: [["lead", "三行都挑好。先想想 final 会接到什么。"], s => { const r = [5, 12][s.n]; return s.how === 0 ? (s.use ? ["love", `交回来的 ${r} 是真的数，还能接着加 1。`] : ["happy", `机器交回 ${r}，final 接住了。`]) : s.how === 1 ? (s.use ? ["warn", `机器喊了 ${r}，没交回来。拿 None 去加 1 就报错。`] : ["ask", `${r} 是机器自己喊的。下一行的 None，才是 final。`]) : s.use ? ["warn", "算是算了，没交回来。拿 None 加 1，就报错了。"] : ["dots", `它算出了 ${r}，可没 return，算完就丢了。`]; }] },
    compare: { toggle: "把 print 换成 return", off: { n: 0, how: 1, use: 1 }, on: { n: 0, how: 0, use: 1 }, mio: [["warn", "屏幕上有 5，可一接着算就报错。"], ["love", "5 交到手里了，再加 1 就是 6。"]], quiz: { q: "后面还要拿结果接着算，机器里该怎么写？", o: ["print，让它显示出来", "不用写，它会自己记住", "return，把它交回来"], a: 2, why: "print 只给人看，return 才把结果交给程序接着用。" } },
    trial: asks("换个情境：名字机器、翻倍机器、买票机器，一台一台查。", [
      { say: p("两行输出依次是什么？") + py(["def show_name(name):", "    print(name)", "", 'result = show_name("Blue")', "print(result)"]), mio: ["lead", "机器里写的是 print。result 接到东西了吗？"], opts: ["Blue / Blue", "Blue / None", "None / Blue"], a: 1, why: "对。第一行是机器显示的，第二行是 result：没有 return，就是 None。", no: ["第二行打印的是 result。机器没有 return，它没接到名字。", "", "要先叫机器做事，它先显示 Blue，后面才打印 result。"] },
      { say: p("做一台翻倍机器，想打印 9。补上机器里空着的那行：") + py(["def double(n):", "    ＿＿＿＿", "", "answer = double(4)", "print(answer + 1)"]), mio: ["dots", "8 要交回来，外面才能再加 1。"], key: typed("return n * 2", "return 2 * n", "return n + n"), eg: "return n * 2", why: "对。4 翻倍是 8，交回来，加 1 就是 9。", no: "这行要做两件事：把 n 乘 2，再交回来。交回来的那个词是什么？乘号写成 *。" },
      { say: p("买票机器要送两个数：孩子几个，大人几个。") + py(["def ticket(kids, adults):", "    return kids * 5 + adults * 10", "", "print(ticket(2, 1))"], [20]) + p("换成 1 个孩子、2 个大人，怎么叫它？"), mio: ["ask", "先写的数进 kids，后写的进 adults。"], opts: ["`ticket(3)", "`ticket(2, 1)", "`ticket(1, 2)"], a: 2, why: "对，要付 5 + 20 = 25 元。送进去的先后不能乱。", no: ["机器等着两个数，只给一个，它就报错了。", "这是 2 个孩子、1 个大人，会算成 20 元。", ""] },
      { ...sort("四行乱了。要做一台加 2 的机器，给 3 加分，再显示 5：", ["    return score + 2", "print(final)", "final = add_bonus(3)", "def add_bonus(score):"], ["4132"]), mio: ["lead", "先造机器，再叫它做事，最后看结果。"], why: "对。造机器、开机器、看结果，一步也没乱。", no: "def 打头，缩进的 return 紧跟在它下面。final 要先接到结果，才能打印。" },
    ], ["love", "下次有人说「屏幕上有啊」，你知道该查什么了。"], HAND),
    finish: { text: "你分清了喊出来和交回来，机器的结果能接着用了。", points: ["print 显示结果，return 交回结果。", "return 把结果交回调用它的地方。", "没有 return，接到的就是 None，意思是没有结果。"] },
  },
  D6: {
    prop: { code: ["ages = [11, 12, 13]", "for age in ages:", "  if age > 12:", "    count = count + age", "符合条件 13"] }, tag: "当场算出来的", ask: "三个人报名，怎么数出 13 个？", lead: "找出报名程序的问题，再试试修法。", mio: ["warn", "才三个人报名，程序说符合条件的有 13 个！"],
    task: { title: "改一处够不够", text: "规矩是：年满 12 岁的，每人计一次。先自己数出对的答案，再一处一处改，每改一处都跑一遍。", cards: [["one", "只改一处", "改完再跑，看对上没有"], ["many", "两处都改", "条件和加法，各改一点"]], mio: ["dots", "毛病可能不止一个。改好一处，别急着收工。"] },
    first: { label: "先跑这段有毛病的：", chip: '`ages = [11, 12, 13]\ncount = 0\n# 年满12岁的报名者，每人计一次\nfor age in ages:\n    if age > 12:\n        count = count + age\nprint("符合条件", count)', reply: () => signup({}), mio: [["lead", "自己先数一数，年满 12 岁的有几个？"], ["warn", "该是 2，它说 13。13 像不像谁的年龄？"]] },
    again: { label: "改一处，或者都改：", base: "改几处，再跑一遍", ...pick([["cond", "改条件", ["`if age >= 12:"]], ["add", "改加法", ["`count = count + 1"]], ["list", "换一份名单", ["`ages = [12, 12, 12]", "`ages = [9, 10, 11]"]]]), need: 0, reply: signup, mio: [["lead", "先改一处，跑一遍；再改另一处。"], s => (s.list === 1 ? ["ask", "没人满 12 岁，怎么写都是 0。这份名单查不出毛病。"] : s.cond === 0 && s.add === 0 ? ["love", "两处都改了。刚好 12 岁算进来，每人只算一次。"] : s.cond === 0 ? ["warn", "12 岁算进来了，可加的是年龄，数字更离谱。"] : s.add === 0 ? ["warn", "每人只加 1 了，可刚好 12 岁的还在门外。"] : ["dots", "三个人都刚好 12 岁，一个也没数到。先查条件。"])] },
    compare: { toggle: "加法也一起改", off: { cond: 0 }, on: { cond: 0, add: 0 }, mio: [["warn", "条件改对了，还是把年龄加了起来：12 + 13 = 25。"], ["love", "两处都对了，才数出 2 个人。"]], quiz: { q: "哪组修改能把年满12岁的人每人计一次？", o: ["只补上 >=", "补上 >=，再把 count + age 改为 count + 1", "只改为 count + 1"], a: 1, why: "补上 >= 才不漏掉刚好 12 岁的，加 1 才是数人，不是加年龄。" } },
    trial: asks("换个程序：图书角催还书。借书超过 3 天的才催。四个人借了 3 天、5 天、1 天、4 天。先自己数，再找毛病。", [
      { say: p("先不看代码。该催几个人？"), mio: ["lead", "看清楚：是「超过」3 天。"], opts: ["3 个", "4 个", "2 个"], a: 2, why: "对，5 天和 4 天的，2 个人。记住这个数，拿它去查程序。", no: ["刚好 3 天的不算「超过」，先别催他。", "借 1 天的和刚好 3 天的，都还不用催。", ""] },
      { say: py(["days = [3, 5, 1, 4]", "late = 1", "for d in days:", "    if d >= 3:", "        late = late + 1", 'print("要催", late, "人")'], ["要催 4 人"]) + p("多了 2 个。先查一处：借了刚好 3 天的，是哪一行放进来的？"), mio: ["ask", "谁在门口挑人，谁在里面数人？"], opts: ["`    if d >= 3:", "`        late = late + 1", "`for d in days:"], a: 0, why: "找到一处。", no: ["", "这一行管数人。放不放进来，是上面那行决定的。", "这一行把四个人挨个拿出来，没有挑。"] },
      { say: p("把 if d >= 3: 改对，写在下面。"), mio: ["dots", "超过 3 天，刚好 3 天要不要？"], key: typed("if d > 3:", "if d >= 4:", "if 3 < d:"), eg: "if d > 3:", why: "改好一处，马上再跑一遍：", no: "刚好 3 天的不催，想想那个等号还留不留。开头有 if，行末有冒号。" },
      { say: py(["days = [3, 5, 1, 4]", "late = 1", "for d in days:", "    if d > 3:", "        late = late + 1", 'print("要催", late, "人")'], ["要催 3 人"]) + p("还多 1 个。另一处毛病在哪一行？"), mio: ["ask", "一个人都还没数的时候，late 是几？"], opts: ["`for d in days:", "`        late = late + 1", "`late = 1"], a: 2, why: "对。还没开始数就有 1 个了。改成 late = 0，正好打印 2 人。", no: ["四个人都拿出来看过了，没多也没少。", "该催的人每个加 1，这一行没错。", ""] },
    ], ["love", "先自己数，改一处，跑一遍。查毛病就这么查。"], HAND),
    finish: { text: "你一行一行查，把报名程序的两处毛病都找了出来。", points: ["逐行看条件和加法，能找出多算或漏算。", "先自己数出对的答案，才知道程序错没错。", "改好一处就再跑一遍，毛病可能不止一个。"] },
  },
  W21: {
    prop: { web: ["零花钱账本", "买练习本 5 元", "坐公交 4 元", "一共花了 17 元？"] }, tag: "网页是真的能点的", ask: "账本自己会加，就一定加对吗？", lead: "做一个一周的零花钱账本，算出一共花了多少、还剩多少。", mio: ["happy", "你说，我做账本。做完了，请你一笔一笔查。"],
    task: { title: "同一本账，查一查加没加对", text: "先只说一句，再把哪一周、预算、怎么加都说清楚。每做一版，都去点一点里面的每一笔，看总数跟不跟着变。", cards: [["short", "只说一句", "怎么加，由 AI 自己定"], ["clear", "说清怎么加", "五笔都要算进去，能一笔一笔查"]], mio: ["dots", "数字排得整整齐齐，看着都像真的。"] },
    first: { label: "先只说一句：", chip: "做一个零花钱账本", reply: () => w21({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "从第一笔开始，一笔一笔划掉。每次总数都变了吗？"]] },
    again: { label: "再说清几件事：", base: "做一个零花钱账本", groups: [["who", "给谁用", ["给小禾用", "给我自己用"]], ["week", "哪一周", ["开学第一周", "运动会那周"]], ["budget", "每周预算", ["每周预算：40 元", "每周预算：50 元"]], ["rule", "加起来时", ["五笔都要算进去", "算得仔细一点"]], ["keep", "再加一行提醒", ["还剩不少于 15 元，写“还够用”，不然写“要省着点”", "还剩不少于 20 元，写“还够用”，不然写“要省着点”"]]], need: 0, reply: w21,
      mio: [["lead", "一样一样加。送出以后，去网页里点每一笔。"], s => (s.rule === 1 ? ["warn", "我说会仔细。可你划掉第一笔试试，总数动了吗？"] : s.rule === undefined ? ["ask", "样子有了。把五笔加一遍，跟网页上的总数比一比。"] : s.budget === undefined ? ["dots", "五笔都算进去了。没说预算，还剩多少我算不出。"] : s.keep === undefined ? ["love", "划掉哪一笔，总数都跟着变。这回一笔没漏。"] : [40, 50][s.budget] - [22, 29][s.week ?? 0] >= [15, 20][s.keep] ? ["love", "总数对了，「还够用」这句话才信得过。"] : ["happy", "总数对了，才看得出钱不多了，要省着点。"])] },
    compare: { toggle: "说清五笔都要算进去", off: { who: 0, week: 0, budget: 0, keep: 1 }, on: { who: 0, week: 0, budget: 0, keep: 1, rule: 0 }, mio: [["warn", "5、4、3、8、2，加起来是 17 吗？它还说够用呢。"], ["love", "一共 22 元，还剩 18 元。原来该省着点了！"]], quiz: { q: "怎么最快查出漏加了哪一笔？", o: ["一笔一笔划掉，看哪笔总数不变", "把字放大，再仔细看一遍", "让 AI 保证它没算错"], a: 0, why: "哪一笔划掉以后总数不动，就是它没被加进去。" } },
    trial: asks("换个情境：观星社也有一本账。你来查账：用一用，找出毛病，再看改没改好。", [
      { say: p("一笔一笔点，划掉，再放回来。哪一笔划掉以后，总数不变？") + ledger(CLUB, { who: "观星社", when: "观星夜那周", name: "活动账本", budget: 60, to: 4 }), mio: ["lead", "五笔都要点到，盯着「一共花了」那行。"], opts: ["买星图", "坐车", "租帐篷"], a: 1, why: "找到了。坐车的 8 元没加进去。", no: ["划掉买星图，总数少了 12 元，它算进去了。", "", "划掉租帐篷，总数少了 20 元，它算进去了。"] },
      { say: p("这是网页里加钱的那几行。它是 JavaScript，跟 Python 的循环一个意思：") + code("js", "var total = 0;\nfor (var i = 0; i < items.length - 1; i = i + 1) {\n  total = total + items[i][1];\n}") + p("五笔的编号是 0 到 4。哪里让最后一笔漏掉了？"), mio: ["ask", "i 从 0 开始，走到几号就停了？"], opts: ["`var total = 0;", "`total = total + items[i][1];", "`i < items.length - 1"], a: 2, why: "对。5 减 1 是 4，i 走到 3 就停，4 号的坐车没轮到。去掉「- 1」就好了。", no: ["从 0 开始加，没错。", "这一行把一笔的钱加进去，没错。问题是它少做了一次。", ""] },
      { say: p("改好了，再点一遍试试：") + ledger(CLUB, { who: "观星社", when: "观星夜那周", name: "活动账本", budget: 60 }) + p("五笔都放回来再看。社长说：还剩的钱不少于 5 元，就写“还够用”。现在该写哪句？"), mio: ["ask", "还剩几元？「不少于 5」包不包括 5？"], opts: ["还够用", "要省着点"], a: 0, why: "对，还剩 5 元，刚好不少于 5 元。", no: ["", "「不少于 5」就是 5 或更多。还剩的正好是 5 元。"] },
      { say: p("下次 AI 又给你一本账，你打算怎么查？写一句，要说清做什么。"), mio: ["dots", "写给下次的自己看。"], key: /(?=.{5})(?=.*(加|算|划|点一|减|比|核对|计算器))/s, eg: "自己把每一笔加一遍，跟总数比一比", why: "记下了。这一句用在哪本账上都行。", no: "说具体一点：你会点什么、加什么、拿什么去比？" },
    ], ["love", "这本账是你查对的。会加还不够，还要有人查。"], { ph: "写下你的想法……" }),
    finish: { text: "你做出一本能点的账本，还一笔一笔查出了漏掉的钱。", points: ["数字排得整齐，不等于加对了。", "一笔一笔划掉，哪笔不影响总数，哪笔就漏了。", "总数错了，「够不够用」也会跟着错。"] },
  },
  K51: {
    prop: { table: [["编号", "0", "1", "2"], ["水果", "苹果", "香蕉", "梨"]] }, tag: "当场算出来的", ask: "第一格的编号，是几号？", lead: "往列表里加一项、删一项，看格子和编号怎么重新排。", mio: ["happy", "我把水果排成一排，每格贴一个编号。你猜从几开始？"],
    task: { title: "动一动水果，编号怎么变", text: "列表把几样东西排成一排，每一格都有编号，编号从 0 开始。len(items) 数的是一共有几格。", cards: [["many", "三样都在", "苹果 0 号，香蕉 1 号，梨 2 号"], ["one", "拿走一样", "后面的往前挪，编号就变了"]], mio: ["dots", "拿走苹果，0 号格子会空着吗？"] },
    first: { label: "先跑这段代码：", chip: '`items = ["苹果", "香蕉", "梨"]\nprint(len(items))\nprint(items[2])', reply: () => shelf({}), mio: [["lead", "一共几格？2 号是谁？猜好再送出。"], ["normal", "一共 3 格。从 0 数起，2 号是第三格，是梨。"]] },
    again: { label: "动一动列表，再看一格：", base: "改一改，再看一格", ...pick([["list", "动哪样水果", ["删掉苹果", "删掉香蕉", "在最后加上榴莲"]], ["at", "看几号格", ["`items[0]", "`items[1]", "`items[2]", "`items[3]"]]]), need: 0, reply: shelf, mio: [["lead", "先猜那一格是谁，再送出。"], ({ list, at = 2 }) => { const a = SHELF[list] ?? FRUIT, t = a[at]; return !t ? ["warn", `一共 ${a.length} 格，最后一格是 ${a.length - 1} 号，没有 ${at} 号。`] : t === "榴莲" ? ["happy", "榴莲排在最后，是 3 号。前面的编号都没变。"] : FRUIT.indexOf(t) !== at ? ["ask", `前面少了一格，${t}就往前挪，成了 ${at} 号。`] : at === 0 ? ["love", `0 号就是第一格，是${t}。`] : ["normal", `${at} 号是第 ${at + 1} 格，是${t}。`]; }] },
    compare: { toggle: "删掉苹果", off: { at: 0 }, on: { list: 0, at: 0 }, mio: [["normal", "苹果在，0 号就是苹果。"], ["ask", "苹果走了，香蕉往前挪，变成 0 号。编号不会空着。"]], quiz: { q: "删掉香蕉以后，items[1] 是什么？", o: ["梨", "香蕉", "苹果"], a: 0, why: "香蕉走了，梨往前挪一格，从 2 号变成 1 号。" } },
    trial: asks("换个情境：观星社的名单，也是一个列表。", [
      { say: py(['names = ["小林", "小禾", "小航", "小雨"]', "print(len(names))", "print(names[0])"]) + p("屏幕上会显示哪两行？"), mio: ["lead", "先数有几格，再找 0 号。"], opts: ["4 和 小禾", "4 和 小林", "3 和 小林"], a: 1, why: "对。4 个人，0 号是第一个，小林。", no: ["编号从 0 数起。小禾是 1 号，0 号是谁？", "", "数一数方括号里的名字，有 4 个。"] },
      { say: p("想显示最后一个人，小雨。最后一行怎么写？") + py(['names = ["小林", "小禾", "小航", "小雨"]', "＿＿＿＿"]), mio: ["dots", "从 0 开始点名：小林 0，小禾 1……"], key: typed("print(names[3])", "print(names[-1])"), eg: "print(names[3])", why: "对。有 4 个人，最后一个是 3 号。", no: "写成 print(names[几]) 的样子。从 0 开始点名，小雨是几号？" },
      { say: p("小禾退社了，名单变成：") + py(['names = ["小林", "小航", "小雨"]']) + p("小雨现在是几号？"), mio: ["ask", "前面少了一个人，后面的会怎样？"], opts: ["还是 3 号", "1 号", "2 号"], a: 2, why: "对，小雨往前挪了一格。", no: ["前面少了一格，后面的都要往前挪。现在没有 3 号了。", "1 号是小航。小雨排在他后面。", ""] },
      { say: p("再看水果。要先显示格子数 3，再显示梨。哪一行用不上？"), mio: ["ask", "把每一行想一遍，看看谁会报错。"], opts: ["`print(items[3])", '`items = ["苹果", "香蕉", "梨"]', "`print(items[2])", "`print(len(items))"], a: 0, why: "对。三格的编号是 0、1、2，没有 3 号，写了就报错。", no: ["", "没有这一行，就没有格子可数。", "梨就是 2 号，这一行要留着。", "格子数 3 就是它显示的，要留着。"] },
    ], ["love", "从 0 开始数，你数得比我还顺。"], HAND),
    finish: { text: "你动了动水果，看清了每一格的编号怎么排。", points: ["编号从 0 开始，len 是一共有几格。", "4 格的列表，编号是 0 到 3。", "删掉一格，后面的编号都往前挪一位。"] },
  },
  K53: {
    prop: { code: ["for item in items:", "    print(item)", "苹果", "香蕉", "梨"] }, tag: "当场算出来的", ask: "两行代码，怎么说了三次话？", lead: "改一改水果列表，看 item 每一轮变成谁。", mio: ["happy", "我只写了一个 print，屏幕上却冒出三行。"],
    task: { title: "列表变长，循环改不改", text: "for item in items: 是从列表里一项一项拿出来，每次拿的那一项叫 item。拿一次，就把下面缩进的做一遍，叫转一轮。", cards: [["one", "三样水果", "拿三次，转三轮"], ["many", "再加一样", "for 那两行不动，看转几轮"]], mio: ["dots", "列表多了一项，for 那两行要不要改？"] },
    first: { label: "先跑这段代码：", chip: '`items = ["苹果", "香蕉", "梨"]\nfor item in items:\n    print(item)', reply: () => lap({}), mio: [["lead", "一次拿一样，拿到就显示。会显示几行？"], ["normal", "三样水果，转了三轮。每一轮，item 都换成下一样。"]] },
    again: { label: "改改列表，或者加一行：", base: "改一改，再转一遍", ...pick([["list", "列表里放什么", ["加上榴莲", "只留苹果", "清空列表"]], ["last", "下面再加一行", ['`print("吃完了")', '`    print("吃完了")']]]), need: 0, reply: lap, mio: [["lead", "先只改列表。看看转几轮，再试试加一行。"], ({ list, last }) => { const n = [4, 1, 0][list] ?? 3; return last === 1 ? (n ? ["ask", `缩进去，就跟着每一轮走，说了 ${n} 次「吃完了」。`] : ["dots", "一轮也没转，缩进去的那行也没机会做。"]) : last === 0 ? (n ? ["happy", "没缩进，就等全转完，只说一次「吃完了」。"] : ["ask", "一轮也没转，可没缩进的那行还是做了一次。"]) : n === 4 ? ["love", "多一项，就多转一轮。for 那两行一个字没改。"] : n ? ["normal", "只有一项，转一轮就完了。"] : ["dots", "列表是空的，没东西可拿，一轮也没转。"]; }] },
    compare: { toggle: "把最后一行缩进去", off: { last: 0 }, on: { last: 1 }, mio: [["happy", "没缩进：转完三轮，只说一次「吃完了」。"], ["ask", "缩进去：每吃一样，都说一次「吃完了」。"]], quiz: { q: "列表里放了 100 项，for 那两行要改吗？", o: ["要，得写 100 个 print", "要，不然只转 3 轮", "不用，它会转 100 轮"], a: 2, why: "列表有几项就转几轮，for 那两行不用动。" } },
    trial: asks("换个情境：观星社来了新社员，开放夜还要发夜宵。", [
      { say: py(['names = ["小林", "小禾", "小航"]', "for name in names:", '    print(name + "，欢迎来观星社")']) + p("屏幕上会显示几行？最后一行是什么？"), mio: ["lead", "名单有几个人？最后拿到的是谁？"], opts: ["3 行，最后是：小航，欢迎来观星社", "1 行：小林小禾小航，欢迎来观星社", "3 行，最后是：小林，欢迎来观星社"], a: 0, why: "对。一人一轮，最后一轮轮到小航。", no: ["", "一轮只拿一个名字，不会一次全拿出来。", "小林排第一个，第一轮就拿到他了。"] },
      { say: p("想让小雨也收到欢迎，最省事的改法是？"), mio: ["ask", "要是再来 10 个人呢？"], opts: ['再写一行 print("小雨，欢迎来观星社")', '把 "小雨" 加进 names 列表', "把 for 换成别的写法"], a: 1, why: "对。名单里多一项，循环自己多转一轮。", no: ["能用。可再来 10 个人，就得再写 10 行。", "", "for 没毛病，名单上有谁，它就拿谁。"] },
      { say: p("发夜宵时，社长每发一份就喊一遍：") + py(['guests = ["小林", "小禾"]', "for guest in guests:", '    print(guest + "：一份夜宵")', '    print("夜宵发完了！")'], ["小林：一份夜宵", "夜宵发完了！", "小禾：一份夜宵", "夜宵发完了！"]) + p("只想在最后喊一次。哪一行不该缩进？"), mio: ["ask", "哪件事每人一次，哪件事只做一次？"], opts: ["`for guest in guests:", '`    print(guest + "：一份夜宵")', '`    print("夜宵发完了！")'], a: 2, why: "对。挪到最左边，它就等全发完，只喊一次。", no: ["这一行本来就没缩进。", "夜宵每人一份，要跟着每一轮做，得缩进。", ""] },
      { ...sort("让屏幕依次显示苹果、香蕉、梨，每种一行。有一行用不上，只写三个号码。", ["    print(fruit)", "print(fruits)", "for fruit in fruits:", 'fruits = ["苹果", "香蕉", "梨"]'], ["431"]), mio: ["lead", "先有水果，才能一样一样拿。"], why: "排好了。② 用不上，它会把整个列表挤在一行。", no: "先放好列表，再写 for，缩进的那行紧跟着它。② 是把整个列表一起显示，用不上。" },
    ], ["love", "有几项，转几轮。你已经会用循环了。"], HAND),
    finish: { text: "你改了列表，循环就自己多转或少转几轮。", points: ["列表有几项，循环就转几轮；每轮 item 是下一项。", "要多做一轮，往列表里加一项就行，循环不用改。", "缩进的行每轮都做；没缩进的行只在最后做一次。"] },
  },
  K54: {
    prop: { bars: [["开始：0", 0], ["加 3：3", .3], ["加 5：8", .8], ["加 2：10", 1]] }, tag: "当场算出来的", ask: "三盘夜宵，电脑怎么加起来？", lead: "每转一轮往 total 里加一次，看总数怎么一点点长大。", mio: ["happy", "我一次只看得到一盘，所以得找个盒子记着。"],
    task: { title: "盒子放在循环外，还是里", text: "先准备一个盒子 total，放进 0。每转一轮，就把这一盘的份数 n 加进去。那句 total = 0 放在哪儿，差得很多。", cards: [["ok", "放在循环外面", "开头放一次 0，后面一直加"], ["bad", "写进循环里面", "每一轮都重新放 0"]], mio: ["dots", "不就是挪一行吗，能差多少？"] },
    first: { label: "先跑这段代码：", chip: "`counts = [3, 5, 2]\ntotal = 0\nfor n in counts:\n    total = total + n\nprint(total)", reply: () => fill({}).html, mio: [["lead", "3 盘，一盘一盘加。最后是几？"], ["normal", "0、3、8、10。盒子一轮比一轮满。"]] },
    again: { label: "加一盘，或者挪一挪盒子：", base: "改一改，再加一遍", groups: [["list", "盘子", ["再加一盘 4 份的", "再加一盘 6 份的", "只留第一盘"]], ["zero", "清零那一行", ["total = 0 写在循环外面", "total = 0 写进循环里面"]]], need: 0, reply: s => fill(s).html, mio: [["lead", "看表里的「加之前」，那就是盒子里已经有的。"], s => (s.zero === 1 ? (s.list === 2 ? ["ask", "只有一盘，放里面也对。盘子一多就露馅了。"] : ["warn", `每一轮都先倒空，最后只剩最后一盘的 ${fill(s).total} 份。`]) : s.list === 2 ? ["normal", "只有一盘，只加一次，total 就是 3。"] : s.list >= 0 ? ["love", `多一盘，多转一轮，total 长到了 ${fill(s).total}。`] : ["happy", "0 只放一次，后面一盘一盘往上加，没有丢。"])] },
    compare: { toggle: "把 total = 0 放到外面", off: { zero: 1 }, on: { zero: 0 }, mio: [["warn", "看「加之前」那一列，全是 0。前面的都白加了。"], ["love", "盒子记得住前面的数，加到了 10。"]], quiz: { q: "total = 0 写进了循环，为什么不是 10？", o: ["循环少转了一轮", "每轮开头 total 又被清零了", "print 写错了位置"], a: 1, why: "三轮都转了，可每轮一开头盒子就倒空，只留下最后一个数。" } },
    trial: asks("换个情境：小雨跳绳，三次跳了 20、30、10 下，想知道一共几下。", [
      { say: py(["jumps = [20, 30, 10]", "for n in jumps:", "    total = total + n", "print(total)"], ["NameError"], "（报错：没有叫 total 的盒子）") + p("for 前面少了一行。写出来："), mio: ["lead", "往盒子里加东西之前，先得有个盒子。"], key: typed("total = 0"), eg: "total = 0", why: "有盒子了，一开始放的是 0。", no: "先准备盒子：盒子叫 total，里面放 0。写成「名字 = 数」的样子。" },
      { say: py(["jumps = [20, 30, 10]", "total = 0", "for n in jumps:", "    total = total + n", "print(total)"]) + p("第 2 轮刚做完，total 是几？"), mio: ["dots", "只走两轮，先别急着加第三个。"], opts: ["30", "60", "50"], a: 2, why: "对，20 + 30 = 50。第 3 轮再加 10，就是 60。", no: ["30 是第 2 轮的 n。盒子里原来还有 20 呢。", "60 是三轮都做完的总数。", ""] },
      { say: p("有人抄错了一行，打印出来只有 10：") + py(["jumps = [20, 30, 10]", "total = 0", "for n in jumps:", "    total = n", "print(total)"], [10]) + p("哪一行抄错了？"), mio: ["ask", "10 是最后一次跳的。前面的去哪儿了？"], opts: ["`    total = n", "`total = 0", "`for n in jumps:"], a: 0, why: "对。它拿新的换掉了旧的，没有加。要写 total = total + n。", no: ["", "它在循环外面，只放一次 0，没错。", "三次都拿到了，没错。"] },
    ], ["love", "先放好盒子，再一轮一轮加。总数就是这么来的。"], HAND),
    finish: { text: "你把盒子放对了地方，让电脑一盘一盘加出了总数。", points: ["每轮把 n 加进 total，最后就是总数。", "total = 0 写在循环外面，只做一次。", "total = 0 写进循环，每轮都被清零。"] },
  },
  K56: {
    prop: { bars: [["2 份，不数", .28], ["5 份，数", .7], ["4 份，数", .56], ["7 份，数", 1]] }, tag: "当场算出来的", ask: "只想数大盘，小盘怎么跳过？", lead: "改一改门槛，看哪几盘被数到，big 最后是几。", mio: ["happy", "一盘一盘看过去，够多的我才数。"],
    task: { title: "门槛一改，数到的就变", text: "在循环里放一个 if：每一轮先判断，条件成立，才做它下面缩进的那一行。不成立，就跳过，看下一盘。", cards: [["many", "门槛低", "n > 3，好几盘都能过"], ["one", "门槛高", "n > 5，过得去的就少了"]], mio: ["dots", "份数正好等于门槛的那盘，算不算？"] },
    first: { label: "先跑这段代码：", chip: "`counts = [2, 5, 4, 7]\nbig = 0\nfor n in counts:\n    if n > 3:\n        big = big + 1\nprint(big)", reply: () => many({}).html, mio: [["lead", "超过 3 份的有几盘？先数，再送出。"], ["normal", "2 没过门槛，跳过。另外三盘都让 big 加了 1。"]] },
    again: { label: "换门槛，或者换盘子：", base: "改一改，再数一遍", ...pick([["gate", "门槛", ["`if n > 3:", "`if n > 4:", "`if n > 5:", "`if n > 7:"]], ["list", "换盘子", ["三盘都是 4 份"]]]), need: 0, reply: s => many(s).html, mio: [["lead", "看表里「成立」的有几行，big 就是几。"], s => { const { list, gate, big } = many(s); return list.includes(gate) ? ["ask", `${gate} > ${gate} 不成立，正好 ${gate} 份的不算。big 是 ${big}。`] : big ? ["happy", `${big} 盘过了门槛，big 就加了 ${big} 次。`] : ["dots", "一盘也没过门槛，big 一直是 0。"]; }] },
    compare: { toggle: "门槛从 3 改成 5", off: { gate: 0 }, on: { gate: 2 }, mio: [["normal", "门槛是 3，数到 3 盘。"], ["ask", "门槛是 5，只剩 7 份那盘。正好 5 份的也没过。"]], quiz: { q: "门槛写 n > 5，正好 5 份的那盘数不数？", o: ["数，它已经有 5 份了", "不数，5 > 5 不成立", "看它排在第几轮"], a: 1, why: "> 是比它大。5 不比 5 大，所以跳过。" } },
    trial: asks("换个情境：数一数名单里的人，再数一数过了 60 分的人。", [
      { say: py(['names = ["小林", "小禾", "小林", "小航"]', "found = 0", "for name in names:", '    if name == "小林":', "        found = found + 1", "print(found)"]) + p("== 是问两边一不一样。最后显示几？"), mio: ["lead", "转四轮，每轮问一次：是小林吗？"], opts: ["1", "4", "2"], a: 2, why: "对。小林来了两次，只有那两轮加了 1。", no: ["名单里有两个小林，再找找。", "转了 4 轮，可只有是小林的那几轮才加。", ""] },
      { say: py(["scores = [58, 72, 90]", "passed = 0", "for s in scores:", "    if s > 60:", "        ＿＿＿＿", "print(passed)"]) + p("想数超过 60 分的有几个人，打印 2。空里放哪一行？"), mio: ["dots", "过来一个人，就多记一个。"], opts: ["`passed = passed + 1", "`passed = passed + s", "`passed = 1"], a: 0, why: "对。72 和 90 过了，加了两次 1。", no: ["", "这样加的是分数，会打印 72 + 90 = 162。", "每次都重新放成 1，最后只会打印 1。"] },
      { say: p("还是数超过 60 分的，这次却打印 1：") + py(["scores = [58, 72, 90]", "passed = 0", "for s in scores:", "    if s < 60:", "        passed = passed + 1", "print(passed)"], [1]) + p("把写错的那一行改对，写在下面："), mio: ["ask", "它数到的是哪个人？"], key: typed("if s > 60:", "if 60 < s:"), eg: "if s > 60:", why: "对。箭头写反了，数到的就成了没过 60 的那一个。", no: "看 if 那一行：它现在数的是比 60 小的。把箭头转过来，行末别忘了冒号。" },
    ], ["love", "成立才做，不成立就跳过。你说了算。"], HAND),
    finish: { text: "你改了几次门槛，每次都看清了哪几盘被数到。", points: ["if 成立的那几轮，big 才加 1。", "> 不包括正好相等的那个。", "== 判断两边是不是一样。"] },
  },
  K5P: {
    prop: { table: [["班", "一班", "二班", "三班"], ["人数", "6", "3", "8"], ["超过 4", "数", "—", "数"]] }, tag: "当场算出来的", ask: "一个循环，能同时算两件事吗？", lead: "把列表、循环、累加和判断合起来，装好观星夜的报名统计机。", mio: ["lead", "社长要两个数：一共多少人，几个班超过 4 人。"],
    task: { title: "一台机器，算出两个数", text: "每一轮，人数都加进 total；人数超过 4，big 才加 1。两个盒子都要放在循环外面，漏了一个会怎样？", cards: [["ok", "两个都在外面", "total 和 big 都只清零一次"], ["bad", "big 跑进循环", "每看一个班，big 就倒空"]], mio: ["dots", "零件你都见过了，这次把它们装到一起。"] },
    first: { label: "先开机试一试：", chip: "`signups = [6, 3, 8, 5]\ntotal = 0\nbig = 0\nfor n in signups:\n    total = total + n\n    if n > 4:\n        big = big + 1\nprint(total)\nprint(big)", reply: () => night({}).html, mio: [["lead", "先算一共多少人，再数几个班超过 4 人。"], ["normal", "3 人的班加进了 total，可没让 big 加 1。"]] },
    again: { label: "加一个班，再动动开关：", base: "改一改机器，再开一次", ...pick([["more", "加一个班", ["再加一个 7 人的班", "再加一个 4 人的班", "再加一个 2 人的班"]], ["gate", "大班的门槛", ["`if n > 4:", "`if n > 6:", "`if n > 2:"]], ["zero", "清零那一行", ["big = 0 写在循环外面", "big = 0 写进循环里面"]]]), need: 0, reply: s => night(s).html, mio: [["lead", "先猜 total，再猜 big，两个分开想。"], s => { const { list, gate, total, big } = night(s); return s.zero === 1 ? ["warn", `big 每轮都倒空，只记得最后一班。total 没事，还是 ${total}。`] : list.includes(gate) ? ["ask", `正好 ${gate} 人的班，total 加了，big 没加。`] : ["love", `一共 ${total} 人，超过 ${gate} 人的班有 ${big} 个。`]; }] },
    compare: { toggle: "big = 0 挪到循环外面", off: { zero: 1 }, on: { zero: 0 }, mio: [["warn", "明明有三个大班，它只说 1 个。"], ["love", "清零只做一次，三个大班都记住了。"]], quiz: { q: "再加一个 4 人的班，门槛还是 4，哪个数会变？", o: ["两个都变", "只有 total 变", "只有 big 变"], a: 1, why: "total 每轮都加，4 > 4 不成立，big 就不动。" } },
    trial: asks("换个情境：图书角记了五天，每天借出 4、0、6、2、0 本。装一台统计机：一共借出几本，有几天没人借。", [
      { say: p("先挑条件。「这天没人借」怎么写？"), mio: ["lead", "没人借，就是借出 0 本。"], opts: ["`if n = 0:", "`if n == 0:", "`if n > 0:"], a: 1, why: "对。问「是不是一样」，要写两个等号。", no: ["一个等号是往盒子里放东西。问「是不是一样」要写两个。", "", "这样数到的是有人借的日子，反了。"] },
      { ...sort("开头备好了：books = [4, 0, 6, 2, 0]，total 和 empty 都是 0。把循环里的四行排好：", ["        empty = empty + 1", "    if n == 0:", "    total = total + n", "for n in books:"], ["4321", "4213"]), mio: ["ask", "看缩进：谁归谁管？"], why: "装好了。缩进得最深的那行，只有 if 成立才做。", no: "for 打头。① 缩进得最深，要紧跟在 ② 下面，它归 if 管。③ 每轮都做，跟 if 对齐。" },
      { say: py(["books = [4, 0, 6, 2, 0]", "total = 0", "empty = 0", "for n in books:", "    total = total + n", "    if n == 0:", "        empty = empty + 1", "print(total)", "print(empty)"]) + p("开机。会显示哪两行？"), mio: ["dots", "总数加一遍，0 数一遍。"], opts: ["12 和 3", "5 和 2", "12 和 2"], a: 2, why: "对。一共 12 本，第 2 天和第 5 天没人借。", no: ["12 对了。再数一数，借出 0 本的有几天？", "5 是天数。total 加的是每天的本数。", ""] },
      { say: p("再加一个功能：数借出超过 3 本的日子。if 那一行怎么写？"), mio: ["lead", "这台机器里，每天的本数叫 n。"], key: typed("if n > 3:", "if n >= 4:", "if 3 < n:"), eg: "if n > 3:", why: "加上了。4 本和 6 本的两天会被数到。", no: "写成 if n 什么 3: 的样子。「超过」用哪个符号？行末要有冒号。" },
    ], ["love", "列表、循环、累加、判断，你全装上了！"], HAND),
    finish: { text: "你把四样零件装成一台机器，一个循环算出了两个数。", points: ["total 每轮都加，big 只在 if 成立时加。", "清零只做一次，写在循环外面。", "一个循环里能同时做好几件事。"] },
  },
  K5C: {
    prop: { board: ["编号", "几轮", "累加", "判断", "5 道题"] }, tag: "当场算出来的", ask: "机器坏了，你看得出坏在哪吗？", lead: "5 道题混合第 5 章的知识点。全过了，第 5 章就完成了。", mio: ["lead", "先热热身：我弄坏一处，你看结果怎么变。"],
    task: { title: "先弄坏一处，再做五道题", text: "这台统计机用上了整章学的东西。换着弄坏它，记住每种毛病的样子，等下五道题里会碰到。", cards: [["ok", "好的机器", "总人数和大班数都对"], ["bad", "弄坏一处", "看看哪个数先不对"]], mio: ["dots", "看到不对的数，能猜出坏在哪吗？"] },
    first: { label: "先跑好的机器：", chip: "`signups = [5, 2, 7]\ntotal = 0\nbig = 0\nfor n in signups:\n    total = total + n\n    if n > 3:\n        big = big + 1\nprint(total)\nprint(big)", reply: () => broken({}), mio: [["lead", "自己先算好两个数，再送出。"], ["happy", "14 和 2，对上了。现在来弄坏它。"]] },
    again: { label: "挑一处弄坏，再看结果：", base: "动一动这台机器", groups: [["bug", "弄坏哪一处", ["把 total = 0 写进循环里", "把 print(total) 缩进去", "把门槛 3 写成 5", "把列表最后一项漏掉"]], ["list", "换名单", ["四个班：4、9、1、6"]]], need: 0, reply: broken, mio: [["lead", "送出以前先猜：第一行会错，还是第二行会错？"], s => [["warn", "每轮都倒空，只剩最后一班。忘了就回「循环里的累加」。"], ["ask", "缩进去就每轮都显示一次。忘了就回「for 循环」。"], ["warn", "门槛高了，少数了一个大班。忘了就回「循环里加判断」。"], ["dots", "少一项，少转一轮，两个数都少了。「for 循环」讲过。"]][s.bug] ?? ["happy", "四个班，转四轮，一处没坏，两个数都对。"]] },
    compare: { toggle: "把清零挪回循环外面", off: { list: 0, bug: 0 }, on: { list: 0 }, mio: [["warn", "第一行只有 6，是最后一班的人数。"], ["love", "4 + 9 + 1 + 6 = 20，都加上了。"]], quiz: { q: "名单是 [5, 2, 7]，门槛 3 改成 6，第二行变成几？", o: ["2", "0", "1"], a: 2, why: "只有 7 > 6 成立，big 只加了一次。" } },
    trial: asks("章节检查开始。五道题，每道都把第 5 章学过的东西混在一起。先在心里算，再回答。", [
      { say: p("第 1 题") + py(['items = ["苹果", "香蕉", "梨", "榴莲"]', "print(items[1])", "print(len(items))"]) + p("屏幕上显示哪两行？"), mio: ["lead", "编号从几开始？"], opts: ["香蕉 和 4", "苹果 和 4", "香蕉 和 3"], a: 0, why: "对。1 号是第二格，一共 4 格。", no: ["", "苹果是 0 号。1 号是它后面那个。", "3 是最后一格的编号。len 数的是一共几格。"] },
      { say: p("第 2 题。依次显示三个名字，再显示「完」。空着的那行怎么写？") + py(['names = ["小林", "小禾", "小航"]', "＿＿＿＿", "    print(name)", 'print("完")']), mio: ["dots", "从 names 里一个一个拿，拿出来的叫 name。"], key: typed("for name in names:"), eg: "for name in names:", why: "对。转 3 轮，一共显示 4 行。", no: "样子是 for 一项 in 列表: 。下一行显示的是 name，所以拿出来的那项也要叫 name。行末有冒号。" },
      { ...sort("第 3 题。counts = [2, 5, 3] 已经放好了。要算出总数，最后只显示一次 10：", ["print(total)", "    total = total + n", "total = 0", "for n in counts:"], ["3421"]), mio: ["lead", "先有盒子，再一轮一轮加，最后显示。"], why: "对。盒子在外面，显示也在外面，都只做一次。", no: "盒子 total = 0 要放在循环前面，缩进的那行跟着 for，print 等全加完再做。" },
      { say: p("第 4 题") + py(["counts = [3, 7, 2, 9]", "big = 0", "for n in counts:", "    if n > 5:", "        big = big + 1", "print(big)"]) + p("big = big + 1 执行了几次？"), mio: ["ask", "一共转 4 轮，每轮都过得去吗？"], opts: ["4 次", "2 次", "1 次"], a: 1, why: "对，只有 7 和 9 那两轮。", no: ["转了 4 轮，可 3 和 2 没过 if，那行没做。", "", "7 过了，9 也过了，不止一次。"] },
      { say: p("第 5 题。第二行该是大班数，却显示 12：") + py(["signups = [5, 2, 7]", "total = 0", "big = 0", "for n in signups:", "    total = total + n", "    if n > 3:", "        big = big + n", "print(total)", "print(big)"], [14, 12]) + p("哪一行错了？"), mio: ["ask", "12 是怎么来的？5 + 7。"], opts: ["`    total = total + n", "`    if n > 3:", "`        big = big + n"], a: 2, why: "对。它把大班的人数加了起来。数班，每次只加 1。", no: ["第一行显示 14，总人数是对的，它没错。", "5 和 7 过了，2 没过，条件没错。", ""] },
    ], ["love", "五道全过！有几项转几轮，你心里有数了。"], HAND),
    finish: { text: "五道题都过了，第 5 章「列表与循环」学完了。", points: ["编号从 0 开始，最后一格是 len − 1。", "列表有几项就转几轮；不缩进的那行只做一次。", "清零放在循环外面，if 成立的那几轮才计数。"] },
  },
};
