---
name: pp
description: 填写个人信息生成 A4 中文简历，5 套模板可选，浏览器打印导出 PDF。用法：/pp 姓名+应聘岗位+模板偏好（tpl0/tpl1/tpl4/tpl11/tpl13，默认 tpl13）；也可直接用自然语言描述需求。
whenToUse: 当用户要做简历、求职 CV、履历表，或导出简历 HTML / PDF、填写简历模板时使用。
disable-model-invocation: false
user-invocable: true
metadata:
  version: "1.0.0"
  language: zh-CN
---

# PointPdf builder

Turn a JSON resume object into a standalone, print-ready HTML file. The output embeds the template CSS, contains no scripts or editor UI, and prints to PDF with Ctrl+P in a browser.

## When to use

- `/pp 李明，应聘前端工程师，用青绿侧栏模板`
- `/pp 把这份信息生成简历 PDF`
- `/pp 导出 tpl4 版本`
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

## Build

The skill bundle ships the templates and a Node build script. Resolve the bundled script path from this skill's **Base directory** (the skill tool result gives it, e.g. `<repo>/02_源码/skills/pp`). The script lives two levels up in `scripts/`.

```powershell
$script = Join-Path (Split-Path (Split-Path $skillDir -Parent) -Parent) 'scripts/build-resume.mjs'
node $script --data resume.json --template tpl13 --out resume.html
```

`--template` is optional and defaults to `tpl13`. A working example data file is `02_源码/scripts/sample-resume.json` in the bundle.

The script uses the project's own renderers through a `vm` context, so the static HTML matches the live preview exactly. It inlines both stylesheets, fills the preview container, and strips scripts and the editor UI from the output.

## Local web entry

When the user would rather fill in a form in the browser than describe the resume in chat, start the bundled **zero-dependency** static server (no third-party install). Resolve the scripts dir the same way as the build script above, then run:

```powershell
node $scriptDir/serve.mjs          # default port 8088, listens on 0.0.0.0, auto-opens the browser
node $scriptDir/serve.mjs --port 9000
node $scriptDir/serve.mjs --no-open   # do not auto-open the browser (remote / container)
```

Once listening, the server automatically opens the computer's default browser to the local page. It also prints two URLs: a `127.0.0.1` address for the computer and a LAN address for the phone. The phone joins the **same WiFi** and opens the LAN URL to edit, preview, and export. If the server runs in a remote host or container where the host browser cannot be launched, no page pops up — give the user the printed local URL to open manually. The page is responsive for desktop and mobile; print still outputs a clean A4 page. The served root is the frozen `templates/` snapshot.

## Output

Write the generated HTML into the user's working directory (or a path they name). Tell them:

- open it in a browser and press Ctrl+P, choose A4, margins 0, and enable background graphics for the sidebar/banner colors to print
- the "学历已验证" block is a self-declared field: the tool cannot verify CHSI data, so it must only be filled truthfully

## Limitations

- The output is HTML; PDF is produced by the browser's print dialog, not by this script.
- No backend: nothing is uploaded; all data stays in the local HTML file.
- The bundled templates are a snapshot. Changes to a project copy elsewhere are not reflected here.
