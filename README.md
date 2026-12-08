<div align="center">

# 中文简历 PDF 生成器

**pointPdf-builder** · 5 套 A4 模板 · 对话框 `/pp` 一键生成 · 网页表单填写 · 浏览器打印存 PDF

`零依赖 · 无框架 · 无后端`  `电脑 / 手机可用`  `MIT License`

在 DSH 对话框输入 `/pp` 并跟上岗位信息，或说「打开网页我自己填」进入本地表单；左侧填写经历，右侧 A4 纸面实时预览，填完用浏览器「打印 / 另存为 PDF」即可导出排版整齐的简历。内置 5 套模板，电脑与手机浏览器均可使用，数据不上传、只存本机。

```sh
dsh plugin --profile <name> add github:zz19940402/pointPdf-builder
```

</div>

---

## 界面预览

| 编辑工作台（左表单 · 右实时预览） | A4 简历成品（打印 / 存 PDF） |
| :---: | :---: |
| <img src="00_素材/preview-workbench.png" alt="编辑工作台" width="480"> | <img src="00_素材/preview-resume.png" alt="简历成品" width="340"> |

---

## 快速开始

| 场景 | 命令 / 操作 |
| --- | --- |
| 安装插件 | `dsh plugin --profile <name> add github:zz19940402/pointPdf-builder` |
| 对话生成简历 | `/pp 李明，应聘前端工程师，用青绿侧栏模板` |
| 网页表单填写 | 说一句「打开网页我自己填」，自动打开本地浏览器 |
| 本地服务（手动） | `node 02_源码/scripts/serve.mjs` |

## 这是什么

一个**无框架、无构建步骤、无后端、零依赖**的静态简历工具：在网页表单里填写经历，右侧 A4 纸面即时渲染，填完用浏览器「打印 / 另存为 PDF」即可得到一份排版整齐的简历。

同时它也是一个 DeepSeek Harness 技能包（`pointpdf-dsh`），可由 agent 直接把 JSON 简历数据渲染成独立 HTML。

## 特性

- **5 套模板**：tpl0 单栏极简 / tpl1 灰白单栏 / tpl4 深色侧栏 / tpl11 横幅分区 / tpl13 青绿侧栏
- **实时预览**：表单输入即时渲染到 A4 纸面（rAF 合帧，中文输入法不掉字）
- **本地保存**：数据存 `localStorage`，防抖 + 脏检查写入
- **JSON 导入导出**：简历数据可备份、可迁移
- **打印保真**：`print-color-adjust: exact` 通配，深色侧栏打印不丢底色
- **两端适配**：电脑 Web 端与手机浏览器均可填表预览；窄屏自动堆叠排版，打印仍按 A4 原样输出
- **一键本地入口**：内置零依赖静态服务，启动即自动打开电脑浏览器；手机连同一 WiFi 走局域网地址访问
- **学信网验证标识**：可选填验证号与链接，生成可核对的验证区块

## 模板一览

| ID | 风格 | 适用 |
| --- | --- | --- |
| `tpl0` | 单栏极简 | 简洁通用 |
| `tpl1` | 灰白单栏，三列元信息格 | 传统正式 |
| `tpl4` | 深色侧栏 | 沉稳专业 |
| `tpl11` | 横幅分区 | 现代分区 |
| `tpl13` | 青绿左栏（渲染器最完整） | **默认推荐** |

## 如何使用

### 方式一：浏览器直接打开（最快）

1. 进入 `02_源码/` 目录，任选一个模板文件夹（如 `tpl13`）。
2. 双击打开其中的 `index.html`，浏览器即进入编辑界面。
3. 在左侧表单填写基本信息、求职意向、教育 / 工作 / 项目经历、技能、证书等。
4. 右侧 A4 纸面实时预览；可点「示例数据」查看填充效果，或「导入」载入已备份的 JSON。
5. 填完点右上角「**打印 / 存为 PDF**」，在打印对话框里选 A4、边距 0、开启**背景图形**，即可导出 PDF。

### 方式二：起本地服务，电脑 / 手机都能填表（推荐）

内置一个零依赖的 Node 静态服务（无需安装任何第三方包）。在项目根目录执行：

```bash
node 02_源码/scripts/serve.mjs
# 可选：指定端口  node 02_源码/scripts/serve.mjs --port 9000
# 可选：不自动打开浏览器（远程服务器 / 容器场景）  node 02_源码/scripts/serve.mjs --no-open
```

启动后**自动在默认浏览器打开电脑端页面**；终端同时打印两个入口：

- **电脑访问**：`http://127.0.0.1:8088/`
- **手机访问**：`http://<电脑局域网IP>:8088/`（手机与电脑连**同一 WiFi**）

网页内操作步骤：

1. 首页选一套模板卡片，进入编辑页；
2. 左侧表单填基本信息、求职意向、教育 / 工作 / 项目经历、技能、证书；右侧 A4 纸面实时预览；
3. 可点「示例数据」查看填充效果，或「导入」载入已备份的 JSON；
4. 填完点右上角「**打印 / 存为 PDF**」，在打印对话框里选 A4、边距 0、开启**背景图形**导出。

手机连同一 WiFi 后打开局域网地址，步骤相同。`localStorage` 按源隔离，用本地服务打开也能避免部分浏览器对 `file://` 的限制。若服务跑在远程主机或容器里、弹不出浏览器，手动复制终端里的电脑访问地址即可。

### 方式三：作为 DSH 技能包安装

```sh
dsh plugin --profile <name> add github:zz19940402/pointPdf-builder
```

安装后在 DSH 对话框打 `/` 即可看到命令 **`/pp`**（pointPdf 缩写，说明：填写个人信息生成 A4 中文简历，5 套模板可选）。两种用法：

- **聊天描述**：命令后空格跟上信息，例如 `/pp 李明，应聘前端工程师，用青绿侧栏模板`，agent 汇总成 JSON 生成独立 HTML；
- **网页表单**：说一句「打开网页我自己填」，agent 启动内置本地服务并自动打开电脑浏览器；手机连同一 WiFi 用局域网地址访问。

也可以直接用自然语言描述需求，agent 会自动匹配。技能读取打包在 `02_源码/templates/` 里的冻结模板渲染成独立 HTML；导出时选 A4、边距 0、开启背景图形。数据协议见 [02_源码/skills/pp/SKILL.md](02_源码/skills/pp/SKILL.md)。

### 命令行构建（从 JSON 生成独立 HTML）

```bash
node 02_源码/scripts/build-resume.mjs --data resume.json --template tpl13 --out resume.html
```

- `--template` 可选，默认 `tpl13`
- 示例数据：`02_源码/scripts/sample-resume.json`
- 产物为内联 CSS、无编辑界面的干净 HTML；浏览器打开后 Ctrl+P，选 A4、边距 0、开启背景图形即可打印

## 数据协议

所有字段可选，段落均为数组；`skills[].items` 是唯一的数组字段（表单里以逗号分隔编辑）：

```js
{
  basic:    { name, phone, email, city, avatar, title, age, gender },
  intent:   { target, expectedSalary },
  education:[{ school, major, degree, start, end, desc }],
  work:     [{ company, title, start, end, desc }],
  projects: [{ name, role, link, desc }],
  skills:   [{ category, items: [] }],
  certs:    [{ name, date }],
  summary:  '',
  verify:   { chsiCode, chsiUrl, chsiName, chsiSchool, chsiDegree, enabled }
}
```

## 目录结构

### 标准分层目录

```
00_素材/        原始素材（头像、图标、配图、参考资料等）
02_源码/        工程与打包运行时资产
  tplN/index.html        模板入口（编辑表单 + 预览容器）
  tplN/tplN.css          简历纸样式（tpl13 为 resume.css，历史遗留）
  tplN/tplN.render.js    state → HTML 渲染器（tpl13 为 render.js）
  shared/                5 模板共用的编辑区脚本与样式
  skills/pp/             技能定义 SKILL.md（斜杠命令 /pp）
  scripts/               构建脚本 build-resume.mjs、本地服务 serve.mjs、示例数据
  templates/              打包用冻结副本（构建脚本读取，勿手工改）
  locale/                 多语言文案
  docs/                  补充文档
  assets/icon.png        市场/卡片位图图标（icon.svg 为矢量源文件）
  SUBMISSION.yml         市场收录条目描述
```

> 本地另有 `04_留档/`（历史版本快照，已 gitignore，不随仓库/打包发布），不进线上目录。

### 保留在仓库根的必备包锚点

这些文件不是普通代码，DSH / npm / git 按固定位置查找，**不能挪进 `02_源码/`**，否则市场识别不到、技能加载失败或打包缺文件：

```
README.md           项目说明（纯文档，GitHub / 市场自动在根目录展示）
package.json        包身份锚点：名字 / 版本 / 许可证 / exports / files 清单；npm 与 DSH 只在包根查找
index.js            包入口（main 指向它，当前为空导出占位）
cordis.patch.yml    DSH 技能注入配置；bundle patch 锚点，内部靠 package.json 反解安装根
LICENSE             开源许可证，GitHub / 市场在根目录读取展示
.gitignore          git 忽略规则（根目录生效）
.gitattributes      git 换行 / 文本类型配置（根目录生效）
screenshots.json    市场详情页截图清单（相对路径，1-8 张，规范要求放在包根）
```

> 能收拢进 `02_源码/` 的运行时代码、模板、样式、素材均已收拢；根目录剩余的全是平台约定的必需锚点。

> 说明：`02_源码/` 下 `tpl*/shared` 是可编辑的原始工程；`templates/` 是随 bundle 发布的冻结副本，构建脚本只读取后者。两套内容当前逐文件一致。

## 已知限制

- 无后端；数据仅存本地浏览器，清浏览器数据 = 丢简历（请用 JSON 导出备份）
- 服务跑在远程主机 / 容器时无法自动弹出浏览器，需手动复制终端里的电脑访问地址（本机桌面环境才会自动唤起）
- 内容超过一页时，第二页顶部贴边（`@page margin:0` 方案的已知取舍）
- 「学历已验证」标识为**自声明字段**：项目无法官方核验学信网数据，请如实填写，伪造学历信息需自担后果

## 开发

新增模板建议按 `tplN.*` 命名（tpl13 的 `resume.css` / `render.js` 是历史特例）。改完 `02_源码/` 下的可编辑工程后，如需随 bundle 生效，记得同步一份到 `02_源码/templates/`。

## 发版检查清单

每次推新版本前，按顺序核对：

1. **同步冻结副本**：`02_源码/` 改完后，把模板与 `shared/` 同步到 `02_源码/templates/`，保证两套逐文件一致。
2. **升版本号**：修改 `package.json` 的 `version`，遵循语义化版本：
   - 修复问题 → 末位 `patch`（`1.0.0 → 1.0.1`）
   - 新增功能 → 中位 `minor`（`1.0.0 → 1.1.0`）
   - 不兼容改动 → 首位 `major`（`1.0.0 → 2.0.0`）
3. **本地构建回归**：五套模板都能出独立 HTML（`node 02_源码/scripts/build-resume.mjs --data 02_源码/scripts/sample-resume.json --template <tpl> --out <out>.html`），产物含内容、CSS 内联、无残留脚本。
4. **本地服务冒烟**：`node 02_源码/scripts/serve.mjs --no-open` 启动后，首页与各模板页返回 200；默认不加 `--no-open` 时会自动唤起默认浏览器。
5. **打包核对**：`npm pack --dry-run` 清单不含 `.idea/`、`04_留档/`、临时截图等杂项。
6. **提交推送**：commit 后 push 到 `main`；git 源插件跟随仓库最新 commit。
7. **市场收录**：GitHub 仓库 Topic 保留 `dsh-plugin`，采集器每日扫描重新索引。
8. **安装验证**：重装一次确认插件正常加载（`dsh plugin --profile <name> add github:zz19940402/pointPdf-builder`），重启 dsh 生效。

> 说明：本插件为 git 源，不发 npm 包；安装方更新以重新 `add` 覆盖安装、拉取最新 commit 为准，版本号用于市场页面展示与区分。

## License

[MIT](LICENSE)
