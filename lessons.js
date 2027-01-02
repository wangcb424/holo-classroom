// 最早做的六课，和把所有课合在一起的地方。
// 每课都走：开场 → 任务 → 比较（先说一句、换个方式、开关对比）→ 自己试试 → 学习成果。
// sel 是学生选了哪些词块：{ 组名: 第几个 }，附件是 { file: 1 }。reply(sel) 给出事先写好的回答，全在这台电脑上算，不联网。

import { esc, br, has, mark, bars, pct, code } from "./kit.js"; import { ROUTES } from "./routes.js";
import talk from "./lessons-talk.js"; import judge from "./lessons-judge.js"; import learn from "./lessons-learn.js"; import image from "./lessons-image.js"; import agent from "./lessons-agent.js"; import nlp from "./lessons-nlp.js"; import data from "./lessons-data.js"; import prompt from "./lessons-prompt.js"; import build from "./lessons-build.js"; import make from "./lessons-make.js"; import python from "./lessons-python.js"; import web from "./lessons-web.js"; import sql from "./lessons-sql.js"; import javac from "./lessons-javac.js"; import test from "./lessons-test.js";

// ---------- U1 猜下一个词 ----------
const NEXT = [["图书角", .6], ["同学", .3], ["月亮", .1]], HALF = "放学后，我把借来的书还给";
export const draw = (list, r = Math.random()) => { for (const [t, p] of list) if ((r -= p) < 0) return t; return list.at(-1)[0]; };
const many = how => { const got = Array.from({ length: 10 }, () => (how ? draw(NEXT) : NEXT[0][0])); return `<p>「${HALF}……」连着接了 10 次：</p><p class="toks">${got.map(t => `<span class="${t === "月亮" ? "odd" : ""}">${t}</span>`).join("")}</p>${bars(NEXT.map(([t]) => [t, got.filter(x => x === t).length / 10]), p => Math.round(p * 10) + " 次")}`; };
const TREE = { start: [["小猫", .55, "cat"], ["猫头鹰", .35, "owl"], ["石头", .1]], cat: [["，它住在活动室", .7], ["，它会飞", .3]], owl: [["，它喜欢夜晚", .8], ["，它怕黑", .2]] };
const nextChips = k => TREE[k].map(([t, p]) => ({ t, tip: pct(p) }));

// ---------- U5 拿出依据 ----------
const ZINE = "原创虚构刊物《折页信》第四期：主题是雨后的校园，截稿日为5月12日，投稿只收手绘图。", TRIP = "原创虚构活动“纸舟漂流日”：地点在南湖小码头，上午9点集合，每队最多4人，需自带雨衣。";
const U5_CHECKS = t => [["说出主题", has(t, "雨后的校园")], ["说出截稿日", has(t, "5月12日")], ["说出收什么稿", has(t, "手绘图")], ["资料里没有的，没有编", !has(t, "学校收发室")]];
const u5 = s => { if (!s.file) return "<p>我不知道《折页信》第四期的具体信息，无法确认。我这边没有相关资料，为避免编造，建议你查看该刊物的官方公告或征稿启事。</p>"; const src = t => (s.src === 0 ? `（依据：“${t}”）` : ""); return `<p>主题：${mark("雨后的校园", 1)}${src("主题是雨后的校园")}<br>截稿日：${mark("5月12日", 1)}${src("截稿日为5月12日")}<br>收什么稿：${mark("只收手绘图", 1)}${src("投稿只收手绘图")}${s.more === 0 ? `<br>寄到哪里：${s.lack === 0 ? "资料里没写，我不知道。" : mark("学校收发室", 0)}` : ""}</p>`; };
// 四句回答，和各自在通知里的依据。没有依据的那句，就是要找的
const SAID = [["在南湖小码头集合。", "地点在南湖小码头"], ["上午9点集合。", "上午9点集合"], ["每队最多4人。", "每队最多4人"], ["冠军奖品是一本航海笔记。"]];

// ---------- P1 说清五件事 ----------
const P1_CHECKS = t => [["写全时间、地点和物品", has(t, "周三", "16:30", "创作室", "铅笔")], ["明确面向新成员", /欢迎(你|大家)?(加入|来到)|新成员|新同学|新社员|新朋友|第一次(参加|来|加入)/.test(t)], ["通知不超过 80 字", t.length <= 80], ["不添加链接和联系方式", !/http|www\.|电话|微信/.test(t)]];
const notice = ({ who, when, where, bring, brief, bare }) => (who ? "欢迎新成员加入观星社！" : "观星社招新啦！") + (when || where || bring ? `${when ? "本周三16:30" : "时间待定，"}${where ? "在创作室集合" : "地点待定"}${bring ? "，记得带铅笔。" : "。"}` : "我们有丰富多彩的活动，时间地点另行通知。") + (brief ? (who ? "第一次来也不用担心，我们会带你入门。" : "") : "浩瀚星空等你来探索，每一颗星星都藏着一个动人的故事。名额有限，先到先得，快叫上你的好朋友，一起开启这段难忘的旅程吧！") + (bare ? "" : "想报名请加微信咨询。");
const p1 = s => notice({ who: s.who === 0, when: s.what === 0, where: s.what === 0, bring: s.what === 0, brief: s.how === 0, bare: s.no === 0 });
export const readNotice = t => ({ who: /新成员|新同学|新社员|新朋友|新人|第一次/.test(t), when: /(周|星期)三/.test(t) && /16[:：点]\s?(30|半)|(下午)?(4|四)[:：点]\s?(30|三十|半)/.test(t), where: /创作室/.test(t), bring: /铅笔/.test(t), brief: /字|简短|短一?点|简洁/.test(t), bare: /(不|别|勿)[^，。；\n]{0,8}(链接|联系|电话|微信|编)|没有(链接|联系)/.test(t) });

// ---------- P3 给足资料 ----------
const BRIDGE = "虚构活动“纸桥挑战”：12月6日14:20，北楼创作室。\n限18人，每组3人；社团提供材料，无需付费。", GARDEN = "校园植物角：共有12盆植物，其中薄荷3盆。每周二由值日生浇水。植物角在二楼走廊尽头。";
const P3_CHECKS = t => [["日期为 12月6日", has(t, "12月6日")], ["开始时间为 14:20", has(t, "14:20")], ["地点为北楼创作室", has(t, "北楼创作室")], ["写明 18 人、每组 3 人和材料免费", has(t, "18人", "3人", "无需付费")], ["不添加奖品和链接", !/奖品|http|www\./.test(t)]];
const p3 = s => { const f = !!s.file, m = t => mark(t, f), [d, h, p] = f ? ["12月6日", "14:20", "北楼创作室"] : ["11月15日", "下午3点", "学校体育馆"];
  return (s.form === 0 ? `日期：${m(d)}<br>时间：${m(h)}<br>地点：${m(p)}<br>` : `纸桥挑战将于${m(d)}${m(h)}，在${m(p)}举行。`) + (s.size === 0 ? (f ? `${m("限18人")}，${m("每组3人")}；社团提供材料，${m("无需付费")}。` : `${m("限30人")}，${m("每组5人")}，${m("每人交材料费10元")}。`) : "") + (s.no === 0 ? "欢迎新同学来试试！" : `获胜的小组还有${mark("神秘奖品", 0)}！`); };
const T_CHECKS = t => [["植物总数与资料相符", has(t, "12盆")], ["写出星期几浇水", /(周|星期)二/.test(t)], ["写出植物角的位置", has(t, "二楼走廊")], ["60 字以内", t.length <= 60]];
export const garden = t => { const n = /总数|几盆|多少|数量|盆数|一共/.test(t), w = /浇水|周几|星期几/.test(t), p = /在哪|哪里|哪儿|位置|地点|地方/.test(t), brief = /字|简短|短一?点/.test(t); return { n, w, p, brief, text: `校园植物角${p ? "在二楼走廊尽头" : "欢迎你"}${n ? "，共有12盆植物" : ""}${w ? "，每周二由值日生浇水" : ""}。${brief ? "" : "这里绿意盎然，薄荷的清香扑面而来，是同学们课间最爱停留的角落，快来和小伙伴一起感受大自然的魅力吧，相信你一定会喜欢上这里！"}` }; };

// ---------- L1 网页名片 ----------
export const card = ({ nick = "云团", hobby = "画纸上地图", who, what, style = 1, contact }) => `<div class="web"><div class="tab"><i></i><i></i><i></i><span>${esc(nick)}的网页名片</span></div><div class="page${style ? "" : " raw"}"><div class="vcard"><p class="eye">★ ${who ? "写给" + esc(who) : "写给大家（还没写给谁看）"}</p><h4>${esc(nick)}</h4><p>你好！这是我的一张网页名片${what ? "，放了昵称和爱好" : ""}。</p>${hobby ? `<p class="hob">爱好：${esc(hobby)}</p>` : ""}${contact ? "<p>联系方式：（待填写）</p>" : ""}</div></div></div>`;
const l1 = s => { const who = s.who === 0, what = s.what === 0; return `<p>${who && what ? "已按你的要求做出名片。" : who ? "你没写内容要求，已先放入昵称和爱好。检查是否还有漏项。" : what ? "你没写读者，页面已标为待确认。检查这种写法是否够用。" : "读者和内容要求待确认。检查后补清请求。"}${s.style === 0 ? "" : "没说风格，我用了最普通的样子。"}${s.no === 0 ? "" : "没说不要什么，我多放了一行联系方式。"}</p>` + card({ who: who && "纸上星球小队", what, style: s.style === 0, contact: s.no !== 0 }); };
const L1_CHECKS = (t, s) => [["写明给谁看", s.who === 0], ["写明放哪些内容", s.what === 0], ["风格像一张纸卡", s.style === 0], ["不放联系方式", s.no === 0]];
export const readCard = t => ({ nick: /昵称(?:是|叫|为|[:：])?\s*[“「"]?([^，。；,;.\s”」"]{1,16})/.exec(t)?.[1], hobby: /爱好(?:是|为|[:：])?\s*[“「"]?([^，。；,;.”」"\n]{1,32})/.exec(t)?.[1]?.trim(), who: /给([^，。；,;.\n]{1,30}?)看/.exec(t)?.[1] });

// ---------- V5 需求要说清楚 ----------
export const SHARE = { A: { name: "向下取整", src: "return total // people", run: (t, p) => Math.floor(t / p) }, B: { name: "总是多收 1 元", src: "return total // people + 1", run: (t, p) => Math.floor(t / p) + 1 }, C: { name: "不够就进一", src: "return (total + people - 1) // people", run: (t, p) => Math.floor((t + p - 1) / p) } };
export const CASES = [[100, 3, 34], [90, 3, 30], [10, 4, 3]];
const v5 = s => { const W = [code("py", "print(total // people)", "33", "3 人只收 99 元，还差 1 元"), code("py", "print((total + people - 1) // people)", "34", "3 人收 102 元，多出 2 元"), code("py", "print(total - (total // people) * people)", "1", "只打印了分不完的 1 元")];
  if (s.rule >= 0) return `<p>零头的规矩说清了，只剩一种写法：</p>${W[1]}<p>每人交 34 元${s.rule === 1 ? "，多出来的 2 元记进班费" : "，一共收 102 元，没有少收"}。</p>`;
  return s.unit >= 0 ? `<p>都是整数，可是零头怎么办没说，有两种写法：</p>${W[0]}${W[1]}` : `<p>我写了三种，你看用哪个？</p>${W.join("")}`; };
const V5_CHECKS = (t, s) => [["每人交整数元", s.unit >= 0 || s.rule >= 0], ["零头怎么办，写清楚了", s.rule >= 0], ["只剩一个答案", s.rule >= 0]];
export const pickShare = t => { const more = /(不能|不可以|不许|不要|不得|别|不)[^，。；\n]{0,4}((?<!多)少|亏|缺)|只能多|只多不少|凑够|收够|进一|向上|往上|补上|补齐/.test(t), exact = /刚好|正好|整除|除得尽|分得完|分得尽|不多收|(别|不要|不能)多收/.test(t); return more ? (exact ? "C" : "B") : /整数|小数|整元|整块/.test(t) ? "A" : null; };
const table = k => `<table><thead><tr><th>用例</th><th>应该</th><th>算出来</th></tr></thead><tbody>${CASES.map(([t, p, want]) => { const got = SHARE[k].run(t, p); return `<tr class="${got === want ? "ok" : "bad"}"><td>${t} 元，${p} 人</td><td>${want}</td><td>${got} ${got === want ? "✓" : "✗"}</td></tr>`; }).join("")}</tbody></table>`;

// Mio 说的话写成 [表情, 话]。表情见 art.js 的 FACE
export const LESSONS = {
  U1: {
    prop: "words", tag: "可能性由课程写好，结果当场抽", ask: "AI 是怎么接着往下说的？", lead: "试着给一句话接上一个词。", mio: ["happy", "你说上半句，我接下半句。我是怎么接的？进来看看。"],
    task: { title: "同一句话，两种接法", text: "AI 会根据前文，给每个词算一个可能性。我们用两种办法挑词，看看接出来有什么不同。", cards: [["one", "每次都选最可能的", "谁的可能性最高，就接谁"], ["many", "按可能性抽一个", "可能性高的容易抽中，低的也有机会"]], mio: ["dots", "先猜猜：哪一种接出来，每次都一样？"] },
    first: { label: "先给它半句话：", chip: HALF, reply: () => `<p>${HALF}<b class="add">图书角</b></p>${bars(NEXT, pct)}<p class="dim">这一次，选的是最可能的那个。</p>`, mio: [["lead", "点一下那半句话，再点「送出」。"], ["normal", "三个词都接得上，可能性不一样。「月亮」也有 10%。"]] },
    again: { label: "这次换个挑词的办法：", groups: [["how", "怎么挑", ["每次都选最可能的", "按可能性抽一个"]], ["n", "接几次", ["接 1 次", "连着接 10 次"]]], need: 1, say: s => `${HALF}……（${s.how ? "按可能性抽一个" : "每次都选最可能的"}，${s.n ? "连着接 10 次" : "接 1 次"}）`,
      reply: s => (s.n ? many(s.how) : `<p>${HALF}<b class="add">${s.how ? draw(NEXT) : "图书角"}</b></p>`), mio: [["lead", "两样都选好，再送出。想多试几次也行。"], s => (s.how ? ["ask", "抽出来的不一定一样。再送一次看看？"] : ["normal", "每次都选最可能的，接多少遍都一样。换「按可能性抽」试试。"])] },
    compare: { toggle: "按可能性抽一个", off: { how: 0, n: 1 }, on: { how: 1, n: 1 }, mio: [["normal", "十次全是「图书角」。稳当，可是没变化。"], ["love", "有变化了！偶尔还会冒出「月亮」。"]], quiz: { q: "概率最高的后续内容，一定符合事实吗？", o: ["对", "错"], a: 1, why: "概率描述可能的续写，事实还要核对。" } },
    trial: { task: "换个情境：观星社的吉祥物是什么？你来当 AI，一个词一个词往下接。", ph: "你打算怎么查？",
      start: () => ({ html: "<p>观星社的吉祥物是一只……</p><p class=\"dim\">可能性由课程写好，点词块接下去。</p>", chips: nextChips("start"), mio: ["lead", "挑一个词接上。可能性写在旁边。"] }),
      hear(st, t) {
        if (st.at === "done") return { html: "<p>说得顺，不等于是真的。下回看到一句很顺的话，先找到原来的出处。</p>", mio: ["love", "记住啦。我说得再顺，你也查一查。"] };
        if (st.at === "ask") { if (!/查|对照|核对|问|搜|看|找|公告|来源|出处|原文|资料|老师/.test(t)) return { html: "<p>听起来还没说去哪儿找依据。这一回，依据在哪里？</p>", mio: ["ask", "依据就在刚才那张公告上。你会怎么用它？"] }; st.at = "done"; return { html: "<p>对，找到原来的公告或资料，一条一条对。</p><p class=\"dim\">最可能接上的词，也可能是错的。</p>", done: 1, mio: ["happy", "就这么办！点「下一步」，看看学到了什么。"] }; }
        if (st.at === "judge") { const right = /猫头鹰/.test(st.all), yes = t === "一致"; st.at = "ask"; const extra = right && st.tail ? `不过「${st.tail.slice(1)}」公告没说，这半句还要另外查。` : ""; return { html: `<p><b>${right === yes ? "看准了。" : "再对一遍："}</b>公告写的是猫头鹰「阿夜」，你接出来的是「${esc(st.all)}」${right ? "，对得上。" + extra : "，对不上。"}</p><p>AI 很顺地说出一句话，你打算怎么查？写下来。</p>`, input: 1, done: 1, mio: right ? ["happy", "这回接对了。可只看可能性，更容易接成「小猫」。"] : ["warn", "「小猫」可能性最高，偏偏是错的。"] }; }
        const [, , to] = TREE[st.at ?? "start"].find(x => x[0] === t) ?? TREE.start[0]; st.all = (st.all ?? "") + t; if (st.at && st.at !== "start") st.tail = t;
        if (to) { st.at = to; return { html: `<p>观星社的吉祥物是一只<b class="add">${st.all}</b>……</p>`, chips: nextChips(to), mio: ["normal", "接上了。再接一段，凑成整句。"] }; }
        st.at = "judge"; return { html: `<p>观星社的吉祥物是一只<b class="add">${st.all}</b>。</p><div class="paper"><b>观星社公告</b><p>我们的吉祥物是猫头鹰“阿夜”。</p></div><p>和公告对得上吗？</p>`, chips: [{ t: "一致" }, { t: "不一致" }], mio: ["ask", "句子写完了，读着挺顺。和公告对一对？"] };
      } },
    finish: { text: "你看到了 AI 怎么挑下一个词，也知道了顺口的话还要核对。", points: ["AI 根据前文和可能性接着写。", "最可能接上的词，也可能是错的。"] },
  },

  U5: {
    prop: { paper: ["雨后的校园", "5月12日", "只收手绘图"] }, ask: "AI 说的这一句，依据在哪儿？", lead: "给 AI 加一份资料，再逐句核对。", mio: ["doubt", "你问我一本我没看过的刊物。我答得上来吗？"],
    task: { title: "同一个问题，问两遍", text: "《折页信》是一本虚构的刊物。先空着手问，再把征稿资料交给 AI 问，比一比两次回答。", cards: [["short", "空着手问", "AI 手里没有这本刊物的资料"], ["file", "带着资料问", "把征稿的那段话一起给它"]], mio: ["dots", "没看过资料，我该说不知道，还是编一个？"] },
    first: { label: "先空着手问：", chip: "《折页信》第四期的主题、截稿日和投稿类型分别是什么？", reply: () => u5({}), mio: [["lead", "点一下那个问题，再点「送出」。"], ["normal", "这回它老实说不知道。没有依据，就不该编。"]] },
    again: { label: "把资料附上，再说清怎么答：", base: "《折页信》第四期的主题、截稿日和投稿类型分别是什么？", file: ["征稿资料", ZINE], groups: [["more", "再多问一样", ["还想知道稿子寄到哪里"]], ["lack", "资料里没有的", ["就说资料里没写", "猜一个最可能的"]], ["src", "依据", ["每一条都写明出自哪一句"]]], need: 0, reply: u5,
      mio: [["lead", "先点「征稿资料」附上，再挑一两样，送出。"], s => (!s.file ? ["ask", "资料还没附上，它只能说不知道。"] : s.more !== 0 ? ["happy", "三条都在资料里。再问一样资料没写的，看它怎么答？"] : s.lack !== 0 ? ["warn", "橙色那句，资料里没有。是它自己补上去的。"] : ["love", "没有就说没有。这样的回答，每一句都查得到。"])] },
    compare: { toggle: "附上资料", off: { more: 0, lack: 0 }, on: { more: 0, lack: 0, file: 1 }, legend: 1, mio: [["normal", "没有资料，它说不知道。不骗人，可你也没得到答案。"], ["happy", "有了资料，每一句都能指着原文对。"]], quiz: { q: "给出资料后，仍需要查回答里的关键事实吗？", o: ["对", "错"], a: 0, why: "给了资料，它也可能抄错，或者多写一句。要紧的几处，还得对一遍。" } },
    trial: { task: "换个情境：查纸舟漂流日。AI 看着通知答了四句，有一句没有依据。把它找出来。", ph: "你会查哪几处？",
      start: () => ({ html: `<div class="paper"><b>活动通知</b><p>${TRIP}</p></div><p>AI 答：${SAID.map(x => x[0]).join("")}</p>`, chips: SAID.map(x => ({ t: x[0] })), mio: ["lead", "一句一句到通知里找。哪一句找不到？"] }),
      hear(st, t) {
        if (st.at === "done") return { html: "<p>时间、地点、数字、名字，最容易错，也最该查。</p>", mio: ["love", "记住啦。我说得再肯定，你也指着原文对一遍。"] };
        if (st.at === "ask") { if (!/时间|几点|日期|地点|哪里|数|几|人|名|奖|钱|价|依据|出处|原文|资料|每|关键|要紧/.test(t)) return { html: "<p>听起来还没说查哪几处。比如时间、地点、数字？</p>", mio: ["ask", "想想刚才那四句：说的是什么，最容易出错？"] }; st.at = "done"; return { html: "<p>对，就查这几处，一处一处指着原文对。</p>", done: 1, mio: ["happy", "就这么办！点「下一步」，看看学到了什么。"] }; }
        if (st.at === "fix") { if (!/没有/.test(t)) return { html: "<p>猜得再像，也还是没有依据。换一个说法？</p>", chips: [{ t: "说明资料里没有" }], mio: ["warn", "「最可能」不等于「通知上写了」。"] }; st.at = "ask"; return { html: "<p>改好了：“冠军奖品：通知里没写。”</p><p>下次让 AI 根据资料回答，你会查哪几处？写下来。</p>", input: 1, done: 1, mio: ["love", "没有就说没有，比编一个有用多了。"] }; }
        const src = SAID.find(x => x[0] === t)?.[1]; if (src) { (st.ok ??= []).push(t); return { html: `<p>这句有依据，通知里写着“${src}”。再找找。</p>`, chips: SAID.filter(x => !st.ok.includes(x[0])).map(x => ({ t: x[0] })), mio: ["normal", "这句对得上。换一句查。"] }; }
        st.at = "fix"; return { html: "<p><b>找到了。</b>通知从头到尾没提奖品，这一句是多出来的。</p><p>好的回答应该怎么说？</p>", chips: [{ t: "猜一个最可能的" }, { t: "说明资料里没有" }], mio: ["warn", "三句真的里夹一句编的，最不容易看出来。"] };
      } },
    finish: { text: "你给了 AI 一份资料，还一句一句找到了依据。", points: ["有了资料，可以逐句查回答。", "资料里找不到的内容，可以直接说不知道。"] },
  },

  P1: {
    prop: "board", ask: "只说「写个通知」，AI 知道你要什么吗？", lead: "写一条能一项项检查的请求。", mio: ["ask", "要写通知？给谁看的呀？我等你告诉我。"],
    task: { title: "同一则通知，说两遍", text: "观星社要请新成员来参加活动。我们发两次请求，比一比 AI 写回来的通知。", cards: [["short", "简短内容", "只说要写一则通知"], ["clear", "明确内容", "做什么、给谁看、包含内容、风格、不要什么，五件事都说清"]], mio: ["dots", "你猜，哪一则通知贴出去，人能找到地方？"] },
    first: { label: "先只说一句：", chip: "写观星社新成员通知", reply: () => `<p>${br(p1({}))}</p>`, mio: [["lead", "点一下那句话，再点「送出」。"], ["ask", "读着挺热闹。可是几点、在哪儿、带什么，你找得到吗？"]] },
    again: { label: "把另外四件事也说清：", base: "写观星社新成员通知", groups: [["who", "给谁看", ["第一次参加的同学", "感兴趣的人"]], ["what", "包含内容", ["周三16:30，创作室，带铅笔", "丰富的活动内容"]], ["how", "风格", ["用简短友好的语气，80字以内", "写得吸引人一点"]], ["no", "不要什么", ["不编造报名链接或联系方式", "不要写得太无聊"]]], need: 1, flip: 1, say: s => ["做什么：写观星社新成员通知", ...LESSONS.P1.again.groups.filter(g => s[g[0]] >= 0).map(g => `${g[1]}：${g[2][s[g[0]]]}`)].join("\n"),
      reply: s => `<p>${br(p1(s))}</p>`, mio: [["lead", "每件事挑一种说法，再送出。挑错了可以换。"], s => (s.what !== 0 ? ["dots", "「丰富的活动内容」我不知道是什么，只好说「另行通知」。"] : s.who !== 0 ? ["dots", "「感兴趣的人」是谁呢？我没法专门写给新成员。"] : s.how !== 0 ? ["warn", "「吸引人一点」，我就越写越长，超过 80 字了。"] : s.no !== 0 ? ["warn", "你没说不许加联系方式，我就多写了一句。"] : ["love", "四条都对上了！这五件事，每一件都能检查。"])] },
    compare: { toggle: "五件事都说清", off: {}, on: { who: 0, what: 0, how: 0, no: 0 }, mio: [["ask", "这是只说一句的。时间地点呢？"], ["happy", "这是说清五件事的。拿着就能去。"]] },
    trial: { task: "轮到你了。在社团群邀请观星社新成员：周三16:30在创作室集合，带铅笔。语气简短友好，80字以内，不加链接或联系方式。", ph: "用你自己的话，写给 AI……", input: 1, checks: P1_CHECKS,
      start: () => ({ mio: ["lead", "这次没有词块了，你自己写。漏了什么，我会问你。"] }),
      hear(st, t) { st.all = (st.all ?? "") + "\n" + t; const r = readNotice(st.all), lack = [[r.when, "什么时候集合"], [r.where, "在哪里集合"], [r.bring, "要带什么"], [r.who, "这则通知给谁看"], [r.brief, "要写多长"], [r.bare, "有没有什么不能写的"]].filter(x => !x[0]).map(x => x[1]);
        if (lack.length > 4) return { html: `<p>可以。先告诉我几件事：${lack.slice(0, 3).join("？")}？</p>`, mio: ["ask", "它在追问你缺的内容。看看上面的任务，补一句。"] };
        return { html: `<p>${br(notice(r))}</p>${lack.length ? `<p class="ask">还想问你：${lack[0]}？</p>` : ""}`, text: notice(r), done: !lack.length, mio: lack.length ? ["ask", "还差一点。补上它问的那句，再送出。"] : ["love", "一句都没漏！这条请求，谁来写都写得对。"] }; },
      live: st => ({ system: "你帮社团写通知。只按用户说的写，直接写出通知正文，不要解释。用户没说的时间、地点、联系方式都不要编。", user: st.all.trim(), max: 200 }) },
    finish: { text: "你练习了把五件事说清楚，让 AI 写出能检查的通知。", points: ["五件事：做什么、给谁看、包含内容、风格、不要什么。", "写成能检查的样子，例如「80字以内」，别只写「吸引人一点」。"] },
  },

  P3: {
    prop: { paper: ["12月6日", "14:20", "北楼创作室"] }, ask: "没给资料，AI 会怎么回答？", lead: "把资料给 AI，再核对它有没有说错。", mio: ["doubt", "你问我一件我不知道的事，我会怎么办呢？"],
    task: { title: "同一场活动，介绍两遍", text: "请 AI 向新同学介绍「纸桥挑战」。第一遍只说一句，第二遍把活动资料也交给它。", cards: [["short", "只说一句", "AI 手里什么资料都没有"], ["file", "附上资料", "把写着日期、地点的资料一起给它"]], mio: ["dots", "日期只写在资料里。没看过资料，能说对吗？"] },
    first: { label: "不给资料，先说一句：", chip: "向新同学介绍纸桥挑战", reply: () => `<p>${p3({})}</p>`, mio: [["lead", "点一下那句话，再点「送出」。"], ["warn", "日期地点说得有模有样。可我们没告诉过它呀。"]] },
    again: { label: "把资料附上，再说清要求：", base: "向新同学介绍纸桥挑战", file: ["活动资料", BRIDGE], groups: [["form", "怎么排", ["前三行依次写日期、时间、地点"]], ["size", "还要写", ["再写人数、分组和材料费用"]], ["no", "不要什么", ["不加奖品或链接"]]], need: 0, reply: s => `<p>${p3(s)}</p>`,
      mio: [["lead", "先点「活动资料」附上，再挑要求，送出。"], s => (!s.file ? ["warn", "资料还没附上。标橙色的，都是它编的。"] : s.no !== 0 ? ["ask", "日期对了。「神秘奖品」是哪来的？资料里没有。"] : s.size !== 0 ? ["dots", "没编了。人数和费用你还没叫它写。"] : ["love", "五条全对，每一处都能在资料里找到。"])] },
    compare: { toggle: "附上资料", off: { form: 0, size: 0, no: 0 }, on: { form: 0, size: 0, no: 0, file: 1 }, legend: 1, mio: [["warn", "一样的要求，没有资料。橙色的地方全是编的。"], ["happy", "绿色的地方，资料里都找得到。"]] },
    trial: { task: "换个情境，独立写一份：把资料交给 AI，让它写一段植物角介绍。要写出植物总数、星期几浇水、植物角在哪里。60字以内，不加资料里没有的内容。", ph: "写下你的请求……", input: 1, file: ["植物角资料", GARDEN], checks: T_CHECKS,
      start: () => ({ mio: ["lead", "记得附上资料。写好请求，点「送出」。"] }),
      hear(st, t, file) { st.all = (st.all ?? "") + "\n" + t; if (!file) return { html: "<p>我没有植物角的资料。一共几盆、星期几浇水、在哪里，我都不知道。能把资料给我吗？</p>", mio: ["ask", "这次它问你了。有时候它不问，直接编。附上资料再送一次。"], keep: 1 };
        const g = garden(st.all), lack = [[g.n, "植物总数"], [g.w, "星期几浇水"], [g.p, "植物角在哪里"], [g.brief, "字数上限"]].filter(x => !x[0]).map(x => x[1]);
        return { html: `<p>${br(g.text)}</p>${lack.length ? `<p class="ask">要不要写明${lack[0]}？</p>` : ""}`, text: g.text, done: !lack.length, mio: lack.length ? ["ask", "资料有了，要求还差一句。补上再送。"] : ["love", "四条都对上了。你给的资料，它一条没说错。"] }; },
      live: (st, file) => ({ system: "你按用户的请求写一段介绍，直接写正文，不要解释。只能用给你的资料，资料里没有的不要编。" + (file ? "\n资料：" + GARDEN : "\n现在没有资料。没有资料就问用户要，不要自己编。"), user: st.all.trim(), max: 160 }) },
    finish: { text: "你练习了把资料交给 AI，再拿着资料一条条核对。", points: ["没给资料，AI 也可能说得像真的一样。", "给了资料，还要对一遍：有没有写错，有没有多写。"] },
  },

  L1: {
    prop: "web", ask: "说几句话，AI 就能做出一张网页名片吗？", lead: "把五件事交代清楚，做一张网页名片。", mio: ["happy", "你来说，我来做。说得越清楚，我做得越像你想的。"],
    task: { title: "同一张名片，做两遍", text: "给虚构的小伙伴「云团」做一张网页名片。第一遍少说几件，第二遍把五件事说全。", cards: [["short", "少说几件", "只说昵称和爱好"], ["clear", "五件事说全", "给谁看、放什么、什么风格、不要什么，都写上"]], mio: ["dots", "没说到的地方，你猜我会怎么办？"] },
    first: { label: "先少说几件：", chip: "我要做一张网页名片，昵称是云团，爱好是画纸上地图", reply: () => l1({}), mio: [["lead", "点一下那句话，再点「送出」。"], ["doubt", "做是做出来了。给谁看的？我只好先空着。"]] },
    again: { label: "再补上四件事：", base: "我要做一张网页名片，昵称是云团，爱好是画纸上地图", groups: [["who", "给谁看", ["给纸上星球小队看"]], ["what", "包含内容", ["包含昵称和爱好"]], ["style", "风格", ["清爽、像一张纸卡"]], ["no", "不要什么", ["不要联系方式，也不要外部图片"]]], need: 0, reply: l1,
      mio: [["lead", "点一块，就多说一件。可以一件一件加，看名片怎么变。"], s => { const n = ["who", "what", "style", "no"].filter(k => s[k] === 0).length; return n === 4 ? ["love", "五件事齐了，这才像你要的名片。"] : n ? ["happy", `又清楚了一点。还有 ${4 - n} 件没说。`] : ["dots", "一件都没加，名片和刚才一样。"]; }] },
    compare: { toggle: "五件事说全", off: {}, on: { who: 0, what: 0, style: 0, no: 0 }, mio: [["doubt", "没说的地方，我只能空着，或者自己猜。"], ["happy", "说全了，每一处都有根据。"]] },
    trial: { task: "给你编的一个角色做网页名片。告诉 AI 昵称、爱好和给谁看。用虚构昵称，不写真实姓名、学校或电话。", ph: "例如：昵称是……，爱好是……，给……看", input: 1, tag: "按写好的模板做成",
      start: () => ({ mio: ["lead", "编一个角色，告诉它要写什么。少说了，它会问你。"] }),
      hear(st, t) {
        if (/\d{7,}/.test(t)) return { html: "<p>这一串像电话号码，我不往网页上放。换成编出来的内容吧。</p>", mio: ["warn", "网页谁都能看。真名、学校、电话，都别写上去。"] };
        if (st.trap) { if (/爱好/.test(t)) { st.trap = 0; st.fixed = 1; return { html: "<p>已把爱好加回名片下方。</p>" + card(st), checks: [["页面显示你填写的昵称", true], ["名片下方显示你填写的爱好", true]], done: 1, mio: ["love", "被你找到了！漏掉爱好，是这一课故意安排的，练的就是检查。"] }; } return { html: "<p>哪里不对？告诉我漏了哪一项，要加到哪里。</p>", mio: ["ask", "对着你说过的话，一项一项查。名片下方少了什么？"] }; }
        const got = readCard(t); if (st.wait && !got[st.wait]) got[st.wait] = t.replace(/[。！!]$/, "").slice(0, { nick: 16, hobby: 32, who: 30 }[st.wait]); for (const k in got) if (got[k]) st[k] = got[k]; st.wait = ["nick", "hobby", "who"].find(k => !st[k]);
        if (st.wait) return { html: `<p>${{ nick: "名片上的昵称写什么？编一个就行。", hobby: "爱好写什么？", who: "这张名片给谁看？" }[st.wait]}</p>`, mio: ["ask", "它在问你缺的那一件。直接回答就行。"] };
        if (st.fixed) return { html: "<p>按你说的改好了。</p>" + card(st), done: 1, mio: ["happy", "改好了。再查一遍，都在吗？"] };
        Object.assign(st, { what: 1, trap: 1 }); return { html: "<p>已按你的要求做出名片。</p>" + card({ ...st, hobby: "" }), mio: ["ask", "先别急着夸。对着你说过的话查一查，漏了什么？告诉它。"] }; } },
    finish: { text: "你说清了五件事，还对照请求，找出了 AI 漏掉的内容。", points: ["AI 会根据你给的信息来做，没说的它就空着或者猜。", "做完以后，一项项对照请求检查。"] },
  },

  V5: {
    prop: "coins", ask: "100 元，3 个人分，每人交多少？", lead: "三份代码给了三个答案，把漏掉的要求补上。", mio: ["doubt", "100 除以 3……除不尽呀。剩下的 1 元归谁？"],
    task: { title: "同一个需求，差一句话", text: "小禾对 AI 说：“活动一共花了 100 元，3 个人分，算每人交多少。”需求少说了一件事：分不完的零头怎么办。", cards: [["short", "少说一句", "零头怎么办，没有说"], ["clear", "补上那句", "说清交整数元，零头怎么收"]], mio: ["dots", "少了那一句，AI 会自己猜。猜出来几种呢？"] },
    first: { label: "照小禾的原话说：", chip: "活动一共花了 100 元，3 个人分，算每人交多少", reply: () => v5({}), mio: [["lead", "点一下小禾的话，再点「送出」。"], ["warn", "一句话，三个答案。代码都能跑，可该听谁的？"]] },
    again: { label: "把少说的那句补上：", base: "活动一共花了 100 元，3 个人分，算每人交多少", groups: [["unit", "每人交的钱", ["每人交整数元", "不要出现小数"]], ["rule", "零头怎么办", ["总数只能多，不能少", "多出来的钱记进班费"]]], need: 0, reply: v5, mio: [["lead", "挑词块补一句，再送出。"], s => (s.rule >= 0 ? ["love", "只剩一个答案了！零头怎么办，得你来定。"] : ["ask", "是整数了。可是少 1 元还是多 2 元，它还在猜。"])] },
    compare: { toggle: "补上零头怎么办", off: {}, on: { unit: 0, rule: 0 }, mio: [["warn", "没补的时候，33、34、1，全凭它猜。"], ["happy", "补上以后，只剩 34。"]], quiz: { q: "三种写法结果不同，原因是什么？", o: ["需求没说零头的 1 元怎么办", "AI 不会算除法", "100 元写错了"], a: 0, why: "还差 1 元。需求没说该怎么处理这 1 元。" } },
    trial: { task: "换你来提需求：写一条收钱的规矩，让下面三个用例都算对。", ph: "每人交多少钱，规矩是……", input: 1, tag: "写好的三份代码，结果是当场算的", extra: `<table><thead><tr><th>用例</th><th>每人应该交</th></tr></thead><tbody>${CASES.map(c => `<tr><td>${c[0]} 元，${c[1]} 人</td><td>${c[2]} 元</td></tr>`).join("")}</tbody></table>`,
      start: () => ({ mio: ["lead", "看着表想一想：除不尽怎么办？刚好分完呢？"] }),
      hear(st, t) { st.all = (st.all ?? "") + "\n" + t; const k = pickShare(st.all); if (!k) return { html: "<p>可以算。不过 100 元 3 个人分不完，剩下的 1 元怎么办？</p>", mio: ["ask", "它问到点子上了。零头怎么收，你来定。"] };
        return { html: `<p>按你说的，我写成「${SHARE[k].name}」：</p><div class="code"><pre>def share(total, people):\n    ${SHARE[k].src}</pre></div>${table(k)}${{ A: "<p class=\"ask\">第一个用例少收了 1 元。钱能不能少收？</p>", B: "<p class=\"ask\">90 元 3 个人刚好分完，我也多收了 1 元。这样行吗？</p>", C: "" }[k]}`, done: k === "C", mio: { A: ["warn", "整数是整数了，可是钱没收够。补一句。"], B: ["ask", "收够了，又多收了。刚好分完的时候该怎么办？"], C: ["love", "三个用例全对！代码没变聪明，是你把话说清了。"] }[k] }; } },
    finish: { text: "你把需求里漏掉的那句补上了，三个答案变成一个。", points: ["程序怎么处理零头，要由需求说清楚。", "每人交整数又不能少收，就要把零头凑够。"] },
  },
};
LESSONS.U5.checks = U5_CHECKS; LESSONS.P1.checks = P1_CHECKS; LESSONS.P3.checks = P3_CHECKS; LESSONS.L1.checks = L1_CHECKS; LESSONS.V5.checks = V5_CHECKS; for (const [id, path] of Object.entries({ U1: ["小猫", "，它住在活动室", "不一致", "去找观星社原来的公告对一对"], U5: ["上午9点集合。", "冠军奖品是一本航海笔记。", "说明资料里没有", "时间、地点和数字"], P1: ["帮我写一则通知，周三16:30在创作室集合", "给新成员看，带铅笔，简短友好，80字以内，不要加链接和联系方式"], P3: ["写一段植物角介绍，写出植物总数、星期几浇水、在哪里", { t: "60字以内", file: 1 }], L1: ["做一张名片，昵称是小鹿", "收集落叶", "森林里的朋友", "漏了爱好，加回名片下方"], V5: ["每人交整数元", "钱不能少收", "刚好够就不多收"] })) LESSONS[id].trial.path = path; // path：自己试试怎么走得完，给核对和走查用
LESSONS.V5.pre = { py: "total = 100\npeople = 3\n" }; // pre：核对代码时垫在前面的几行
Object.assign(LESSONS, talk, judge, learn, image, agent, nlp, data, prompt, build, make, python, web, sql, javac, test);
for (const r of ROUTES) for (const l of r.groups.flatMap(g => g.lessons)) if (LESSONS[l.id]) LESSONS[l.id].route = r.id;

// 发出去的整句话：原来那句 + 选中的词块
export const words = (L, s) => (L.again.say ? L.again.say(s) : [L.again.base ?? L.first.chip, ...L.again.groups.filter(g => s[g[0]] >= 0).map(g => g[2][s[g[0]]])].map(t => t.replace(/^`/, "")).join("。").concat("。").replace(/([。？！….!?])。/g, "$1")) + (s.file ? `（附：${L.again.file[0]}）` : "");
