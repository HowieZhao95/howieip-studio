// 项目文档与反馈入口。可在 config.json 里加 "learnLinks": false 关闭提示。
const BASE = 'https://github.com/HowieZhao95/howieip-studio';
export const learnUrl = () => BASE;
export const GROUP_URL = `${BASE}/issues`;
export const learnOn = (cfg) => !cfg || cfg.learnLinks !== false;
