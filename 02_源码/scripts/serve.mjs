#!/usr/bin/env node
/**
 * serve.mjs — 零依赖本地静态服务，给电脑 / 手机提供填表入口。
 *
 * 只用 Node 内置模块，不装任何第三方包。启动后：
 *   - 电脑浏览器打开本机地址；
 *   - 手机连同一 WiFi，用局域网地址打开即可填表、预览、导出。
 *
 * 用法：
 *   node 02_源码/scripts/serve.mjs                 # 默认端口 8088，监听 0.0.0.0，自动打开浏览器
 *   node 02_源码/scripts/serve.mjs --port 9000   # 指定端口
 *   node 02_源码/scripts/serve.mjs --host 127.0.0.1   # 只允许本机访问（手机打不开）
 *   node 02_源码/scripts/serve.mjs --no-open    # 不自动打开浏览器（远程/容器场景用）
 *
 * 服务根目录为打包冻结副本 02_源码/templates/，与随 bundle 发布的内容一致。
 */
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { exec } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(HERE, '..', 'templates')

// 模板清单：id -> 展示名 / 风格。导航页据此生成入口卡片。
const TEMPLATES = [
  { id: 'tpl13', name: '青绿侧栏', desc: '默认推荐 · 左侧青绿栏 + 右侧主栏', recommend: true },
  { id: 'tpl0',  name: '单栏极简', desc: '简洁通用，一页到底' },
  { id: 'tpl1',  name: '灰白单栏', desc: '传统正式，三列元信息格' },
  { id: 'tpl4',  name: '深色侧栏', desc: '沉稳专业，深色竖栏' },
  { id: 'tpl11', name: '横幅分区', desc: '现代分区，顶部色带' },
]

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.webp': 'image/webp',
  '.ico':  'image/x-icon',
  '.woff2': 'font/woff2',
}

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`)
  if (i < 0) return fallback
  const v = process.argv[i + 1]
  return v === undefined ? fallback : v
}

const PORT = Number(arg('port', '8088'))
const HOST = arg('host', '0.0.0.0')
const NO_OPEN = process.argv.includes('--no-open')

if (!fs.existsSync(ROOT)) {
  console.error(`ERROR: 服务根目录不存在：${ROOT}`)
  process.exit(1)
}

// 取本机非环回 IPv4，供手机在同一局域网访问。
function lanIPv4() {
  const nets = os.networkInterfaces()
  for (const name of Object.keys(nets)) {
    for (const it of nets[name]) {
      if (it.family === 'IPv4' && !it.internal) return it.address
    }
  }
  return null
}

// 调用系统默认浏览器打开 URL；子进程脱离本服务、失败不影响服务运行。
function openBrowser(url) {
  let command
  if (process.platform === 'win32') command = `cmd /c start "" "${url}"`
  else if (process.platform === 'darwin') command = `open "${url}"`
  else command = `xdg-open "${url}"`
  try {
    const child = exec(command, { detached: true, stdio: 'ignore' })
    child.on('error', () => {})
    child.unref()
    return true
  } catch {
    return false
  }
}

function safeJoin(relPath) {
  // 解码后拼到根目录，校验最终路径仍在根内，防路径穿越。
  const decoded = decodeURIComponent(relPath)
  const resolved = path.normalize(path.join(ROOT, decoded))
  if (resolved !== ROOT && !resolved.startsWith(ROOT + path.sep)) return null
  return resolved
}

// 根路径：动态生成模板导航页（手机 / 电脑自适应）。
function homePage() {
  const cards = TEMPLATES.map((t) => `
    <a class="card${t.recommend ? ' recommend' : ''}" href="/${t.id}/">
      <div class="card-top">
        <span class="tpl">${t.id}</span>
        ${t.recommend ? '<span class="badge">推荐</span>' : ''}
      </div>
      <div class="name">${t.name}</div>
      <div class="desc">${t.desc}</div>
    </a>`).join('')

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>pointPdf-builder · 选择简历模板</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
  body { font-family: "Microsoft YaHei","PingFang SC",sans-serif; background:#eef1f1; color:#333; min-height:100vh; padding:24px 16px; }
  .wrap { max-width: 880px; margin: 0 auto; }
  h1 { font-size: 22px; color:#2f7b7b; margin-bottom:6px; }
  .sub { color:#8a9696; font-size:13px; margin-bottom:22px; line-height:1.7; }
  .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:14px; }
  .card { display:block; background:#fff; border:1px solid #e3e8e8; border-radius:10px; padding:16px; text-decoration:none; color:#333; box-shadow:0 1px 3px rgba(0,0,0,.05); transition:transform .15s, box-shadow .15s; }
  .card:active { transform:scale(.98); }
  .card.recommend { border-color:#90c0c0; }
  .card-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; }
  .tpl { font-family: ui-monospace, Consolas, monospace; font-size:12px; color:#2f7b7b; background:#eef8f8; padding:2px 8px; border-radius:4px; }
  .badge { font-size:11px; color:#fff; background:#409696; padding:2px 8px; border-radius:999px; }
  .name { font-size:16px; font-weight:700; margin-bottom:4px; }
  .desc { font-size:12px; color:#8a9696; line-height:1.6; }
  .foot { margin-top:22px; font-size:12px; color:#8a9696; line-height:1.7; }
</style>
</head>
<body>
  <div class="wrap">
    <h1>选择一套简历模板</h1>
    <p class="sub">点开任意模板即可在表单里填写经历，右侧实时预览；填完点「打印 / 存为 PDF」导出。数据只保存在本机浏览器。</p>
    <div class="grid">${cards}</div>
    <p class="foot">提示：手机与电脑需连同一 WiFi；本服务仅在本机局域网内提供页面，不对外网开放。</p>
  </div>
</body>
</html>`
}

const server = http.createServer((req, res) => {
  try {
    const urlPath = decodeURIComponent(new URL(req.url, `http://${HOST}`).pathname)

    // 导航首页
    if (urlPath === '/' || urlPath === '/index.html') {
      res.writeHead(200, { 'Content-Type': MIME['.html'] })
      res.end(homePage())
      return
    }

    let filePath = safeJoin(urlPath)
    if (!filePath) {
      res.writeHead(403, { 'Content-Type': MIME['.html'] })
      res.end('403 Forbidden')
      return
    }

    // 目录请求自动补 index.html
    let stat = fs.statSync(filePath)
    if (stat.isDirectory()) filePath = path.join(filePath, 'index.html')

    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': MIME['.html'] })
      res.end('404 Not Found')
      return
    }

    stat = fs.statSync(filePath)
    const ext = path.extname(filePath).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache',
    })
    fs.createReadStream(filePath).pipe(res)
  } catch (err) {
    res.writeHead(500, { 'Content-Type': MIME['.html'] })
    res.end('500 Internal Error')
  }
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`ERROR: 端口 ${PORT} 已被占用，请换一个端口：--port <端口号>`)
  } else {
    console.error(`ERROR: ${err.message}`)
  }
  process.exit(1)
})

server.listen(PORT, HOST, () => {
  const lan = lanIPv4()
  const local = `http://127.0.0.1:${PORT}/`
  console.log('')
  console.log('  pointPdf-builder 本地服务已启动')
  console.log(`  电脑访问：  ${local}`)
  if (lan) console.log(`  手机访问：  http://${lan}:${PORT}/   （手机需连同一 WiFi）`)
  if (!NO_OPEN) {
    if (openBrowser(local)) {
      console.log('  已自动在默认浏览器打开电脑端页面；若没弹出，请手动点上面的「电脑访问」地址')
    } else {
      console.log('  未能自动打开浏览器，请手动点上面的「电脑访问」地址')
    }
  }
  console.log('  按 Ctrl + C 停止服务')
  console.log('')
})
