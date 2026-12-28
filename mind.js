// 试玩版没有小模型，自己试试那一页用写好的回答
export const mind = { at: "off", pct: 0, tell() {} }, wake = async () => false, ask = async () => { throw new Error("off"); };
