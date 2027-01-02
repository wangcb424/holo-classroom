// 写课用的零件：每个都返回一段网页代码。写法见 说明.md「加一课」
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const br = s => esc(s).replace(/\n/g, "<br>"), has = (t, ...w) => w.every(x => t.includes(x));
export const plain = html => html.replace(/<br>/g, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
export const p = t => `<p>${br(t)}</p>`, dim = t => `<p class="dim">${br(t)}</p>`, mark = (t, ok) => `<mark class="${ok ? "ok" : "bad"}">${esc(t)}</mark>`; // mark：绿的有依据，橙的没有
export const paper = (title, text) => `<div class="paper"><b>${esc(title)}</b><p>${br(text)}</p></div>`;
export const pct = v => Math.round(v * 100) + "%", bars = (list, unit = pct) => `<div class="bars">${list.map(([t, v, x]) => `<div><span>${esc(t)}</span><i style="--p:${v}"></i><b>${esc(x ?? unit(v))}</b></div>`).join("")}</div>`; // [名字, 0 到 1, 右边的字]
// 表格。一行写成数组，或者 { r: 数组, c: "ok" 或 "bad" }。格子里要放网页代码就写 { h: "<b>…</b>" }
const s = t => (String(t).length < 4 ? ' class="s"' : ""); // 三个字以内的格子不拆行
export const table = (head, rows) => `<div class="wide"><table><thead><tr>${head.map(t => `<th${s(t)}>${esc(t)}</th>`).join("")}</tr></thead><tbody>${rows.map(x => `<tr class="${x.c ?? ""}">${(x.r ?? x).map(c => `<td${c?.h ? "" : s(c)}>${c?.h ?? esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
// 一段代码和它打印的东西。l 是语言（py js java c html），check.mjs 会真的跑一遍对结果。out 不给就只放代码
export const code = (l, src, out, note = "") => `<div class="code" data-l="${l}"><pre>${esc(src)}</pre>${out === undefined ? "" : `<div><b>${esc(out)}</b><span>${esc(note)}</span></div>`}</div>`;
export const sql = (src, cols, rows) => `<div class="code" data-l="sql" data-o="${esc(JSON.stringify(rows))}"><pre>${esc(src)}</pre></div>${rows.length ? table(cols, rows) : dim("一行也没有。")}`; // 表里的数据写在那一课的 db 里
// 一个真的能点的小网页。h 是一开始的高，画出来以后自己报上真正的高（body 别写高度）。里面的脚本关在框里，碰不到外面
export const page = (body, h = 260, title = "做好的网页") => `<iframe class="web" sandbox="allow-scripts" title="${esc(title)}" style="height:${h}px" srcdoc="${esc(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;padding:16px;font:16px/1.6 system-ui,"Microsoft YaHei",sans-serif;color:#243247;overflow-wrap:anywhere}h1{font-size:22px;margin:0 0 8px}p{margin:6px 0}button,input,select{font:inherit}button{padding:8px 16px;border:0;border-radius:8px;background:#5149d3;color:#fff;cursor:pointer}</style>${body}<script>new ResizeObserver(()=>parent.postMessage({h:document.body.offsetHeight},"*")).observe(document.body)</script></html>`)}"></iframe>`;
export const cells = (rows, paint, text) => `<div class="cells" style="--n:${rows[0].length}">${rows.flat().map(v => `<i style="background:${paint(v)}">${text ? esc(text(v)) : ""}</i>`).join("")}</div>`; // 小方格图：paint 给颜色，text 给格子里的字
export const log = list => `<ol class="log">${list.map(([k, t, c]) => `<li class="${c ?? ""}"><b>${esc(k)}</b><span>${br(t)}</span></li>`).join("")}</ol>`; // 一步一步做了什么：[谁或做什么, 内容, "ok" 或 "bad"]

// ---------- 自己试试 ----------
// 一问一答。qs 每项：{ say: 题面（网页代码）, mio: 问的时候 Mio 说的 } 加上
//   选一个：opts: [...], a: 第几个对（几个都行就写数组）, why: 选对以后说的, no: 选错以后说的（一句，或者每个选项一句）
//   写一句：key: /写到这些就算对/, eg: 一句能过的话, why, no
// bad 是答错时 Mio 说的；end 是全答完 Mio 说的
export const asks = (task, qs, end, more = {}) => {
  const turn = q => ({ chips: q.opts?.map(t => ({ t })), input: q.opts ? 0 : 1, mio: q.mio });
  return { task, ph: "写下你的想法……", ...more, path: qs.map(q => (q.opts ? q.opts[[q.a].flat()[0]] : q.eg)), qs,
    start: () => ({ html: qs[0].say, ...turn(qs[0]) }),
    hear(st, t) {
      const i = st.i ?? 0, q = qs[i]; if (!q) return { html: "<p>都答完了。点「下一步」，看看学到了什么。</p>", done: 1, input: 0, mio: end };
      const at = q.opts?.indexOf(t); if (!(q.opts ? [q.a].flat().includes(at) : q.key.test(t))) return { html: p(Array.isArray(q.no) ? q.no[at] : q.no), ...turn(q), mio: q.bad ?? ["ask", "再看一眼上面写的，换一个试试。"] };
      const n = qs[st.i = i + 1]; return n ? { html: p(q.why) + n.say, ...turn(n) } : { html: p(q.why), done: 1, input: 0, mio: end }; } };
};
// 自己写请求。needs 每项：[/说到了没有/, 没说时追问的话]；make(说到了哪几条, 全部的话) 拼出回答，返回纯文字，或者 { html, text }；checks(回答, 说到了哪几条) 一条条查；eg 是一句全说到的话
export const write = (task, { needs, make, checks, eg, end, ph = "用你自己的话，写给 AI……", least = 1, ...more }) => ({ task, ph, input: 1, checks, needs, path: [eg], ...more,
  start: () => ({ mio: ["lead", "这次没有词块了，你自己写。漏了什么，我会问你。"] }),
  hear(st, t) {
    st.all = (st.all ?? "") + "\n" + t; const got = needs.map(([re]) => re.test(st.all)), lack = needs.filter((_, i) => !got[i]).map(n => n[1]);
    if (got.filter(Boolean).length < least) return { html: p(`可以。先告诉我：${lack.slice(0, 3).join("？")}？`), mio: ["ask", "它在问你缺的内容。看看上面的任务，补一句。"] };
    const o = make(got, st.all), { html, text } = typeof o === "string" ? { html: p(o), text: o } : o;
    return { html: html + (lack.length ? `<p class="ask">还想问你：${esc(lack[0])}？</p>` : ""), checks: checks?.(text, got), done: !lack.length, mio: lack.length ? ["ask", "还差一点。补上它问的那句，再送出。"] : end }; } });
