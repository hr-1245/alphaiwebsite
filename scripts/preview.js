const http = require('http')
const fs = require('fs')
const path = require('path')
const { URL } = require('url')

const root = path.resolve(__dirname, '..', 'build')
const port = Number(process.env.PORT || 4173)
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
}

function sendFile(res, filePath) {
  const extension = path.extname(filePath).toLowerCase()
  res.writeHead(200, { 'Content-Type': contentTypes[extension] || 'application/octet-stream' })
  fs.createReadStream(filePath).pipe(res)
}

const server = http.createServer((req, res) => {
  let pathname
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname)
  } catch (error) {
    res.writeHead(400)
    res.end('Bad request')
    return
  }

  const requested = path.resolve(root, `.${pathname}`)
  if (requested !== root && !requested.startsWith(`${root}${path.sep}`)) {
    res.writeHead(403)
    res.end('Forbidden')
    return
  }

  const candidate = fs.existsSync(requested) && fs.statSync(requested).isFile() ? requested : null
  if (candidate) {
    sendFile(res, candidate)
    return
  }

  // Mirror SPA hosting: route-like URLs receive the app shell, missing assets do not.
  if (path.extname(path.basename(pathname))) {
    res.writeHead(404)
    res.end('Not found')
    return
  }

  sendFile(res, path.join(root, 'index.html'))
})

server.listen(port, () => {
  console.log(`Preview server running at http://localhost:${port}`)
})
