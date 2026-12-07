const fs = require('node:fs')
const path = require('node:path')
const automator = require(require.resolve('miniprogram-automator', { paths: [process.cwd()] }))

const endpoint = process.env.WECHAT_AUTOMATOR_ENDPOINT || 'ws://127.0.0.1:9420'
const screenshotPath = path.resolve(process.cwd(), process.env.WECHAT_SCREENSHOT_PATH || 'artifacts/latest.png')
const timeoutMs = Number(process.env.WECHAT_TIMEOUT_MS || 15000)
if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) throw new Error("WECHAT_TIMEOUT_MS 必须为正数")

function withTimeout(promise, stage) {
  let timer
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${stage} 超过 ${timeoutMs} 毫秒未响应`)), timeoutMs)
    }),
  ]).finally(() => clearTimeout(timer))
}

async function main() {
  let miniProgram
  try {
    console.log(`正在连接：${endpoint}`)
    miniProgram = await withTimeout(automator.connect({ wsEndpoint: endpoint }), '连接及版本检查')
    try {
      const page = await withTimeout(miniProgram.currentPage(), '读取当前页面')
      if (!page) throw new Error('已连接，但当前没有打开的小程序页面')
      console.log(`当前页面：${page.path}`)
    } catch (error) {
      console.warn(`无法读取页面路径，继续尝试截图：${error.message}`)
    }
    fs.mkdirSync(path.dirname(screenshotPath), { recursive: true })
    await withTimeout(miniProgram.screenshot({ path: screenshotPath }), '截取页面')
    if (!fs.existsSync(screenshotPath) || fs.statSync(screenshotPath).size === 0) {
      throw new Error('截图调用结束，但截图文件不存在或为空')
    }
    console.log(`截图已保存：${screenshotPath}`)
  } finally {
    if (miniProgram) miniProgram.disconnect()
  }
}

main().catch((error) => {
  console.error(`小程序检查失败（${endpoint}）：`, error)
  process.exit(1)
})
