# howieip-studio

自媒体多平台发布中控与数据监控工作台，支持 B站、抖音、小红书、视频号、YouTube、X、Instagram、公众号与 Discord。

- **多平台分发**：读取本地或 NAS 上的发布工程（成片、封面、各平台文案、定时），分批填写各平台创作者后台；国内主流平台填写完后由人工点击最终发布，降低风控风险。
- **数据采集与复盘**：定时采集各期作品播放、互动与各平台粉丝数据，长期留存 SQLite；支持单期第 1/3/7 天同龄对比复盘与每周周报。
- **网页大屏与通知**：内置本地 Web 控制台（支持 Cloudflare 隧道远程访问与 iOS Scriptable 桌面小组件），支持飞书群机器人卡片通知与多维表格看板同步。
- **转化追踪（可选）**：接入自有站点后，可统计各期作品与平台带来的注册、订单与收入漏斗。

> 运行在本地或常开 Mac 上，复用你自己已登录的 Chrome / egolite 浏览器会话，**不保存任何平台账号密码**。

---

## 工作流组成

| 模块 | 职责 | 位置 |
|---|---|---|
| 发布 Skill | 辅助 AI 助手整理发布素材、生成 `publish.json` 并校验 | [`skills/howieip-studio-publish`](skills/howieip-studio-publish/SKILL.md) |
| 发布助手插件 | 浏览器平台适配器（上传视频/封面、填文案、设定时） | [howieip-studio-publisher](https://github.com/HowieZhao95/howieip-studio-publisher) |
| 中控台（本仓库） | 分发计划、调度防重、取链接、采数据、Web 大屏、飞书通知 | 本仓库 `src/` |

链路：`成片 → Skill 生成 publish.json → hub plan → hub run 分批填写 → 人工确认发布 → hub sync 回填链接 → 定时采集数据 → Web 大屏 / 飞书卡片`

---

## 环境要求

- **Node.js** `>= 22.5`（使用内置 `node:sqlite`）
- **浏览器**：Google Chrome 或 egolite（开启远程调试端口，默认 `9333`）
- **系统**：macOS（完整支持 `launchd` 开机自启）；Windows 10/11 可手动或通过任务计划程序运行

---

## 安装与运行

### 方式一：一键安装

**macOS：**

```bash
bash -c "$(curl -fsSL https://raw.githubusercontent.com/HowieZhao95/howieip-studio/main/scripts/install.sh)"
```

**Windows (PowerShell)：**

```powershell
powershell -ExecutionPolicy Bypass -Command "irm https://raw.githubusercontent.com/HowieZhao95/howieip-studio/main/scripts/install-windows.ps1 | iex"
```

### 方式二：手动安装与本地试跑

```bash
git clone https://github.com/HowieZhao95/howieip-studio.git
cd howieip-studio

# 1. 使用内置演示数据启动 Web 大屏（不修改任何个人配置）
node src/demo.mjs
# 访问：http://localhost:8788/?key=demo

# 2. 运行交互式安装向导，生成 config.json 并配置开机自启
node src/init.mjs

# 3. 检查各平台登录态与上传页（只检查，不上传不填写）
node src/hub.mjs doctor
```

也可以直接复制配置模板手动修改：

```bash
cp config.example.json config.json
# 编辑 config.json 后安装后台常驻服务（macOS）
bash scripts/install-launchd.sh
```

---

## 常用命令

```bash
node src/hub.mjs plan [工程目录]                     # 登记发布工程进分发计划（不传目录则扫描 rootPath）
node src/hub.mjs run <工程目录> [--only x,zsz] [--force] [--now]  # 执行分发填写
node src/hub.mjs status [id] [--logs]                 # 查看任务状态与日志
node src/hub.mjs sync <id> [--only a,b]               # 回填各平台已发布链接并写入 发布记录.json
node src/hub.mjs mark <id> <平台> <状态> [备注] [--url 链接]     # 手动更新平台状态
node src/hub.mjs adopt <工程目录>                     # 登记已手动发布的往期作品
node src/hub.mjs metrics [id]                         # 采集播放/互动数据并发送日报
node src/hub.mjs followers                            # 采集各平台粉丝数
node src/hub.mjs review <id> [天数] [--notify]        # 生成单期复盘
node src/hub.mjs weekly [--notify]                    # 生成周报
node src/hub.mjs board                                # 同步飞书多维表格（可选）
node src/hub.mjs daemon                               # 启动常驻守护进程
```

---

## 配置说明（`config.json`）

参考 [`config.example.json`](config.example.json)：

| 配置项 | 说明 |
|---|---|
| `plugin` / `pluginDir` | 默认 `local`，指向本地 `howieip-studio-publisher` 目录 |
| `rootPath` / `nasUrl` | 发布工程根目录（支持本地目录或 SMB NAS 自动重连） |
| `batches` | 分批上传配置，避免同时多平台上传抢占带宽 |
| `auto` / `manual` | 自动提交平台与人工确认发布平台列表 |
| `keepAlive` | 定时保活刷新的平台列表 |
| `web.port` / `web.key` | Web 控制台端口与访问口令（无口令请求返回 `401`） |
| `web.login` | 可选 `"feishu"`，启用飞书验证码远程登录 |
| `web.widgetToken` | 可选，iOS Scriptable 桌面小组件只读口令 |
| `tunnel` | 可选，Cloudflare Tunnel 固定域名配置 |
| `site` | 可选，自有站点数据与转化接口配置，字段规范见 [`src/site.mjs`](src/site.mjs) |
| `board` | 可选，飞书多维表格同步配置 |

---

## 可选功能

- **远程访问**：运行 `bash scripts/install-launchd.sh --tunnel` 启动 `cloudflared` 隧道；支持固定域名 + Cloudflare Access 或飞书验证码登录。
- **iPhone 桌面小组件**：在 `config.json` 配置 `web.widgetToken` 后，访问 `/widget` 页面按指引导入 [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) 脚本即可在桌面或锁屏查看粉丝与播放汇总。

---

## 数据与隐私

- `.env`、`config.json`、`data/`（SQLite 数据库与日志）、`chrome-profile/`（浏览器登录态）、`demo/` 均已在 `.gitignore` 中排除，不会提交到仓库。
- 所有数据采集仅针对本人已登录的创作者后台，不上报任何数据至第三方。

---

## License

MIT
