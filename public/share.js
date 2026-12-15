import {cat} from './neko.js'
import {number} from './quiz.js'

export async function renderCard(profile, tied) {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  const dark='#241b24', red='#bf2c35'
  ctx.fillStyle = '#fff7e9'
  ctx.fillRect(0,0,1080,1350)
  ctx.strokeStyle = dark
  ctx.lineWidth = 4
  ctx.strokeRect(42,42,996,1266)
  const text = (s,y,size,color,font='sans-serif') => {
    ctx.font = 'bold '+size+'px '+font
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.fillText(s,540,y,910)
  }
  text('夜の偏愛ねこ診断',154,54,dark,'serif')
  text((tied ? '気になる候補' : 'あなたのタイプ')+'　No. '+number(profile.id+1)+' / 16',233,34,red)
  const art = new Image()
  art.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(cat(profile.id).replace('<svg ', '<svg width="1200" height="915" '))
  await art.decode()
  ctx.drawImage(art,141,261,798,609)
  text(profile.name,993,96,dark,'serif')
  text(profile.hook,1100,40,dark)
  text('#夜の偏愛ねこ診断　　18+',1232,31,red)
  return new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Canvas unavailable')), 'image/png'))
}
