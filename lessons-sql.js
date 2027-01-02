// SQL：向表格提问。查列查行、排序、数一数、找错，和一个图书查询台
import { p, dim, code, sql, table, page, asks } from "./kit.js";

// ---------- 几课共用 ----------
// 一张表。同一份数据：这里拿来算结果，check.mjs 拿去给真的 SQL 跑一遍
const T = (name, cols, ...rows) => ({ name, cols, rows }), objs = t => t.rows.map(r => Object.fromEntries(t.cols.map((c, i) => [c, r[i]]))), db = (...ts) => Object.fromEntries(ts.map(t => [t.name, t]));
const show = (t, cols = t.cols) => table(cols, objs(t).map(r => cols.map(c => r[c])));
// 查一遍。what 是几个列名，或者 ["COUNT(*)", 怎么算]；w 和 by 是 [SQL 里怎么写, 同样意思的函数]；n 是只取几条
const find = (t, what, { w, by, n } = {}) => {
  let R = objs(t); if (w) R = R.filter(w[1]); if (by) R.sort(by[1]); if (n) R = R.slice(0, n); const calc = typeof what[1] === "function", cols = calc ? [what[0]] : what;
  return sql([`SELECT ${cols.join(", ")}`, `FROM ${t.name}`, w && `WHERE ${w[0]}`, by && `ORDER BY ${by[0]}`, n && `LIMIT ${n}`].filter(Boolean).join("\n") + ";", cols, calc ? [[what[1](R)]] : R.map(r => cols.map(c => r[c])));
};
const COUNT = ["COUNT(*)", R => R.length], AVG = c => [`AVG(${c})`, R => R.reduce((n, r) => n + r[c], 0) / R.length];
// 拼代码：一题挑一行。head 是已经写好的，right 是接下来对的几行，tail 是后面写好的；tell 是 { 每个词块: 放错时说的话 }，多出来的词块也写在里面
export const build = (l, head, right, tail, tell, mio) => right.map((r, i) => { const opts = Object.keys(tell).filter(t => !right.slice(0, i).includes(t)); return { say: code(l, [...head, ...right.slice(0, i), "＿＿＿＿＿＿", ...tail].join("\n")) + p("空着的那一行，放哪个？"), mio: mio[i], opts: opts.map(t => "`" + t), a: opts.indexOf(r), why: "放对了。", no: opts.map(t => tell[t]) }; });
// 词块里有代码：送出去的话一块一行，不带开头的 `
export const lined = set => { for (const { again: A } of Object.values(set)) A.say = s => [A.base, ...A.groups.filter(g => s[g[0]] >= 0).map(g => g[2][s[g[0]]].replace(/^`/, ""))].join("\n"); return set; };

const SIGN = T("signups", ["signup_id", "student_id", "name", "age", "club", "points"], [1, "S01", "小岚", 13, "观星", 2], [2, "S02", "小澈", 12, "绘本", 7], [3, "S03", "小禾", 14, "观星", 5], [4, "S01", "小岚", 13, "观星", 2], [5, "S04", "小果", 12, "观星", 8], [6, "S05", "小星", 15, "绘本", 3], [7, "S06", "小沐", 12, "观星", 6], [8, "S07", "小舟", 14, "绘本", 4]);

// ---------- Q1 选列与筛行 ----------
const COLS = [["signup_id", "name"], ["signup_id", "name", "age"], ["name", "club", "points"]], KEEP = [["club = '观星'", r => r.club === "观星"], ["age >= 14", r => r.age >= 14], ["age > 14", r => r.age > 14]];
const q1 = s => { const w = KEEP[s.keep], out = objs(SIGN).filter(r => w && !w[1](r)).map(r => r.signup_id); return find(SIGN, COLS[s.cols], { w }) + p(w ? `8 行里留下 ${8 - out.length} 行。没留下的是 ${out.join("、")} 号，它们还在原表里。` : "没写 WHERE，8 行全在。"); };
const LOST = T("lost", ["id", "thing", "place", "day"], [1, "水壶", "操场", 3], [2, "校帽", "食堂", 5], [3, "水壶", "教室", 8], [4, "雨伞", "操场", 8], [5, "跳绳", "操场", 10], [6, "雨伞", "食堂", 14]);

// ---------- Q2 排序和条数 ----------
const SIGN2 = { ...SIGN, rows: SIGN.rows.map(r => (r[2] === "小禾" ? [...r.slice(0, 5), 6] : r)) }; // 这一课里小禾也是 6 分，好跟小沐并列
const BY = [["points DESC, signup_id ASC", (a, b) => b.points - a.points || a.signup_id - b.signup_id], ["points DESC, signup_id DESC", (a, b) => b.points - a.points || b.signup_id - a.signup_id], ["points ASC, signup_id ASC", (a, b) => a.points - b.points || a.signup_id - b.signup_id], ["signup_id ASC", (a, b) => a.signup_id - b.signup_id]], THREE = ["signup_id", "name", "points"];
const q2 = s => { const n = [3, 4, 0][s.n], R = objs(SIGN2).sort(BY[s.by][1]), out = R[n]; return find(SIGN2, THREE, { by: BY[s.by], n }) + p(n && out.points === R[n - 1].points ? `第 ${n + 1} 条是${out.name}，也是 ${out.points} 分，被截在外面了。` : `排在最前面的是${R[0].name}，${R[0].points} 分。`); };
const RUNS = T("runs", ["id", "name", "seconds"], [1, "小星", 9.2], [2, "小舟", 8.6], [3, "小沐", 9.2], [4, "小果", 8.1], [5, "小岚", 9.8]);

// ---------- Q3 数一数，求平均 ----------
const LOANS = T("loans", ["loan_id", "name", "days", "condition"], [1, "小砂", 2, "正常"], [2, "小砂", 4, "正常"], [3, "小芽", 2, "正常"], [4, "小橙", 4, "正常"], [5, "小叶", 6, "受潮"], [6, "小云", 3, "正常"]);
const WHAT = [COUNT, ["COUNT(DISTINCT name)", R => new Set(R.map(r => r.name)).size], AVG("days")], ONLY = [null, ["condition = '正常'", r => r.condition === "正常"], ["name = '小砂'", r => r.name === "小砂"]];
const q3 = s => { const w = ONLY[s.only], R = objs(LOANS).filter(r => !w || w[1](r)), v = WHAT[s.what][1](R); return p("打钩的行算进去：") + table(LOANS.cols, objs(LOANS).map(r => { const in_ = !w || w[1](r); return { r: [r.loan_id, r.name, r.days, r.condition + (in_ ? " ✓" : "")], c: in_ ? "ok" : "" }; })) + find(LOANS, WHAT[s.what], { w }) + p([`${R.map(() => 1).join(" + ")} = ${v} 次。一行算一次。`, `${[...new Set(R.map(r => r.name))].join("、")}，一共 ${v} 个人。`, `(${R.map(r => r.days).join(" + ")}) ÷ ${R.length} = ${v} 天。`][s.what]); };
const WATER = T("water", ["id", "who", "plant", "ml"], [1, "小沐", "绿萝", 200], [2, "小沐", "绿萝", 300], [3, "小星", "多肉", 50], [4, "小沐", "多肉", 50], [5, "小星", "绿萝", 400]);

// ---------- Q4 读懂查询并找错 ----------
const need4 = r => r.club === "观星" && r.age >= 12, q4 = s => {
  const club = ["绘本", "观星"][s.club], hit = r => { const a = r.club === club, b = s.age ? r.age >= 12 : r.age > 12; return s.join ? a || b : a && b; }, R = objs(SIGN), lost = R.filter(r => need4(r) && !hit(r)).length, more = R.filter(r => !need4(r) && hit(r)).length;
  return find(SIGN, COUNT, { w: [`club = '${club}' ${s.join ? "OR" : "AND"} age ${s.age ? ">=" : ">"} 12`, hit] }) + table(["name", "age", "club", "算了吗"], R.map(r => ({ r: [r.name, r.age, r.club, hit(r) ? (need4(r) ? "算对了" : "多算") : need4(r) ? "漏了" : "不用算"], c: hit(r) && need4(r) ? "ok" : hit(r) || need4(r) ? "bad" : "" }))) + p(`数出 ${R.filter(hit).length} 条，应该是 5 条。${lost || more ? [lost && `漏了 ${lost} 条`, more && `多算 ${more} 条`].filter(Boolean).join("，") + "。" : "正好。"}`);
};
const MENU = T("menu", ["dish", "price", "spicy"], ["番茄炒蛋", 8, "不辣"], ["麻婆豆腐", 6, "辣"], ["青椒肉丝", 9, "辣"], ["蒸南瓜", 5, "不辣"], ["红烧鱼块", 12, "不辣"], ["酸辣土豆丝", 5, "辣"], ["冬瓜汤", 3, "不辣"]);

// ---------- W18 图书查询台 ----------
const BOOKS = [["星星的家", "科普", 12], ["月亮船", "故事", 9], ["恐龙在哪里", "科普", 15], ["山里的灯", "故事", 13], ["小水滴旅行记", "科普", 7], ["小狐狸的信", "故事", 6], ["会发光的海", "科普", 4], ["雨天的伞", "故事", 10]], GAMES = [["跳棋", "棋", 12], ["动物牌", "牌", 9], ["五子棋", "棋", 15], ["拼音牌", "牌", 13], ["军棋", "棋", 7], ["算术牌", "牌", 6], ["围棋", "棋", 4], ["地图牌", "牌", 10]];
// kinds 是能查的类别，先查第一个，空的就全列出来。sort：0 多的在前，1 少的在前，没有就不排。bug：先截三条再排，表里靠后的那个就漏了
const desk = (list, kinds, { sort, top, count, who, bug } = {}, [title, name, from] = ["图书查询台", "书名", "图书"]) => {
  const line = ["r.sort((a,b)=>b[2]-a[2])", "r.sort((a,b)=>a[2]-b[2])"][sort] ?? "", cut = top ? "r=r.slice(0,3)" : "", end = (sort >= 0 ? " ORDER BY 借出次数" + (sort ? "" : " DESC") : "") + (top ? " LIMIT 3" : "");
  return page(`<style>body{background:#e0e7ff;padding:10px;font-size:14px;line-height:1.5}main{background:#fff;border-radius:14px;padding:12px;max-width:440px;margin:auto}h1{font-size:19px;margin:0;color:#312e81}table{width:100%;border-collapse:collapse;margin:6px 0}td,th{text-align:left;padding:1px 4px;border-bottom:1px solid #e0e7ff}td:last-child,th:last-child{text-align:right}code{display:block;background:#eef2ff;border-radius:8px;padding:6px 8px;font:13px/1.5 Consolas,monospace}button{padding:6px 16px;margin:6px 8px 6px 0;background:#e0e7ff;color:#312e81}button[aria-pressed=true]{background:#4338ca;color:#fff}#out{background:#fffbeb}</style><main><h1>${title}</h1>${who ? `<p>给${who}用</p>` : ""}<table><tr><th>${name}<th>类别<th>借出次数</tr>${list.map(r => `<tr>${r.map(c => `<td>${c}`).join("")}</tr>`).join("")}</table>${kinds.map(k => `<button value="${k}">${k ? `查${k}` : "查一查"}</button>`).join("")}<code id="q"></code><table id="out"></table><p id="c"></p></main><script>const L=${JSON.stringify(list)},B=[...document.querySelectorAll("button")],go=k=>{const w=k?" WHERE 类别 = '"+k+"'":"";let r=L.filter(x=>!k||x[1]===k);const n=r.length;${(bug ? [cut, line] : [line, cut]).join(";")};q.textContent="SELECT ${name}, 借出次数 FROM ${from}"+w+"${end}";out.innerHTML="<tr><th>查到的<th>借出次数</tr>"+r.map(x=>"<tr><td>"+x[0]+"<td>"+x[2]+"</tr>").join("");${count ? `c.textContent="SELECT COUNT(*) FROM ${from}"+w+" → 一共 "+n+" 本";` : ""}for(const b of B)b.setAttribute("aria-pressed",b.value===k)};for(const b of B)b.onclick=()=>go(b.value);go(${JSON.stringify(kinds[0])})</script>`, 520, title);
};
const w18 = s => p("查询台做好了，点按钮查一查。上面是借书表，下面是查到的。") + desk(BOOKS, [["科普", "故事"], ["故事", "科普"]][s.cat] ?? [""], { sort: s.order, top: s.top === 0, count: s.count === 0, who: ["图书角管理员", "读书社"][s.who] });
const game = o => desk(GAMES, ["棋", "牌"], { sort: 0, top: 1, ...o }, ["桌游查询台", "名字", "桌游"]);

export default lined({
  Q1: {
    db: db(SIGN, LOST), prop: { table: [["name", "club"], ["小岚", "观星"], ["小澈", "绘本"], ["小禾", "观星"]] }, tag: "当场查出来的", ask: "一张大表，怎么只看想看的？", lead: "在报名表里找出符合条件的几行。", mio: ["doubt", "这张报名表 8 行 6 列。我只想看观星社有谁。"],
    task: { title: "选列，和选行", text: "SQL 是向表格提问的话，像向图书管理员提问。SELECT 写想看的列，FROM 写从哪张表找，WHERE 写留下哪几行。", cards: [["one", "SELECT 选列", "名字、年龄，想看哪几列就写哪几列"], ["many", "WHERE 选行", "只留下符合条件的那几行"]], mio: ["dots", "一个管竖的，一个管横的。哪个管哪个？"] },
    first: { label: "先问一句简单的：", chip: "`SELECT signup_id, name, age, club\nFROM signups;", reply: () => find(SIGN, ["signup_id", "name", "age", "club"]) + dim("signup_id 是报名号，name 名字，age 年龄，club 社团。表里还有 student_id（学号）和 points（积分），没写就不显示。"), mio: [["lead", "这句话没写 WHERE。猜猜会出来几行？"], ["normal", "8 行全来了。写了四列，就只有四列。"]] },
    again: { label: "换列，再换行：", base: "从 signups 里，再问一次", groups: [["cols", "SELECT 写哪几列", COLS.map(c => "`" + c.join(", "))], ["keep", "WHERE 留下哪几行", [...KEEP.map(k => "`WHERE " + k[0]), "不写 WHERE"]]], need: 1, reply: q1, mio: [["lead", "两行各选一个。先猜会剩几行，再送出。"], s => (s.keep === 3 ? ["normal", "一行没少。SELECT 只管列，管不了行。"] : s.keep === 2 ? ["ask", "只剩小星。刚好 14 岁的两个，> 不要。"] : s.keep === 1 ? ["normal", s.cols === 1 ? "14、15、14。>= 连刚好 14 岁的也留下。" : "age 没显示出来，照样能拿来筛。"] : ["happy", s.cols === 2 ? "club 那一列全是观星，筛对了。" : "club 没显示出来，照样能拿来筛。"])] },
    compare: { toggle: "加上 WHERE", off: { cols: 0, keep: 3 }, on: { cols: 0, keep: 0 }, mio: [["dots", "两列是对的，可绘本社的也混在里面。"], ["happy", "还是那两列，只留下观星社的 5 行。"]], quiz: { q: "想保留这批记录，同时显示年龄，应该改哪里？", o: ["把 WHERE 删掉", "把 SELECT 改成只写 age", "在 SELECT 的列名里加上 age"], a: 2, why: "加一列，改 SELECT。留下哪几行是 WHERE 的事，不用动。" } },
    trial: asks("换个情境：失物招领处有一张表，叫 lost。帮同学把丢的东西查出来，最后一句自己写。", [
      { say: show(LOST) + dim("thing 是东西，place 是在哪捡到，day 是几号捡到。") + p("小澈的水壶丢了。先定留下哪几行："), mio: ["lead", "要找水壶。水壶两个字写在哪一列？"], opts: ["`WHERE place = '操场'", "`WHERE thing = '水壶'", "`WHERE id = '水壶'"], a: 1, why: "对，留下两行，都是水壶。", no: ["操场捡到的有水壶、雨伞和跳绳，教室那个水壶反而漏了。", "", "id 是编号，没有哪个编号叫水壶，一行也留不下。"] },
      { say: p("行选好了。他只想知道在哪捡到、几号捡到。列怎么写？"), mio: ["ask", "哪里是一列，几号是一列。"], opts: ["`SELECT place, day", "`SELECT thing, id", "`SELECT 水壶"], a: 0, why: "对，看看查到的：", no: ["", "这样只看到「水壶」和编号，还是不知道去哪拿。", "水壶是格子里的字，不是列名。SELECT 后面要写列名。"] },
      { say: find(LOST, ["place", "day"], { w: ["thing = '水壶'", r => r.thing === "水壶"] }) + p("小舟 10 号才丢了东西，10 号和以后捡到的都要看。自己写出这一行 WHERE："), mio: ["lead", "照着 WHERE age >= 14 的样子写，换个列名和数字。"], key: /day\s*((>=|＞＝|≥)\s*10|[>＞]\s*9)(?!\d)/i, eg: "WHERE day >= 10", why: "对。留下跳绳和一把雨伞。跳绳刚好是 10 号捡到的，没有等号就漏了它。", no: "列名是 day，数字是 10。10 号当天也算，想想用哪个比较符号。" },
    ], ["love", "你会向表格提问了！管理员都听得懂。"]),
    finish: { text: "你会向一张表提问了：想看哪几列，留下哪几行。", points: ["SELECT 决定结果显示哪几列。", "筛选条件决定留下哪几行。", "没留下的记录还在原表里，查询不会删掉它。"] },
  },

  Q2: {
    db: db(SIGN2, RUNS), prop: { table: [["name", "points"], ["小果", 8], ["小澈", 7], ["小禾", 6], ["小沐", 6]] }, tag: "当场查出来的", ask: "前三名，一定是三个人吗？", lead: "积分一样时，再按什么排？", mio: ["doubt", "小禾和小沐都是 6 分。第三名给谁？"],
    task: { title: "先排队，再截断", text: "ORDER BY 像给卡片排队，DESC 是从大到小，ASC 是从小到大。LIMIT 3 只取前三条记录。换一换排队的办法，看谁站到前面。", cards: [["many", "ORDER BY", "定好谁站前面，平分时再按什么排"], ["one", "LIMIT", "队排好了，只要前几条"]], mio: ["dots", "只写 LIMIT 3，我怎么知道你要哪三个？"] },
    first: { label: "先只要三条，不说怎么排：", chip: "`SELECT signup_id, name, points\nFROM signups\nLIMIT 3;", reply: () => p("报名表里的积分是这样：") + show(SIGN2, THREE) + find(SIGN2, THREE, { n: 3 }) + dim("没写 ORDER BY，表里先放谁就先拿谁。换一台电脑，顺序还可能不一样。"), mio: [["lead", "先送出，看看拿到的是不是积分最高的三个。"], ["warn", "8 分的小果没进来！我只是拿了头三条。"]] },
    again: { label: "说清怎么排、要几条：", base: "从 signups 里取前几名", groups: [["by", "怎么排队", BY.map(b => "`ORDER BY " + b[0])], ["n", "取几条", ["`LIMIT 3", "`LIMIT 4", "不写 LIMIT"]]], need: 1, reply: q2, mio: [["lead", "逗号后面那一半，是平分时才用的。试试改它。"], s => (s.by === 2 ? ["ask", "从小到大排，站最前面的是积分最少的。"] : s.by === 3 ? ["normal", "按报名号排，跟积分就没关系了。"] : s.n === 2 ? ["normal", "没写 LIMIT，8 条全在，只是排好了队。"] : s.n === 1 ? ["happy", "多取一条，两个 6 分的都进来了。"] : s.by === 0 ? ["dots", "平分的时候报名号小的在前，所以是小禾。"] : ["warn", "只改了平分的排法，第三条就从小禾换成小沐。"])] },
    compare: { toggle: "平分时，报名号大的在前", off: { by: 0, n: 0 }, on: { by: 1, n: 0 }, mio: [["normal", "第三条是小禾，她报名早。"], ["warn", "积分一分没动，第三条换成了小沐。"]], quiz: { q: "两次查询都写 LIMIT 3，为什么名单不同？", o: ["ORDER BY 的排序依据变了", "LIMIT 会随机挑人", "SELECT 改了源表的积分"], a: 0, why: "LIMIT 只管留几条。谁站在前面，是 ORDER BY 定的。" } },
    trial: asks("换个情境：运动会 50 米跑，成绩在 runs 表里，seconds 是跑了几秒。把取前三名的查询一行一行拼出来。", [
      ...build("sql", ["SELECT id, name, seconds"], ["FROM runs", "ORDER BY seconds ASC, id ASC", "LIMIT 3;"], [], { "LIMIT 3;": "LIMIT 放最后。先排好队，再截前几条。", "ORDER BY seconds DESC, id ASC": "DESC 从大到小，用时最长的会排第一。跑步是谁用时少谁快。", "FROM runs": "", "ORDER BY seconds ASC, id ASC": "先说从哪张表找，再说怎么排。" }, [["lead", "列写好了。接下来要说从哪张表找。"], ["ask", "小心！跑步的第一名，是秒数大还是小？"], ["dots", "队排好了，只要前三条。"]]).map((q, i) => (i ? q : { ...q, say: show(RUNS) + q.say })),
      { say: find(RUNS, RUNS.cols, { by: ["seconds ASC, id ASC", (a, b) => a.seconds - b.seconds || a.id - b.id], n: 3 }) + p("小沐也是 9.2 秒，跟小星一样快，却没进来。怎么办才公平？"), mio: ["warn", "有人并列第三名时，前三名可能不止三条记录。"], opts: ["把小沐的成绩改成 9.1 秒", "把 ORDER BY 那一行删掉", "改成 LIMIT 4，再看看第 5 名是不是也 9.2 秒"], a: 2, why: "对。取 4 条，两个 9.2 秒都在；第 5 名是 9.8 秒，不用再加了。", no: ["成绩是真的跑出来的，不能为了排名去改。", "删掉就没人排队了，会拿到哪三条，说不准。", ""] },
    ], ["love", "拼好了！并列的人也没漏，这份名单能贴出去。"]),
    finish: { text: "你说清了怎么排、取几条，还看住了并列的人。", points: ["排序决定哪几行排在前面。", "换排序依据，前几名也可能变。", "LIMIT 3 是三条记录，有人并列时要多看一眼。"] },
  },

  Q3: {
    db: db(LOANS, WATER), prop: { table: [["name", "days"], ["小砂", 2], ["小砂", 4], ["小芽", 2], ["小橙", 4]] }, tag: "当场查出来的", ask: "借了 6 次，就是 6 个人吗？", lead: "数数借书次数，再算平均借几天。", mio: ["doubt", "小砂的名字出现了两回。算一个，还是算两次？"],
    task: { title: "数一数，和算平均", text: "COUNT(*) 像逐张数借书单，数的是记录条数。AVG(days) 把天数加起来，再除以次数。先想好算哪几行，数字才有意思。", cards: [["one", "COUNT(*)", "一行算一次，数有几行"], ["many", "AVG(days)", "天数加起来，平分到每一次"]], mio: ["dots", "同一张表，会不会数出好几个不同的数？"] },
    first: { label: "先数一数：", chip: "`SELECT COUNT(*)\nFROM loans;", reply: () => p("借书记录是这样：") + show(LOANS) + find(LOANS, COUNT), mio: [["lead", "数一数有几张借书单，再送出。"], ["normal", "6 张借书单。小砂借了两回，就算两次。"]] },
    again: { label: "换个算法，再换算哪几行：", base: "从 loans 里，算一算", groups: [["what", "算什么", ["`COUNT(*)", "`COUNT(DISTINCT name)", "`AVG(days)"]], ["only", "算哪几行", ["整张表", "`WHERE condition = '正常'", "`WHERE name = '小砂'"]]], need: 1, reply: q3, mio: [["lead", "DISTINCT 是「重复的只算一个」。猜一猜再送出。"], s => [[["normal", "6 次。一行一次，不管是谁借的。"], ["ask", "少了受潮那次。跟「5 个人」都是 5，意思不一样。"], ["normal", "小砂的借书单有两张，所以是 2 次。"]], [["happy", "这回数的是人。小砂出现两回，只算一个。"], ["dots", "小叶那本受潮了，没算她，剩 4 个人。"], ["dots", "只看小砂，当然只有 1 个人。可她借了 2 次。"]], [["normal", "一共 21 天，分给 6 次，每次 3 天半。"], ["ask", "少了受潮那次的 6 天，平均就降到 3 天。"], ["happy", "2 天和 4 天，拉平就是 3 天。除的是次数。"]]][s.what][s.only]] },
    compare: { toggle: "只算正常归还的", off: { what: 0, only: 0 }, on: { what: 0, only: 1 }, mio: [["normal", "整张表，6 次。"], ["dots", "少了一次。是哪一行没打钩？"]], quiz: { q: "这个5能代表全部借阅次数吗？", o: ["能，受潮记录被删了", "不能，它只数正常归还", "能，COUNT总会数整张表"], a: 1, why: "WHERE 先把受潮那次放到一边，才开始数。原表还是 6 条。" } },
    trial: asks("换个情境：班里给植物浇水，每浇一次记一行，ml 是浇了多少毫升。别人算好了数，你来查一查对不对。", [
      { say: show(WATER) + p("小果想知道：绿萝平均每次浇多少？他算出来是 200。") + find(WATER, AVG("ml")) + p("这个数对吗？"), mio: ["ask", "看看他的查询，算进去的是哪几行？"], opts: ["对，AVG 就是求平均", "不对，多肉那两次也算进去了", "不对，应该用 COUNT(*)"], a: 1, why: "对。多肉每次只喝 50 毫升，把平均拉低了。", no: ["算平均没错，可它把 5 行全算了，里面不全是绿萝。", "", "COUNT(*) 只会告诉他浇了几次，不告诉他浇了多少。"] },
      { say: p("补哪一行，才只算绿萝？"), mio: ["lead", "绿萝两个字写在哪一列？"], opts: ["`WHERE plant = '绿萝'", "`WHERE ml > 50", "`WHERE who = '绿萝'"], a: 0, why: "对，再算一次：", no: ["", "这回碰巧也对。哪天绿萝只浇了 50 毫升，它就会漏掉。", "who 是谁浇的，没有人叫绿萝，一行也留不下。"] },
      { say: find(WATER, AVG("ml"), { w: ["plant = '绿萝'", r => r.plant === "绿萝"] }) + p("(200 + 300 + 400) ÷ 3 = 300 毫升。\n小星又说：「表里有 5 行，所以有 5 个人浇过水。」他哪里想错了？写一句告诉他。"), mio: ["dots", "看看 who 那一列，都有谁？"], key: /次数|几次|[两三235]\s*次|重复|同一|不止一|多次|条数|[两2]\s*个?人|一个人|不是人/, eg: "5 是浇水的次数，小沐一个人就浇了 3 次", why: "说得对。5 行是浇了 5 次，人只有小沐和小星两个。", no: "看看 who 那一列：小沐出现了几回？一行代表一个人，还是一次？" },
    ], ["love", "数对了，也说清了数的是什么。这最要紧。"]),
    finish: { text: "你数了次数，算了平均，还看清了每个数是从哪几行来的。", points: ["统计次数时，同一人可以算多次。", "平均借几天，要按借阅次数来算。", "筛选后数到的只是留下的记录。"] },
  },

  Q4: {
    db: db(SIGN, MENU), prop: { paper: ["要：观星社", "写：绘本社", "数出 2 条？"] }, tag: "当场查出来的", ask: "它数出 2 条，你信吗？", lead: "找出查错的社团和漏掉的年龄。", mio: ["warn", "这句查询能跑，也有答案。可它数的是我要的吗？"],
    task: { title: "对着需求，一条一条查", text: "需求：数出观星社里年满12岁的报名记录条数。下面这句查询有两处写错了。改一处、改两处，看看结果各是多少。", cards: [["bad", "只看它跑没跑", "没报错，有数字，就当它对"], ["look", "对着需求查", "社团对吗？刚好 12 岁算进来了吗？"]], mio: ["dots", "写错了条件，SQL 不会提醒你，照样给个数。"] },
    first: { label: "先跑一遍原来的：", chip: "`SELECT COUNT(*)\nFROM signups\nWHERE club = '绘本' AND age > 12;", reply: () => p("报名表是这样：") + show(SIGN, ["name", "age", "club"]) + find(SIGN, COUNT, { w: ["club = '绘本' AND age > 12", r => r.club === "绘本" && r.age > 12] }) + dim("AND 像两道门，两边条件都满足才能留下。"), mio: [["lead", "先自己数：观星社里，年满 12 岁的有几行？"], ["ask", "它说 2 条，你数了几条？对不上，就是条件写错了。"]] },
    again: { label: "改一改条件，看谁被算进去：", base: "数一数，条件换成", groups: [["club", "社团", ["`club = '绘本'", "`club = '观星'"]], ["age", "年龄", ["`age > 12", "`age >= 12"]], ["join", "两个条件怎么连", ["`AND", "`OR"]]], need: 1, reply: q4, mio: [["lead", "先只改一处，看看够不够。"], s => (s.join ? ["warn", "OR 是过一道门就放进来，不该算的也混进来了。"] : s.club && s.age ? ["love", "5 条，一条不多，一条不少。两处都得改。"] : s.club ? ["ask", "社团对了。可刚好 12 岁的小果和小沐被挡在门外。"] : s.age ? ["warn", "年龄对了，社团还是绘本，算的全是别人。"] : ["warn", "两处都错：这 2 条，没有一条是我要的。"])] },
    compare: { toggle: "刚好 12 岁也算", off: { club: 1, age: 0, join: 0 }, on: { club: 1, age: 1, join: 0 }, mio: [["ask", "只改了社团，数出 3 条，还漏了两个人。"], ["happy", "加上等号，小果和小沐都回来了。"]], quiz: { q: "哪组条件完整符合需求？", o: ["club = '观星' AND age > 12", "club = '绘本' AND age >= 12", "club = '观星' AND age >= 12"], a: 2, why: "社团要对，刚好 12 岁也要算。少一样都不是要的那个数。" } },
    trial: asks("换个情境：食堂菜单在 menu 表里。小禾要数：不辣、8 元以内（8 元也算）的菜有几种。这句查询也有毛病，你来修。", [
      { say: show(MENU) + find(MENU, COUNT, { w: ["spicy = '辣' AND price < 8", r => r.spicy === "辣" && r.price < 8] }) + p("哪一截写错了？点一处。"), mio: ["ask", "一截一截对着需求念：不辣，8 元以内。"], opts: ["`SELECT COUNT(*)", "`spicy = '辣'", "`FROM menu", "`price < 8"], a: [1, 3], why: "找到了。其实有两处：要不辣，它写成了辣；8 元也算，它用 < 把 8 元漏了。", no: ["要的就是「有几种」，数一数没有错。", "", "菜单就在 menu 表里，这里没有错。", ""] },
      { say: p("把 WHERE 那一行改对，写出来："), mio: ["lead", "两处都改，中间用 AND 连起来。"], key: /spicy\s*[=＝]\s*['"‘’“”＇]\s*不辣\s*['"‘’“”＇]\s*and\s*price\s*(<\s*=|＜＝|≤)\s*8(?![\d.])|price\s*(<\s*=|＜＝|≤)\s*8\s+and\s*spicy\s*[=＝]\s*['"‘’“”＇]\s*不辣/i, eg: "WHERE spicy = '不辣' AND price <= 8", why: "改对了，再跑一遍：", no: "再对一对：spicy 后面要写不辣，外面有引号；price 要连 8 元也算。两个条件用 AND 连。" },
      { say: find(MENU, COUNT, { w: ["spicy = '不辣' AND price <= 8", r => r.spicy === "不辣" && r.price <= 8] }) + p("怎么知道 8 元真的算进来了？去菜单里核对哪道菜最管用？"), mio: ["dots", "要找一道菜，用 < 就漏，用 <= 才算。"], opts: ["冬瓜汤，3 元", "红烧鱼块，12 元", "番茄炒蛋，8 元"], a: 2, why: "对。它刚好 8 元，最容易被漏掉。它在，条件就写对了。", no: ["3 元怎么写都会算进来，查不出等号漏没漏。", "12 元怎么写都进不来，也查不出毛病。", ""] },
    ], ["love", "你不看它报没报错，看它数的是谁。这才叫检查。"]),
    finish: { text: "你对着需求一条条查，把两处写错的条件都找了出来。", points: ["先查社团名，再查年龄门槛。", "查询能跑、有数字，不等于条件写对了。", "拿刚好踩在线上的那一行去核对，最容易看出毛病。"] },
  },

  W18: {
    prop: { web: ["图书查询台", "恐龙在哪里　15 次", "星星的家　12 次", "小水滴旅行记　7 次"] }, tag: "真的能查，点一点", ask: "查出来的三本，真是借得最多的？", lead: "给图书角做一个查询台，查出借得最多的三本书。", mio: ["happy", "你说清要查什么，我来做。做好了，你可得对着借书表查我。"],
    task: { title: "同一张借书表，怎么问才查得对", text: "查询台要说清四件事：查哪一类、怎么排、要几本、要不要数总数。少说一件，或者说得含糊，我就只好自己猜。", cards: [["short", "说得含糊", "「把借出次数排好」，从多到少还是从少到多？"], ["clear", "说清方向", "「借得多的排前面」，一听就知道"]], mio: ["dots", "「排好」两个字，我可能会想反。"] },
    first: { label: "先只说一句：", chip: "做一个图书查询台", reply: () => w18({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["dots", "你没说查什么，我把 8 本原样抄了一遍，等于没查。"]] },
    again: { label: "再说清几件事：", base: "做一个图书查询台", groups: [["who", "给谁用", ["给图书角管理员用", "给读书社用"]], ["cat", "查哪一类", ["先查科普，也能换故事", "先查故事，也能换科普"]], ["order", "怎么排", ["借得多的排前面", "把借出次数排好"]], ["top", "要几本", ["只要前 3 本"]], ["count", "再加一行", ["数出这一类书一共几本"]]], need: 0, reply: w18,
      mio: [["lead", "一样一样加。送出以后，对着上面的借书表核一核。"], s => (s.order === 1 ? ["warn", s.top === 0 ? "我从少到多排了，查到的是借得最少的三本！" : "我从少到多排了。「排好」没说哪头在前。"] : s.cat === undefined ? ["dots", "没说查哪一类，科普和故事混在一起了。"] : s.order === undefined ? ["ask", s.top === 0 ? "没说怎么排，这三本只是表里靠前的三本。" : "只挑出了这一类，还没排队。"] : s.top === undefined ? ["normal", "排对了，可四本全在。只要前三，也得说一声。"] : ["love", "三本都对上了！换一类再查一遍，也要对。"])] },
    compare: { toggle: "说清借得多的排前面", off: { cat: 0, order: 1, top: 0 }, on: { cat: 0, order: 0, top: 0 }, mio: [["warn", "15 次的《恐龙在哪里》没进来，却有本 4 次的。"], ["happy", "15、12、7，跟借书表对得上。"]], quiz: { q: "页面列出三本书，怎么知道是不是借得最多的三本？", o: ["标题写着「最多」就行", "去借书表里找，有没有次数更大的没进来", "多点几次按钮，每次都一样就对"], a: 1, why: "网页怎么写都行，借书表里的数才是依据。漏掉一个更大的，就是查错了。" } },
    trial: asks("换个情境：桌游角也做了一台查询台，查每一类借得最多的三种。做的人说没问题。你两类都查一查，找出毛病。", [
      { say: game({ bug: 1 }) + p("两个按钮都点一点，跟上面的表对一对。哪一类查错了？"), mio: ["lead", "把表里最大的三个数找出来，再看下面有没有。"], opts: ["棋查错了", "牌查错了", "两类都对，SQL 写得没毛病"], a: 1, why: "找到了。地图牌借了 10 次，比动物牌的 9 次多，却没进前三。", no: ["棋是 15、12、7，跟表里对得上。再点「查牌」看看。", "", "那句 SQL 是写给人看的，写得对，不等于查得对。点「查牌」，找找 10 次的地图牌。"] },
      { say: p("网页里真正干活的是这几行。牌的次数在表里是 9、13、6、10：") + code("js", "let n = [9, 13, 6, 10];\nn = n.slice(0, 3);\nn.sort((a, b) => b - a);\nconsole.log(n.join(\" \"));", "13 9 6") + dim("slice(0, 3) 是只留前三个，sort 是排队。") + p("10 是在哪一步丢的？"), mio: ["dots", "从上往下读：先留三个，再排队……"], opts: ["先留三个，把 10 截掉了，后来才排队", "排队的时候，方向排反了", "一开始 10 就没放进去"], a: 0, why: "对。还没比谁大，就先截掉了排在最后的 10。棋没出错，是碰巧最少的围棋排在最后。", no: ["", "打印的是 13、9、6，从大到小，方向是对的。", "第一行里有 10。看看第二行做完还剩谁。"] },
      { say: p("写一句话告诉 AI 怎么改："), mio: ["ask", "两步的先后换一换，说给它听。"], key: /先.*排.*(再|后|才|然后).*(取|留|截|拿|要|选|挑|三|3)|排(好|完|序|队).{0,8}(再|后|才).{0,8}(取|留|截|拿|要|选|挑|三|3)/s, eg: "先把这一类全部排好，再取前三个", why: "说得很清楚。照你说的改好了：", no: "说清先后：先做什么，再做什么？一步是排队，一步是只留三个。" },
      { say: game() + p("改完要再查一遍。现在牌的前三是哪三个？"), mio: ["lead", "点「查牌」，看看地图牌回来没有。"], opts: ["拼音牌、动物牌、算术牌", "跳棋、五子棋、军棋", "拼音牌、地图牌、动物牌"], a: 2, why: "13、10、9，跟表里一样。这台可以给大家用了。", no: ["这是改之前的结果。再点一次「查牌」。", "这三个是棋。点「查牌」那个按钮。", ""] },
    ], ["love", "只试一类，这个毛病就溜过去了。还好你两类都查了。"]),
    finish: { text: "你说清了怎么查，还拿借书表核对，抓住了一个藏着的毛病。", points: ["说清方向：借得多的排前面。", "先把整类排好，再取前三条。", "页面上的 SQL 写得对，结果也要拿原表核一遍。"] },
  },
});
