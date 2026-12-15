const fs = require('fs')
const path = require('path')

module.exports = async (ctx, next) => {
  const logDir = path.resolve(__dirname, '../../../storage/logs')
  const logFile = path.join(logDir, 'log.txt')

  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true })
  }

  const log = `[${new Date().toISOString()}] ${ctx.request.method()} :: ${ctx.request.url()}\n`

  console.log(log.trim())

  fs.appendFileSync(logFile, log)

  await next()
}