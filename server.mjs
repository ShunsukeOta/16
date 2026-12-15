import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import recommend from './api/recommend.js'

const types = {'.woff2':'font/woff2', '.txt':'text/plain', '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png'}
const paths = ['NotoSansJP.woff2','OFL-NotoSansJP.txt','index.html','app.js','quiz.js','neko.js','share.js','style.css','icon.svg']
createServer(async (req, res) => {
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  const path = req.url.split('?')[0]
  try {
    if (path === '/api/recommend') return await recommend(req,res)
    const name = path === '/' ? 'index.html' : path.slice(1)
    if (!paths.includes(name)) { res.writeHead(404).end(); return }
    const file = await readFile(new URL('./public/'+name,import.meta.url))
    res.writeHead(200,{'Content-Type':types[extname(name)] + (name.endsWith('.woff2') ? '' : '; charset=utf-8')}).end(file)
  } catch { res.writeHead(500).end() }
}).listen(Number(process.env.PORT || 3106),'127.0.0.1',function(){
  console.log('http://127.0.0.1:'+this.address().port)
})
