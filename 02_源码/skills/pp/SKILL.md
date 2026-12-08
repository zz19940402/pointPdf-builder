---
name: pp
description: 填写个人信息生成 A4 中文简历，5 套模板可选，浏览器打印导出 PDF。用法：/pp 姓名+应聘岗位+模板偏好（tpl0/tpl1/tpl4/tpl11/tpl13，默认 tpl13）；也可说「打开网页我自己填」起本地表单，或直接用自然语言描述需求。
whenToUse: 当用户要做简历、求职 CV、履历表，或导出简历 HTML / PDF、填写简历模板时使用。
disable-model-invocation: false
user-invocable: true
metadata:
  version: "1.0.0"
  language: zh-CN
---

# PointPdf builder

把简历数据渲染成可打印的独立 HTML：输出内联模板 CSS，不含脚本和编辑界面，浏览器里 Ctrl+P 即可存为 PDF。

## 触发后的操作流程（Workflow）

用户输入 `/pp` 后，先确认他想用哪种方式，再走对应路径。

### 路径 A：聊天描述生成（信息简单、口述经历）

1. 收集信息：姓名、应聘岗位为必备；教育、工作、项目、技能、证书等缺失就留空。**不要编造**公司、日期、学历、联系方式；关键项缺了先问，或留空。
2. 按「Data contract」组 JSON，调用 Build 段的 `build-resume.mjs` 生成独立 HTML。
3. 按 Output 段告知用户打开、打印、存 PDF 的要点。

### 路径 B：网页表单填写（想自己逐项填、实时预览）

1. 按 Local web entry 段启动 `serve.mjs`，脚本会自动打开电脑默认浏览器。
2. 引导用户：首页选一套模板卡片 → 左侧表单填信息 → 右侧 A4 实时预览 → 点「打印 / 存为 PDF」导出。
3. 手机和电脑连**同一 WiFi**，用终端打印的局域网地址打开，步骤相同。
4. 若服务跑在远程主机 / 容器里、弹不出浏览器，把终端里的电脑访问地址交给用户手动打开。

### 模板选择

用户没指定就用 `tpl13`；可选 `tpl0 / tpl1 / tpl4 / tpl11 / tpl13`（见 Available templates）。

## When to use

- `/pp 李明，应聘前端工程师，用青绿侧栏模板`
- `/pp 把这份信息生成简历 PDF`
- `/pp 导出 tpl4 版本`
- `/pp 打开网页我自己填`
- "帮我用青绿侧栏模板做一份简历"

## Data contract

Every field is optional; all sections are arrays. `skills[].items` must be an array.

```json
{
  "basic": { "name": "", "phone": "", "email": "", "city": "", "avatar": "", "title": "", "age": "", "gender": "" },
  "intent": { "target": "", "expectedSalary": "" },
  "education": [{ "school": "", "major": "", "degree": "", "start": "", "end": "", "desc": "" }],
  "work": [{ "company": "", "title": "", "start": "", "end": "", "desc": "" }],
  "projects": [{ "name": "", "role": "", "link": "", "desc": "" }],
  "skills": [{ "category": "", "items": [] }],
  "certs": [{ "name": "", "date": "" }],
  "summary": "",
  "verify": { "chsiCode": "", "chsiUrl": "", "chsiName": "", "chsiSchool": "", "chsiDegree": "", "enabled": false }
}
```

Build the JSON from what the user says. Do not invent facts (employers, dates, degrees, contact details) that were not provided; ask for anything essential that is missing, or leave the field empty.

## Available templates

| id | style |
|---|---|
| `tpl0` | minimal single column |
| `tpl1` | gray single column, three-column meta grid |
| `tpl4` | dark sidebar |
| `tpl11` | teal banner / sectioned |
| `tpl13` | teal left sidebar (the richest renderer) |

Default to `tpl13` when the user does not choose.

## Build（路径 A：从 JSON 生成独立 HTML）

The skill bundle ships the templates and a Node build script. Resolve the bundled script path from this skill's **Base directory** (the skill tool result gives it, e.g. `<repo>/02_源码/skills/pp`). The script lives two levels up in `scripts/`.

```powershell
$script = Join-Path (Split-Path (Split-Path $skillDir -Parent) -Parent) 'scripts/build-resume.mjs'
node $script --data resume.json --template tpl13 --out resume.html
```

`--template` is optional and defaults to `tpl13`. A working example data file is `02_源码/scripts/sample-resume.json` in the bundle.

The script uses the project's own renderers through a `vm` context, so the static HTML matches the live preview exactly. It inlines both stylesheets, fills the preview container, and strips scripts and the editor UI from the output.

## Local web entry（路径 B：本地网页表单）

When the user would rather fill in a form in the browser than describe the resume in chat, start the bundled **zero-dependency** static server (no third-party install). Resolve the scripts dir the same way as the build script above, then run:

```powershell
node $scriptDir/serve.mjs          # default port 8088, listens on 0.0.0.0, auto-opens the browser
node $scriptDir/serve.mjs --port 9000
node $scriptDir/serve.mjs --no-open   # do not auto-open the browser (remote / container)
```

Once listening, the server automatically opens the computer's default browser to the local page. It also prints two URLs: a `127.0.0.1` address for the computer and a LAN address for the phone.

网页里的操作步骤：

1. 首页是 5 套模板卡片，点任意卡片进入编辑页。
2. 左侧表单填基本信息、求职意向、教育 / 工作 / 项目经历、技能、证书；右侧 A4 纸面实时预览。
3. 可点「示例数据」看填充效果，或「导入」载入已备份的 JSON。
4. 填完点右上角「打印 / 存为 PDF」导出。手机连同一 WiFi 后打开局域网地址，操作相同。

If the server runs in a remote host or container where the host browser cannot be launched, no page pops up — give the user the printed local URL to open manually. The page is responsive for desktop and mobile; print still outputs a clean A4 page. The served root is the frozen `templates/` snapshot.

## Output（交付与导出）

Write the generated HTML into the user's working directory (or a path they name). 按路径告知导出方式：

- **路径 A 生成的 HTML**：浏览器打开后按 Ctrl+P，选 A4、边距 0，开启**背景图形**（侧栏 / 横幅颜色才会印出来）。
- **路径 B 网页表单**：直接在编辑页点「打印 / 存为 PDF」，同样选 A4、边距 0、背景图形。
- 「学历已验证」区块是**自声明字段**：工具无法核验学信网数据，只能如实填写，不得伪造。

## Limitations

- The output is HTML; PDF is produced by the browser's print dialog, not by this script.
- No backend: nothing is uploaded; all data stays in the local HTML file.
- The bundled templates are a snapshot. Changes to a project copy elsewhere are not reflected here.
