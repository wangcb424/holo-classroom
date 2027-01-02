// Java 和 C：除法、循环、数组、方法、printf，读懂别人的程序再找毛病
import { p, dim, code, table, mark, cells, asks } from "./kit.js";
import { build, lined } from "./lessons-sql.js";

// ---------- 几课共用 ----------
const J = (lines, out) => code("java", lines.flat().join("\n"), out), C = (lines, out) => code("c", ["#include <stdio.h>", "int main(void) {", ...lines.flat().map(t => "  " + t), "  return 0;", "}"].join("\n"), out); // C 每次都要写的开头和结尾在这里补上
const shelf = (list, at) => cells([list.map((_, i) => ({ t: i })), list.map((t, i) => ({ t, c: i === at ? "#fdb644" : "#fff" }))], v => v.c ?? "transparent", v => v.t) + dim("上面一排是编号，下面是格子里的数。"); // 一排储物格，at 是取的那一格
const AGES = [[11, 12, 13], [10, 11, 9], [12, 13, 14]], adult = a => a >= 12, CLASS = ["public class Main {", "  static int addBooks(int current, int extra) {", "    int next = current + extra;", "    return next;", "  }", "  public static void main(String[] args) {", "    int saved = 4;", "    int updated = addBooks(saved, 3);", '    System.out.println(saved + " " + updated);', "  }", "}"];

// ---------- JV1 除法和盒子 ----------
const jv1 = s => {
  const b = [5, 6, 7][s.books ?? 0], half = s.div === 1, v = half ? b / 2 : b >> 1, dot = n => (Number.isInteger(n) ? n + ".0" : String(n)), src = [`int books = ${b};`, `${s.box ? "int" : "double"} each = books / ${half ? "2.0" : "2"};`, "System.out.println(each);"];
  if (s.box && half) return J(src) + p(`还没运行就停下了：${b} / 2.0 算出来是小数，int 盒子只收整数。`) + dim("Java 报的错：incompatible types: possible lossy conversion from double to int");
  return J(src, s.box ? String(v) : dot(v)) + p(half ? `${b} / 2.0：有一个是小数，就按小数算，得 ${dot(v)}。` : `${b} / 2：两个都是整数，先算出 ${v}${b % 2 ? "，那半本丢了" : ""}。${s.box ? "" : `再放进 double 盒子，显示成 ${dot(v)}。`}`);
};

// ---------- JV2 循环和清零 ----------
const jv2 = s => {
  const [cond, end] = [["batch <= 3", 3], ["batch < 3", 2], ["batch <= 5", 5]][s.to ?? 0], rows = [], outs = []; let t = 0; for (let b = 1; b <= end; b++) { const from = s.zero ? 0 : t; t = from + b; rows.push([b, b, `${from} + ${b} = ${t}`]); outs.push(t); }
  return J(["int total = 0;", `for (int batch = 1; ${cond}; batch++) {`, s.zero ? "  total = 0;" : [], "  total = total + batch;", s.each ? "  System.out.println(total);" : [], "}", s.each ? [] : "System.out.println(total);"], (s.each ? outs : [t]).join("\n")) + table(["第几轮", "batch", "total"], rows);
};

// ---------- JV3 数组 ----------
const jv3 = s => {
  const box = s.size ? [3, 5, 2, 8] : [3, 5, 2], now = box.map((v, i) => (s.put && i === 2 ? v + 4 : v)), k = [0, 2, 3, box.length - 1][s.at], src = [`int[] books = {${box.join(", ")}};`, s.put ? "books[2] = books[2] + 4;" : [], `System.out.println(${["books[0]", "books[2]", "books[3]", "books[books.length - 1]"][s.at]});`];
  return J(src, now[k] === undefined ? "ArrayIndexOutOfBoundsException" : String(now[k])) + shelf(now, k) + p(now[k] === undefined ? "三格的编号只有 0、1、2，没有 3 号格。Java 停下来，报了个错，意思是「编号出界了」。" : `取的是 ${k} 号格，也就是第 ${k + 1} 格，里面是 ${now[k]}。`);
};

// ---------- JV4 数人数，换几组来试 ----------
const jv4 = (s = {}) => {
  const ages = AGES[s.who ?? 0], hit = a => (s.op ? a >= 12 : a > 12); let t = 0; const rows = ages.map(a => { const y = hit(a); if (y) t += s.add ? a : 1; return { r: [a, y ? "算" : adult(a) ? "漏了" : "不算", t], c: y === adult(a) ? "" : "bad" }; }), need = ages.filter(adult).length;
  return J([`int[] ages = {${ages.join(", ")}};`, "int total = 0;", "for (int age : ages) {", `  if (age ${s.op ? ">=" : ">"} 12) {`, `    total = total + ${s.add ? "age" : "1"};`, "  }", "}", 'System.out.println("星帆社：" + total);'], "星帆社：" + t) + table(["年龄", "算不算", "total"], rows) + `<p>应得 ${need}，程序说 ${t}。${mark(t === need ? "对上了" : "对不上", t === need)}</p>`;
};
const count4 = s => { const list = AGES[s.who].filter(a => (s.op ? a >= 12 : a > 12)); return s.add ? list.reduce((n, a) => n + a, 0) : list.length; };
const LATE = (op, out) => J(["int[] days = {6, 7, 8};", "int total = 0;", "for (int day : days) {", `  if (day ${op} 7) {`, "    total = total + 1;", "  }", "}", "System.out.println(total);"], out);

// ---------- CL1 printf ----------
const cl1 = s => { const f = ["%.1f", "%.2f", "%.0f"][s.fmt], swap = s.order === 1; return C(["int count = 3;", "float hours = 1.5f;", `printf("人数=%d 时长=${f}${s.end ? "" : "\\n"}", ${swap ? "hours, count" : "count, hours"});`, 'printf("下午见\\n");'], swap ? undefined : `人数=3 时长=${["1.5", "1.50", "2"][s.fmt]}${s.end ? "" : "\n"}下午见`) + p(swap ? "%d 等的是整数，先来的却是小数 1.5。C 不会拦住你，可屏幕上出来什么，说不准。" : `%d 的位置填 count，${f} 的位置填 hours。${s.end ? "" : "\\n 是换行。"}`); };
const SCORE = (line, out) => C(["int a = 7;", "int b = 8;", line, 'printf("%.1f\\n", avg);'], out);

// ---------- CL2 while ----------
const cl2 = s => {
  const from = s.from ? 4 : 1, ok = n => (s.cond ? n < 3 : n <= 3), rows = []; let n = from, t = 0; while (ok(n) && rows.length < 4) { t += n; rows.push([rows.length + 1, n, t]); n += [1, 2, 0][s.step]; } const stuck = s.step === 2 && ok(n);
  return C(["int total = 0;", `int number = ${from};`, `while (number ${s.cond ? "<" : "<="} 3) {`, "  total = total + number;", [["  number++;"], ["  number = number + 2;"], []][s.step], "}", 'printf("%d\\n", total);'], stuck ? undefined : String(t)) + (rows.length ? table(["第几轮", "number", "total"], rows) : "") + p(stuck ? "第 5 轮、第 6 轮……number 还是 1，一直加下去。我只好按了停止。" : rows.length ? `number 变成 ${n}，条件不成立，停下来。` : "number 一开始就是 4，条件不成立，一轮也没做。");
};
const ROCKET = (cond, ready, out) => C(["int n = 3;", `while (${cond}) {`, '  printf("%d ", n);', ready ? ["  if (n == 1) {", '    printf("准备 ");', "  }"] : [], "  n--;", "}", 'printf("发射\\n");'], out);

// ---------- CL3 格子和文字 ----------
const cl3 = s => { const books = [3, 5, 2], tag = s.word ? "AI" : "BOOK", v = books[s.at]; return C(["int books[3] = {3, 5, 2};", `char tag[] = "${tag}";`, s.raw ? `printf("tag: %d\\n", books[${s.at}]);` : `printf("%s: %d\\n", tag, books[${s.at}]);`], v === undefined ? undefined : `${s.raw ? "tag" : tag}: ${v}`) + shelf(books, s.at) + p(v === undefined ? "没有 3 号格。C 不拦你，伸手就拿隔壁的东西：可能是个怪数，也可能让程序崩掉。说不准，所以我没写结果。" : `取的是 ${s.at} 号格，也就是第 ${s.at + 1} 格。`); };
const MAIL = (cond, out) => C(["int mail[4] = {0, 2, 1, 3};", "int total = 0;", `for (int i = 0; ${cond}; i++) {`, "  total = total + mail[i];", "}", 'printf("%d\\n", total);'], out);

// ---------- CL4 两处毛病 ----------
const run4 = ({ start = 0, cond = 0, who = 0 }) => { const ages = AGES[who], hit = a => (cond ? a > 12 : a >= 12), first = start ? 0 : 1; return { ages, hit, first, got: first + ages.filter(hit).length, need: ages.filter(adult).length }; };
const cl4 = s => { const { ages, hit, first, got, need } = run4(s); let t = first; return C([`int ages[3] = {${ages.join(", ")}};`, `int total = ${first};`, "for (int i = 0; i < 3; i++) {", `  if (ages[i] ${s.cond ? ">" : ">="} 12) {`, "    total = total + 1;", "  }", "}", 'printf("%d\\n", total);'], String(got)) + table(["来的人", "算不算", "total"], [["还没人来", "", first], ...ages.map(a => [a + " 岁", hit(a) ? "算" : "不算", hit(a) ? ++t : t])]) + p(`应得 ${need}，程序说 ${got}。`); };
const COLD = (start, out) => C(["int temps[3] = {-3, -5, -1};", `int best = ${start};`, "for (int i = 0; i < 3; i++) {", "  if (temps[i] > best) {", "    best = temps[i];", "  }", "}", 'printf("%d\\n", best);'], out);

export default lined({
  JV1: {
    prop: { code: ["int books = 5;", "double each;", "each = books / 2;", "// 2.0"] }, tag: "当场算出来的", ask: "5 除以 2，它怎么说是 2.0？", lead: "试着除一除，再把数字拼进文字。", mio: ["doubt", "5 本书分给 2 组，每组两本半。可程序说 2.0。"],
    task: { title: "那半本书，丢在哪一步", text: "在 Java 里，每个盒子要先写明装什么：int 放整数，double 放小数，String 放文字。println 是显示一行。我们换盒子、换除数，找一找半本书去了哪。", cards: [["one", "换盒子", "int 换成 double，能放小数了"], ["many", "换除数", "2 换成 2.0，除的时候就按小数算"]], mio: ["dots", "你猜，该换盒子，还是该换除数？"] },
    first: { label: "先跑这三行：", chip: "`int books = 5;\ndouble each = books / 2;\nSystem.out.println(each);", reply: () => jv1({}), mio: [["lead", "盒子已经是 double 了，能放小数。猜猜显示几？"], ["warn", "盒子没错，是除的时候就把半本丢了。"]] },
    again: { label: "改一改，再跑：", base: "分书，换个写法", groups: [["box", "用什么盒子装结果", ["`double each", "`int each"]], ["div", "除以几", ["`/ 2", "`/ 2.0"]], ["books", "有几本书", ["5 本", "6 本", "7 本"]]], need: 1, reply: jv1, mio: [["lead", "三样都选好。有一种搭配，Java 会不肯跑。"], s => (s.box && s.div ? ["warn", s.books === 1 ? "就算是 3.0，也是小数，整数盒子照样不收。" : "小数塞不进整数盒子。它宁可停下，也不偷偷丢掉半本。"] : s.books === 1 ? ["ask", "6 本刚好分完，看不出毛病。换成 5 本或 7 本。"] : s.div ? ["love", "半本留住了！靠的是 2.0，盒子只是接着它。"] : s.box ? ["dots", "整数除整数，再放进整数盒子，半本早没了。"] : ["ask", "换了大盒子也没用，除的那一步已经丢了。"])] },
    compare: { toggle: "除数写成 2.0", off: { box: 0, div: 0, books: 0 }, on: { box: 0, div: 1, books: 0 }, mio: [["normal", "两个整数相除，只剩整数部分。"], ["happy", "只多写了一个 .0，两本半就回来了。"]], quiz: { q: "哪种写法能保留平均数的小数？", o: ["books / groups", "5 / 2", "books / 2.0"], a: 2, why: "前两个都是整数除整数。只要有一边是小数，结果就按小数算。" } },
    trial: asks("换个情境：给星帆社做报名标签。这回加号两边有文字，看看 Java 是加起来，还是接起来。", [
      { say: J(["int count = 2;", 'String club = "星帆社";', "System.out.println(club + count + 1);"]) + p("会显示什么？"), mio: ["lead", "从左往右，一个加号一个加号地看。"], opts: ["星帆社3", "星帆社count1", "星帆社21"], a: 2, why: "对。文字先接上 2，变成一串字，后面的 1 也只能接上去。", no: ["要先加出 3，得让 2 和 1 先碰面。这里先碰上的是文字和 2。", "count 没有引号，拿出来的是盒子里的 2，不是它的名字。", ""] },
      { say: p("需求是显示增加一人后的数量，应选哪行？"), mio: ["ask", "想要「星帆社3」。怎么让 2 和 1 先加？"], opts: ["`club + (count + 1)", "`club + count + 1", '`club + "count + 1"'], a: 0, why: "对。括号里的先算，算出 3 再接到文字后面。", no: ["", "这就是刚才那行，会显示「星帆社21」。", "放进引号就只是字，会显示「星帆社count + 1」。"] },
      { say: J(["＿＿ name = \"小岚\";", "＿＿ age = 13;", "＿＿ hours = 1.5;"]) + p("名牌上还要三样东西。三个空，从上到下该写什么？"), mio: ["dots", "一个是文字，一个是整数，一个是小数。"], opts: ["String、double、int", "String、int、double", "int、int、double"], a: 1, why: "对。文字、整数、小数，各进各的盒子。", no: ["1.5 有小数，int 盒子装不下。", "", "「小岚」是文字，要用 String。"] },
      { say: J(["int total = 5;", "int count = 2;", 'System.out.println("还剩" + ＿＿＿＿);']) + p("要显示「还剩3」。空着的地方写什么？"), mio: ["lead", "名额 5 个，来了 2 个。记得让它先算完。"], key: /[（(]\s*(total|5)\s*[-－−]\s*(count|2)\s*[)）]/, eg: "(total - count)", why: "对，显示「还剩3」。不加括号，Java 会想拿文字去减数字，直接报错。", no: "用 total 减 count，外面包一对括号，先算完再接到文字后面。" },
    ], ["love", "标签做好了。先算完，再拼进文字，就不会乱。"]),
    finish: { text: "你找到了那半本书，还让数字乖乖地先算完、再拼进文字。", points: ["除数带小数，就能保留小数结果。", "先用括号算完，再把数字拼进文字。", "int 放整数，double 放小数，String 放文字。"] },
  },

  JV2: {
    prop: { bars: [["第 1 批：1 本", .33], ["第 2 批：2 本", .66], ["第 3 批：3 本", 1]] }, tag: "当场算出来的", ask: "加了三批书，怎么只剩 3 本？", lead: "核对报名年龄，再把几批书加起来。", mio: ["doubt", "三批书是 1、2、3 本。我一批批加，最后却说 3 本。"],
    task: { title: "放 0 的那一行，该在哪", text: "for 是循环，像按顺序整理三批图书，每轮加上这一批的数量。total 是记总数的盒子，一开始放 0。把放 0 的那一行挪一挪，看总数怎么变。", cards: [["many", "循环前放一次", "清零一次，后面越加越多"], ["one", "每轮都放", "刚加好的，下一轮又清掉"]], mio: ["dots", "只挪一行，三批书会不会丢？"] },
    first: { label: "先跑这段：", chip: "`int total = 0;\nfor (int batch = 1; batch <= 3; batch++) {\n  total = total + batch;\n}\nSystem.out.println(total);", reply: () => jv2({}), mio: [["lead", "batch 从 1 走到 3，batch++ 是每轮加 1。猜总数。"], ["normal", "1、3、6。每一轮都接着上一轮往上加。"]] },
    again: { label: "改一改，看每一轮：", base: "整理图书，换个写法", groups: [["zero", "放 0 的那一行", ["循环前放一次 0", "每轮开头都放 0"]], ["to", "做到哪一批", ["`batch <= 3", "`batch < 3", "`batch <= 5"]], ["each", "什么时候显示", ["全加完再显示", "每轮都显示"]]], need: 1, reply: jv2, mio: [["lead", "看看下面那张表，total 是接着加，还是从头来。"], s => (s.zero ? ["warn", `每轮先清零，前面的都没了，只剩最后一批的 ${[3, 2, 5][s.to]} 本。`] : s.to === 1 ? ["ask", "< 3 到第 2 批就停了，第 3 批没整理。"] : s.to === 2 ? ["normal", "多做两批：1 加到 5，一共 15 本。"] : s.each ? ["happy", "每轮都显示，看着它从 1 涨到 6。找毛病时很好用。"] : ["love", "三批都加上了，6 本，一本没少。"])] },
    compare: { toggle: "只在循环前放一次 0", off: { zero: 1, to: 0, each: 0 }, on: { zero: 0, to: 0, each: 0 }, mio: [["warn", "每轮都从 0 开始，等于只记住了第 3 批。"], ["happy", "清零只做一次，三批都留住了。"]], quiz: { q: "每轮累加前都做 total = 0，最后显示几？", o: ["6", "3", "0"], a: 1, why: "清零以后还会加上这一批。最后一轮加的是 3，所以剩 3，不是 0。" } },
    trial: asks("换个情境：活动门口要分组。年满 12 岁的显示「开放组」，不够的显示「准备组」。if 像门口的检查，一行一行把它拼好。", [
      ...build("java", ["int age = 12;"], ["if (age >= 12) {", '  System.out.println("开放组");', "} else {"], ['  System.out.println("准备组");', "}"], { "} else {": "else 是「不然的话」。前面得先有检查，和通过以后要做的事。", "if (age > 12) {": "> 12 会漏掉刚好 12 岁的。规则是年满 12 岁，刚好也算。", '  System.out.println("开放组");': "先检查年龄，再说显示什么。", "if (age >= 12) {": "" }, [["lead", "门口的检查放最前面。小心，有两句很像。"], ["dots", "通过了检查，要显示什么？"], ["ask", "下面那行「准备组」，是给没通过的人看的。"]]),
      { say: J(["int age = 12;", "if (age >= 12) {", '  System.out.println("开放组");', "} else {", '  System.out.println("准备组");', "}"], "开放组") + p("把第一行改成 int age = 11，会显示什么？"), mio: ["dots", "11 >= 12，成立吗？"], opts: ["准备组", "开放组和准备组都显示", "什么都不显示"], a: 0, why: "对。检查没通过，就走 else 那一边。", no: ["", "两边只会走一边。检查只有通过和没通过两种。", "没通过也有事做：else 后面写着呢。"] },
    ], ["love", "门口的检查装好了，刚好 12 岁的也能进。"]),
    finish: { text: "你看清了循环的每一轮，还拼好了一道门口的检查。", points: ["循环里每轮都能给总数加一次。", "清零只做一次，要放在循环前面。", "用 >= 才能算上刚好12岁。"] },
  },

  JV3: {
    prop: { table: [["编号", "0", "1", "2"], ["几本书", "3", "5", "2"]] }, tag: "当场算出来的", ask: "第三格的编号，为什么是 2？", lead: "按编号找书，再看程序交回什么数。", mio: ["doubt", "一共三格，我去开 3 号格。咦，怎么没有？"],
    task: { title: "从 0 数起的一排格子", text: "数组像一排储物格，编号从0开始。int[] books 是一排放整数的格子，books.length 是格子个数。换个编号取一取，看会拿到什么。", cards: [["one", "写死编号", "books[2]，永远拿 2 号格"], ["many", "用格数来算", "books.length - 1，拿最后一格"]], mio: ["dots", "要是哪天多了一格，两种写法还一样吗？"] },
    first: { label: "先取一格：", chip: "`int[] books = {3, 5, 2};\nSystem.out.println(books[0]);", reply: () => jv3({ at: 0 }), mio: [["lead", "0 号格？猜猜拿到几。"], ["normal", "0 号就是第一格，里面是 3。"]] },
    again: { label: "换编号，换格子：", base: "从 books 里取一格", groups: [["at", "取哪一格", ["`books[0]", "`books[2]", "`books[3]", "`books[books.length - 1]"]], ["size", "有几格", ["三格：3、5、2", "四格：3、5、2、8"]], ["put", "取之前", ["什么也不动", "先给 2 号格加 4 本"]]], need: 1, reply: jv3, mio: [["lead", "想拿最后一格的话，你会写哪个？"], s => (s.at === 2 ? (s.size ? ["normal", "有四格，3 号就是最后一格，拿得到。"] : ["warn", "一共 3 格，可没有 3 号格。最后一格是 2 号。"]) : s.at === 3 ? ["love", `格数是 ${s.size ? 4 : 3}，减 1 就是最后一格的编号。多一格也不怕。`] : s.at === 0 ? ["normal", s.put ? "加的是 2 号格，碰不到 0 号格。" : "0 号是第一格，不是「没有」。"] : s.put ? ["happy", "先把 2 改成 6 放回原来那格，再拿出来。"] : s.size ? ["ask", "多了一格，2 号就不是最后一格了。"] : ["normal", "三格的时候，2 号正好是最后一格。"])] },
    compare: { toggle: "写成 length - 1", off: { at: 1, size: 1, put: 0 }, on: { at: 3, size: 1, put: 0 }, mio: [["ask", "变成四格了，写死的 2 号拿到的是倒数第二格。"], ["happy", "4 减 1 是 3，正好是最后一格。"]], quiz: { q: "想读取最后一格，应该用哪个表达式？", o: ["books[books.length - 1]", "books[books.length]", "books[1]"], a: 0, why: "编号从 0 数起，最后一格的编号总比格数少 1。" } },
    trial: asks("换个情境：做几台小机器。在 Java 里，方法像一台小机器：放进去几个数，return 把算好的数交回来。", [
      { say: J(CLASS) + dim("程序从 main 开始跑。addBooks 是一台加法小机器。") + p("最后输出什么？"), mio: ["lead", "先找 main，从那里往下走。"], opts: ["7 7", "4 7", "4 3"], a: 1, why: "对。saved 还是 4，机器交回来的 7 放进了 updated。", no: ["机器只是拿 saved 的 4 去算，没有改它，它还是 4。", "", "3 是放进机器的数。updated 装的是机器交回来的数。"] },
      { say: J(CLASS.map(t => t.replace("return next", "return current")), "4 4") + p("有人改坏了机器，updated 变成 4 了。毛病在哪一行？"), mio: ["ask", "机器里明明算出了 7。它交出来的是哪一个？"], opts: ["`return current;", "`int next = current + extra;", "`int updated = addBooks(saved, 3);"], a: 0, why: "找到了。7 算好了放在 next 里，可交回去的是 current。", no: ["", "这一行算得对，next 是 7。看看它后来有没有交出去。", "放进去的是 4 和 3，没有错。看看机器里面。"] },
      { say: J(["static int days(int pages) {", "  return ＿＿＿＿;", "}"]) + p("做一台新机器：放进一本书的页数 pages，每天看 10 页，交回要看几天。空着的地方写什么？"), mio: ["lead", "30 页，每天 10 页，是几天？你怎么算的？"], key: /pages\s*\/\s*10(?!\d)/, eg: "pages / 10", why: "对。放进 30，交回 3。这台机器哪本书都能用。", no: "用总页数除以每天看的 10 页。除号在代码里写成 / 。" },
    ], ["love", "你造了一台自己的小机器。放进去，交回来。"]),
    finish: { text: "你按编号找到了书，还看懂了方法怎么把结果交回来。", points: ["最后一个格子的编号比格数少1。", "三格数组只读编号0到2。", "return 把方法的结果交回调用处。"] },
  },

  JV4: {
    prop: { chat: ["11、12、13 岁来报名", "星帆社：1", "不对吧？"] }, tag: "当场算出来的", ask: "来了两个够格的，怎么只数到一个？", lead: "找出漏算的年龄，再换一组输入试试。", mio: ["warn", "规则是年满 12 岁。11、12、13 岁来了，我只数到 1 个。"],
    task: { title: "改一处，换三组人来试", text: "需求：年满12岁，每人计一次；没有符合的人应得0。先找出哪里漏了人，再换几组年龄，看改过的程序是不是都答得对。", cards: [["look", "找出那一行", "是判断写错了，还是加错了"], ["many", "换几组来试", "有人刚好 12 岁，也有谁都不够的"]], mio: ["dots", "试一组就对了，能放心吗？"] },
    first: { label: "先跑原来的程序：", chip: "报名的是 11、12、13 岁，数一数", reply: () => jv4() + dim("for (int age : ages) 是把年龄一个一个拿出来看，if 是检查。"), mio: [["lead", "先自己数：年满 12 岁的有几个？"], ["ask", "看 12 那一行：他刚好 12 岁，却漏了。"]] },
    again: { label: "改判断，改加法，再换人：", base: "数报名的人，换个写法", groups: [["op", "怎么判断", ["`age > 12", "`age >= 12"]], ["add", "每次加什么", ["`total + 1", "`total + age"]], ["who", "拿谁来试", ["`{11, 12, 13}", "`{10, 11, 9}", "`{12, 13, 14}"]]], need: 1, reply: jv4, mio: [["lead", "有一组人，拿哪种写法去试都对。小心别被骗了。"], s => (s.who === 1 ? (s.op && !s.add ? ["normal", "没人够格，答 0，对。可这组分不出写法好坏。"] : ["warn", "对是对上了，可毛病还在。没人够格，它没机会露出来。"]) : s.add ? ["warn", `三个孩子数出 ${count4(s)} 个人？加的是年龄，不是人数。`] : s.op ? ["love", "这组对了。另外两组也对，才算修好。"] : ["ask", "刚好 12 岁的没算。年满 12 岁，应该包括他。"])] },
    compare: { toggle: "把 > 改成 >=", off: { op: 0, add: 0, who: 0 }, on: { op: 1, add: 0, who: 0 }, mio: [["ask", "只算了 13 岁的，12 岁的被挡在外面。"], ["happy", "只多了一个等号，2 个人都算上了。"]], quiz: { q: "哪组试法同时试到12岁和它两边？", o: ["只试[13,14,15]", "[11,12,13] 应得2", "只试[10,10,10]"], a: 1, why: "差一点、刚好、多一点都有，判断写错一点就会露出来。" } },
    trial: asks("换个情境：图书角的规矩是「借满 7 天就提醒」。甲、乙、丙各写了一个数要提醒几本的程序。先别看代码，你来试出谁写对了。", [
      { say: p("只能挑一组天数，让三个程序都跑一遍。挑哪一组，最能分出对错？"), mio: ["lead", "想想毛病最爱躲在哪里：刚好 7 天的时候。"], opts: ["借了 1、2、3 天", "借了 8、9、10 天", "借了 6、7、8 天"], a: 2, why: "挑得好，三个程序的答案不一样了：", no: ["甲、乙、丙都答 0，应得也是 0。一个毛病都没露出来。", "应得 3。甲答 3，乙答 3，丙答 0。只抓到丙，甲和乙还分不出来。", ""] },
      { say: table(["程序", "答几本"], [["甲", 1], ["乙", 2], ["丙", 1]]) + p("三本书借了 6、7、8 天。谁写对了？"), mio: ["ask", "先自己算：借满 7 天的有几本？"], opts: ["甲", "乙", "丙"], a: 1, why: "对。7 天和 8 天的都借满了，应该提醒 2 本。", no: ["它少提醒了一本。7 天那本，算不算借满 7 天？", "", "它也只提醒了一本。7 天和 8 天，它漏了一个。"] },
      { say: p("打开甲的代码看看：") + LATE(">", "1") + p("括号里的判断该改成什么？"), mio: ["lead", "只改一处，让刚好 7 天的也算进来。"], key: /day\s*(>\s*=|≥|＞＝)\s*7(?!\d)|day\s*[>＞]\s*6(?!\d)/, eg: "day >= 7", why: "修好了，跟乙一样答 2。丙写的是 day == 7，只认刚好 7 天，所以漏了 8 天的。", no: "写成 day 比较 7 的样子。借满 7 天，7 天当天也要算。" },
    ], ["love", "没看代码，你就试出了谁有毛病。这就是测试。"]),
    finish: { text: "你找出了漏算的那个人，还会挑最管用的一组来试。", points: ["只写 > 会漏算刚好达到门槛的人。", "用11、12、13岁一起测，能查门槛。", "一组答对了还不算完，换几组都对才放心。"] },
  },

  CL1: {
    prop: { code: ['printf("人数=count");', "", "人数=count", "// 3 呢？"] }, tag: "当场算出来的", ask: "写了 count，怎么没显示 3？", lead: "试两种除法，再看数字怎么显示。", mio: ["doubt", "count 里明明装着 3，屏幕上却是 count 这几个字母。"],
    task: { title: "引号里，给数字留个空位", text: "C 用 printf 显示东西。引号里的字原样显示，%d 是给整数留的空位，%.1f 给小数留。逗号后面的值，按顺序填进去。", cards: [["one", "%d", "整数的空位，人数用它"], ["many", "%.1f", "小数的空位，留一位小数"]], mio: ["dots", "空位留错了，或者填反了，会怎么样？"] },
    first: { label: "先直接把名字写进引号：", chip: '`#include <stdio.h>\nint main(void) {\n  int count = 3;\n  printf("人数=count\\n");\n  return 0;\n}', reply: () => C(["int count = 3;", 'printf("人数=count\\n");'], "人数=count") + dim("第一行借来 printf，main 是程序开始的地方。每个 C 程序都这样开头，先照着读。"), mio: [["lead", "int count = 3 是把 3 放进盒子。猜猜显示什么？"], ["warn", "引号里的字，我一个不改照样显示。得给 3 留个空位。"]] },
    again: { label: "留好空位，再显示一次：", base: "显示报名通知", groups: [["fmt", "时长的空位", ["`%.1f", "`%.2f", "`%.0f"]], ["order", "后面填什么", ["`count, hours", "`hours, count"]], ["end", "第一句结尾", ["写 \\n", "不写"]]], need: 1, reply: cl1, mio: [["lead", "时长是 1.5 小时。换换空位，看它还是不是 1.5。"], s => (s.order ? ["warn", "空位和值要一个对一个。填反了，可能冒出一串乱数。"] : s.fmt === 2 ? ["warn", s.end ? "1.5 显示成了 2，两句话还粘在一起了。" : "1.5 显示成了 2！盒子里没变，是空位不留小数。"] : s.end ? ["ask", "没写 \\n，不会自己换行，两句话粘在一起了。"] : s.fmt ? ["normal", "1.50 还是 1.5，只是多显示了一位。"] : ["love", "3 个人，1.5 小时，一个对一个，清清楚楚。"])] },
    compare: { toggle: "留一位小数", off: { fmt: 2, order: 0, end: 0 }, on: { fmt: 0, order: 0, end: 0 }, mio: [["warn", "活动是 1.5 小时，通知却写 2。大家会等错时间。"], ["happy", "%.1f 留了一位小数，1.5 就看得见了。"]], quiz: { q: "哪个格式能显示整数人数和一位小数时长？", o: ['"人数=%s 时长=%d"', '"人数=%d 时长=%.1f"', '"人数=%d 时长=%s"'], a: 1, why: "%d 放整数，%.1f 放一位小数。%s 是给文字留的，放不了数字。" } },
    trial: asks("换个情境：飞镖比了两局，7 分和 8 分，要算出平均分再显示出来。float 是放小数的盒子。", [
      { say: SCORE("float avg = (a + b) / 2;") + p("会显示几？"), mio: ["lead", "先看 (a + b) / 2 这一步，两边都是整数。"], opts: ["7.5", "7", "7.0"], a: 2, why: "对。15 / 2 只留整数 7，再用 %.1f 显示成 7.0。", no: ["15 和 2 都是整数。C 的整数相除，半分会被丢掉。", "%.1f 总会显示一位小数，哪怕那一位是 0。", ""] },
      { say: SCORE("float avg = (a + b) / 2;", "7.0") + p("哪一种改法，能得到 7.5？"), mio: ["ask", "半分是在哪一步丢的？就改那一步。"], opts: ['`printf("%.2f\\n", avg);', "`float avg = (a + b) / 2.0f;", "`int avg = (a + b) / 2;"], a: 1, why: "对。2.0f 是小数，有一边是小数，就按小数算。", no: ["这样只是多显示一位，变成 7.00。丢掉的半分回不来。", "", "整数盒子连小数点都放不下，半分更没地方去了。"] },
      { say: SCORE("float avg = (a + b) / 2.0f;", "7.5") + p("最后想显示成「平均7.5分」。printf 的引号里写什么？"), mio: ["lead", "字照写，数字的位置留个空位。"], key: /平均\s*%\.1f\s*分/, eg: "平均%.1f分\\n", why: "对。逗号后面再写上 avg，就会显示「平均7.5分」。", no: "「平均」和「分」照写，中间是给一位小数留的空位。别直接写 7.5，下次分数会变。" },
    ], ["love", "算对了，也显示对了。这两步都会出错，要分开查。"]),
    finish: { text: "你给数字留好了空位，还找回了平均分里丢掉的半分。", points: ["%.1f 会显示一位小数。", "整数相除会舍去小数部分。", "引号里的空位和后面的值，要一个对一个。"] },
  },

  CL2: {
    prop: { code: ["while (number <= 3) {", "  total = ...", "  // number++;", "}"] }, tag: "当场算出来的", ask: "少写一行，怎么就停不下来？", lead: "查报名条件，再看程序怎么重复做事。", mio: ["warn", "收三批卡片，我却收了一百轮还没停。救命！"],
    task: { title: "循环靠什么停下来", text: "while 像反复检查的门，条件成立就再做一轮。number++ 让编号加1。改一改条件和这一行，看它做几轮、在哪停。", cards: [["look", "看条件", "number <= 3，成立就再做一轮"], ["tool", "看每轮的变化", "number 有没有往前走"]], mio: ["dots", "门一直开着，我就一直进去。谁来关门？"] },
    first: { label: "先跑好的那份：", chip: "依次收 1、2、3 张卡片，加起来", reply: () => cl2({ step: 0, cond: 0, from: 0 }), mio: [["lead", "先心算 1 + 2 + 3，再送出。"], ["normal", "三轮，6 张。number 走到 4，门就关了。"]] },
    again: { label: "改循环的三个地方：", base: "收卡片，换个写法", groups: [["step", "每轮最后一行", ["`number++;", "`number = number + 2;", "漏掉这一行"]], ["cond", "什么时候再做一轮", ["`number <= 3", "`number < 3"]], ["from", "从几开始", ["`int number = 1;", "`int number = 4;"]]], need: 1, reply: cl2, mio: [["lead", "想看停不下来的样子吗？漏掉一行试试。"], s => (s.from ? ["dots", "一上来门就关着，一轮也没做，总数还是 0。"] : s.step === 2 ? ["warn", "number 一直是 1，门一直开着。快按停止！"] : s.step === 1 ? ["ask", s.cond ? "加 2 就跳到 3，3 又不小于 3，只做了一轮。" : "一次跳两步，第 2 批被跳过去了。"] : s.cond ? ["ask", "< 3 不要刚好是 3 的，漏了第 3 批。"] : ["love", "三批都收了，一批没多，一批没少。"])] },
    compare: { toggle: "写上 number++;", off: { step: 2, cond: 0, from: 0 }, on: { step: 0, cond: 0, from: 0 }, mio: [["warn", "少了一行，number 不动，循环就不会停。"], ["happy", "每轮往前走一步，走到 4 就停。"]], quiz: { q: "漏掉 number++ 会发生什么？", o: ["自动跳到4", "只执行一轮", "number一直为1，条件一直成立"], a: 2, why: "电脑不会替你往前走。number 不变，1 <= 3 永远成立。" } },
    trial: asks("换个情境：火箭倒数。n-- 是每轮减 1。读一读，改一改，让它喊得刚刚好。", [
      { say: ROCKET("n > 0") + p("会显示什么？"), mio: ["lead", "n 从 3 开始，每轮先显示，再减 1。"], opts: ["3 2 1 0 发射", "3 2 1 发射", "1 2 3 发射"], a: 1, why: "对。n 减到 0，0 > 0 不成立，就停了。", no: ["n 到 0 的时候，0 > 0 不成立，门先关了，0 没机会显示。", "", "n-- 是减 1，从 3 往下数。"] },
      { say: p("有人把 n-- 错写成 n++。会怎样？"), mio: ["ask", "n 越变越大。那 n > 0 还会不成立吗？"], opts: ["一个数也不显示", "3 2 1 发射，跟原来一样", "3 4 5 6……停不下来"], a: 2, why: "对。每一轮都离 0 更远，门一直开着。", no: ["3 > 0 是成立的，第一轮就会显示 3。", "n++ 是加 1，不会从 3 变成 2。", ""] },
      { say: p("数到 1 的时候，要多喊一声「准备」。这个检查怎么写？"), mio: ["dots", "一个等号，和两个等号，不是一回事。"], opts: ["`if (n == 1)", "`if (n = 1)", "`if (n > 1)"], a: 0, why: "对。两个等号是问「是不是 1」。", no: ["", "一个等号是把 1 放进 n，不是在问。n 被改掉，倒数就乱了。", "n > 1 是数到 3 和 2 的时候，喊早了。"] },
      { say: ROCKET("n > 0", 1, "3 2 1 准备 发射") + p("还想把 0 也喊出来：3 2 1 准备 0 发射。while 的条件改成什么？"), mio: ["lead", "想让刚好是 0 的那一轮也做。"], key: /n\s*(>\s*=|≥|＞＝)\s*0|n\s*[>＞]\s*[-－]\s*1|n\s*!=\s*-\s*1/, eg: "n >= 0", why: "对，多做一轮，0 也喊出来了。", no: "现在是 n > 0，0 被挡在外面。写出新的条件，让 0 也通过。" },
    ], ["love", "发射！什么时候开始、什么时候停，都由你说了算。"]),
    finish: { text: "你看清了循环怎么转、怎么停，还让火箭倒数得刚刚好。", points: ["while 的条件一直成立，循环就不会停。", "每一轮都要往停下来的方向走一步。", "一个等号是放进去，两个等号才是比一比。"] },
  },

  CL3: {
    prop: { svg: `<g font-weight="800" text-anchor="middle">${[3, 5, 2, "?"].map((v, i) => `<rect x="${336 + i * 60}" y="120" width="54" height="64" rx="10" fill="${i < 3 ? "#fff" : "#ffe2c4"}" stroke="${i < 3 ? "#5149d3" : "#a8480c"}" stroke-width="3"${i < 3 ? "" : ' stroke-dasharray="7 5"'}/><text x="${363 + i * 60}" y="162" font-size="28" fill="${i < 3 ? "#3b2a63" : "#a8480c"}">${v}</text><text x="${363 + i * 60}" y="210" font-size="17" fill="#fff">${i} 号</text>`).join("")}</g>` }, tag: "当场算出来的", ask: "没有的格子，C 会拦住你吗？", lead: "按格子编号取数，再让程序显示文字。", mio: ["doubt", "一排只有三格，我伸手去拿 3 号格，没人拦我。"],
    task: { title: "三个格子，和一张标签", text: "数组像一排储物格，编号从0开始。char tag[] 装一段文字，像写着字的小纸条。printf 里，%d 给整数留空位，%s 给文字留空位。", cards: [["ok", "编号 0 到 2", "三个格子，拿得到"], ["bad", "编号 3", "没有这一格，拿到什么说不准"]], mio: ["dots", "有的语言会停下来报错。C 会怎么做？"] },
    first: { label: "先取一格，配上标签：", chip: "取 1 号格，标签写 BOOK", reply: () => cl3({ at: 1 }), mio: [["lead", "1 号格是第几格？猜好再送出。"], ["normal", "1 号是第二格，5 本。BOOK 填进了 %s 的空位。"]] },
    again: { label: "换格子，换标签：", base: "显示一格图书数", groups: [["at", "取哪一格", ["`books[0]", "`books[1]", "`books[2]", "`books[3]"]], ["word", "纸条上写什么", ['`"BOOK"', '`"AI"']], ["raw", "标签怎么显示", ["用 %s 留空位", "把 tag 直接写进引号"]]], need: 1, reply: cl3, mio: [["lead", "books[3] 也能选。选了看看我敢不敢给结果。"], s => (s.at === 3 ? ["warn", "这种错最难找：不报错，还可能给你一个像样的数。"] : s.raw ? ["ask", `写进引号的 tag 就是三个字母，纸条上的 ${s.word ? "AI" : "BOOK"} 没用上。`] : s.at === 2 ? ["love", "2 号是最后一格。再往后就没有了。"] : ["happy", s.at ? "1 号是第二格，里面 5 本。" : "0 号是第一格，里面 3 本。"])] },
    compare: { toggle: "编号不越过最后一格", off: { at: 3, word: 0, raw: 0 }, on: { at: 2, word: 0, raw: 0 }, mio: [["warn", "我不给结果，因为每台电脑都可能不一样。"], ["happy", "2 号格在，结果就一定是 2。"]], quiz: { q: "books 有3项，编号用哪个范围不会出错？", o: ["0到2", "1到3", "0到3"], a: 0, why: "从 0 数起，三格就是 0、1、2。1 到 3 漏了第一格，还越过了最后一格。" } },
    trial: asks("换个情境：楼下有 4 个信箱，编号从 0 开始。先换标签，再把信加起来，里面藏着一处越界。", [
      { say: C(['char tag[] = "AI";', 'printf("%s\\n", tag);'], "AI") + p("想让标签显示 BOOK，应改哪里？"), mio: ["lead", "哪里装着要显示的字？"], opts: ["把 %s 改为 %d", '把 "AI" 改为 "BOOK"', "把 tag 改为 main"], a: 1, why: "对。换掉纸条上的字，%s 就显示新的字。", no: ["%d 是给整数留的空位，纸条上是文字，对不上。", "", "main 是程序开始的地方，不是标签上的字。"] },
      { say: MAIL("i <= 4") + p("这段想把 4 个信箱里的信加起来。哪一处会越过最后一格？"), mio: ["ask", "i 会从几走到几？一个一个数。"], opts: ["`int total = 0;", "`total + mail[i]", "`i <= 4"], a: 2, why: "找到了。i 会走到 4，可编号只有 0、1、2、3。", no: ["从 0 开始加，没有错。", "取第 i 号格，写法没错。问题是 i 最后会走到几？", ""] },
      { say: p("那一处改成什么，就刚好走完 4 格？"), mio: ["lead", "最后一轮，i 应该是几？"], key: /i\s*<\s*4(?!\d)|i\s*(<\s*=|≤|＜＝)\s*3(?!\d)/, eg: "i < 4", why: "对，i 走 0、1、2、3，正好 4 格。再跑一遍：", no: "最后一格是 3 号。写出 i 的条件，让它走到 3 就停。" },
      { say: MAIL("i < 4", "6") + p("一共 6 封信。小沐的信箱是左边数第 3 个，要看哪一格？"), mio: ["dots", "第 3 个，编号可不是 3。"], opts: ["`mail[3]", "`mail[2]", "`mail[1]"], a: 1, why: "对。第 3 个是 2 号格，里面有 1 封信。", no: ["mail[3] 是第 4 个信箱，拿错别人的信啦。", "", "mail[1] 是第 2 个信箱。编号比「第几个」少 1，不是少 2。"] },
    ], ["love", "信没拿错，也没翻到隔壁去。编号算得真准。"]),
    finish: { text: "你按编号取到了数，显示了文字，还拦下了一次越界。", points: ["三个格子的编号是0、1、2。", "%s 显示的是引号里的整段文字。", "读没有的格子，C 不一定报错，要自己算好编号。"] },
  },

  CL4: {
    prop: { chat: ["10、11、9 岁来报名", "有 1 个人够 12 岁", "哪来的 1 个？"] }, tag: "当场算出来的", ask: "答案对了，程序就没毛病吗？", lead: "找出多算的人数，换几组年龄核对修法。", mio: ["doubt", "三个孩子都不够 12 岁，我却数出了 1 个人。"],
    task: { title: "两处毛病，有时会抵消", text: "需求：年满12岁，每人计一次；没有符合的人应得0。这回看两处：total 从几开始，判断写 > 还是 >=。每改一次，都换几组人来试。", cards: [["one", "从几开始数", "还没来人，应该是 0 个"], ["look", "刚好 12 岁算不算", "年满 12 岁，刚好也算"]], mio: ["dots", "一处多算一个，一处少算一个，合起来会怎样？"] },
    checks: (_, s) => { const { got, need, first } = run4(s); return [["人数对得上", got === need], ["从 0 开始数", first === 0], ["刚好 12 岁也算", !s.cond]]; },
    first: { label: "先跑原来的程序：", chip: "报名的是 11、12、13 岁，数一数", reply: () => cl4({}), mio: [["lead", "够 12 岁的有几个？心里数好再送出。"], ["ask", "多了一个！看表的第一行：还没来人，就已经是 1 了。"]] },
    again: { label: "改两处，换三组人：", base: "数报名的人，换个写法", groups: [["start", "从几开始数", ["`int total = 1;", "`int total = 0;"]], ["cond", "怎么判断", ["`ages[i] >= 12", "`ages[i] > 12"]], ["who", "拿谁来试", ["`{11, 12, 13}", "`{10, 11, 9}", "`{12, 13, 14}"]]], need: 1, reply: cl4, mio: [["lead", "有一种选法，两处都错，人数却对上了。找找看？"], s => (!s.start && s.cond ? (s.who === 1 ? ["warn", "这组露馅了：没人够格，它却说有 1 个。"] : ["doubt", "找到了！多算一个，又漏一个，碰巧对上。它还是错的。"]) : !s.start ? ["ask", "从 1 开始数，不管来的是谁，都会多一个。"] : s.cond ? (s.who === 1 ? ["dots", "人数对了，可 > 的毛病这组试不出来。"] : ["ask", "刚好 12 岁的没算，少了一个。"]) : ["love", "三条都做到了。换另外两组，也还是对的。"])] },
    compare: { toggle: "两处毛病都改掉", off: { start: 0, cond: 1, who: 1 }, on: { start: 1, cond: 0, who: 1 }, mio: [["warn", "换成谁都不够格的一组，碰巧就不灵了。"], ["happy", "没人够格，就老老实实答 0。"]], quiz: { q: "哪个例子最容易看出起始人数多了1？", o: ["[10,11,9] 应得0", "只试13岁", "只试12岁"], a: 0, why: "一个都不该算，最后却有 1，这个 1 只能是开头就有的。" } },
    trial: asks("换个情境：找出这三天里最高的气温。best 记着目前最高的，遇到更高的就换掉。它也栽在「从几开始」上。", [
      { say: COLD("0", "0") + p("最高明明是 -1 度，程序却说 0 度。毛病在哪一行？"), mio: ["ask", "一天一天比：-3 比 best 高吗？-5 呢？"], opts: ["`if (temps[i] > best)", "`best = temps[i];", "`int best = 0;"], a: 2, why: "找到了。开头就放了 0，零下的天气谁也比不过它。", no: ["找更高的，用 > 没错。想想它一直在跟谁比。", "遇到更高的就记下来，没错。可这一行一次也没轮到。", ""] },
      { say: p("那 best 一开始放什么最稳？"), mio: ["dots", "要让第一天就能比得上，又不能凭空编一个数。"], opts: ["`int best = -1;", "`int best = temps[0];", "`int best = 100;"], a: 1, why: "对。从真的有的那一天开始比，冷天热天都不怕。", no: ["这三天碰巧对。换三个更冷的日子，它又错了。", "", "100 比哪天都高，最后会说最高 100 度。"] },
      { say: COLD("temps[0]", "-1") + p("小果还是想写 int best = -1，说他试过，答案是对的。你给他三个温度，让他看见会错。写三个数，用逗号隔开："), mio: ["lead", "要让最高的那天，也比 -1 度更冷。"], key: /^\s*((-|−|－|零下)\s*([2-9]|[1-9]\d)\s*度?[\s,，、]*){3}$/, eg: "-8, -6, -7", why: "这组好！三天都没到 -1 度，他的程序却会说最高 -1 度。", no: "三个数都要比 -1 更冷，才能把毛病逼出来。像 -4 这样写，要三个。" },
    ], ["love", "你会自己出题考程序了。碰巧对的，骗不了你。"]),
    finish: { text: "你拆穿了一次碰巧的「对」，还自己出题把毛病逼了出来。", points: ["计人数先从0开始。", "没有人符合条件时，结果应是0。", "两处错可能刚好抵消，要多换几组来试。"] },
  },
});
