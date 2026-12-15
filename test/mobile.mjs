import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {questions,profiles} from '../public/quiz.js'

const require = createRequire(import.meta.url)
const {chromium} = require('playwright')
const server = spawn(process.execPath,['server.mjs'], {env:{...process.env,PORT:'0'}})
let browser
try {
  const base = String((await once(server.stdout, 'data'))[0]).trim()
  browser = await chromium.launch(process.env.CHROME_PATH ? {
    executablePath: process.env.CHROME_PATH, args:['--disable-dev-shm-usage','--no-sandbox']
  } : {})
  const page = await browser.newPage({viewport:{width:390,height:844},locale:'ja-JP',hasTouch:true})
  page.setDefaultTimeout(5000)
  const errors=[], calls=[], unexpected=[]
  page.on('pageerror', e=>errors.push(e.message))
  page.on('request', req=>{
    if(req.url().startsWith(base+'/api/')) calls.push(req)
    else if(!req.url().startsWith(base+'/') && !/^(blob|data):/.test(req.url())) unexpected.push(req.url())
  })
  const click = selector => page.locator(selector).click()
  const fit = async () => assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth))
  const snap = async (name,fullPage=false) => {
    if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/'+name+'.png',fullPage})
  }
  await page.goto(base+'/?private=1#not-for-sharing')
  await snap('home')
  await click('#leave')
  assert.equal(await page.locator('#start, form, #load').count(),0)
  const disabled = (await page.getAttribute('meta[name=catalog]','content'))==='off'
  if(disabled) {
    await page.route(base+'/**', async route=>{
      if(route.request().resourceType()!=='document') return route.fallback()
      const response = await route.fetch()
      const body = (await response.text()).replace('name="catalog" content="off"', 'name="catalog" content="on"')
      await route.fulfill({response,body})
    })
  }
  await page.reload()
  await click('#info')
  assert.ok((await page.innerText('dialog')).includes('公式のMBTI'))
  await click('#close')
  await click('#start')
  await fit()
  await snap('questions')
  await click('#next')
  assert.equal(await page.locator('.missing').count(),1)
  const vote = async (i,n) => click('input[name="q'+i+'"][value="'+n+'"]')
  const fill = async (start,neutral=false) => {
    for(let i=start;i<start+4;i++){
      const [axis, direction] = questions[i]
      await vote(i,neutral?0:direction*([2,-1,-2,2][axis]))
    }
    await click('#next')
  }
  await fill(0)
  await click('#back')
  assert.ok(await page.locator('[name=q0][value="2"]').isChecked())
  await vote(0,1)
  await click('#next')
  for (let i=4;i<24;i+=4) await fill(i)
  await fit()
  assert.equal(await page.innerText('h1'), profiles[9].name)
  assert.equal(await page.locator('meter').count(), 4)
  assert.equal(await page.locator('meter').first().getAttribute('value'),'11')
  await snap('result',true)
  await click('#save')
  await page.waitForFunction(()=>document.querySelector('.card-preview')?.naturalWidth===1080)
  assert.equal(await page.locator('.card-preview').evaluate(img=>img.naturalHeight),1350)
  await snap('card')
  await click('#close')
  await click('#share')
  const tweet = new URL(await page.getAttribute('#post','href'))
  assert.equal(tweet.searchParams.has('url'),false)
  assert.ok(tweet.searchParams.get('text').includes('IFWT-A'))
  assert.equal(await page.innerText('.type-code'),'IFWT-A')
  assert.ok(await page.evaluate(()=>document.fonts.check('700 16px "Noto Sans JP"')))
  assert.equal(await page.locator('.track').count(),4)
  assert.doesNotMatch(tweet.href,/affiliate|fanza|private|not-for-sharing/i)
  assert.ok(tweet.searchParams.get('text').includes(profiles[9].hook))
  await click('#close')
  assert.equal(calls.length,0)
  await click('#load')
  await page.waitForSelector('#load',{state:'hidden'})
  assert.match(await page.innerText('#recs'),/準備中/)
  assert.deepEqual(calls[0].postDataJSON(),{id:9,adult:true})
  assert.equal((await calls[0].allHeaders()).origin,base)
  assert.equal((await calls[0].allHeaders()).referer,base+'/')
  await click('.edit')
  await vote(23,0)
  await click('#next')
  assert.equal(await page.locator('meter').first().getAttribute('value'),'9')
  await click('.restart')
  assert.equal(await page.innerHTML('#content'),'')
  await page.setViewportSize({width:320,height:640})
  await fit()
  await click('#start')
  await fit()
  assert.equal(await page.locator(':checked').count(),0)
  for (let i=0;i<24;i+=4) await fill(i,true)
  assert.equal(await page.locator('.gallery button').count(),16)
  await fit()
  await click('[data-id="1"]')
  await fit()
  await click('#others')
  await click('[data-id="4"]')
  await page.route('**/api/recommend', route=>route.fulfill({json:{items:[
    {title:'<b>test</b>',url:'https://al.dmm.co.jp/?example=1'},
    {title:'x',url:'javascript:void(0)'}, {title:'x',url:'https://example.com/'}
  ]}}))
  await click('#load')
  await page.waitForSelector('#recs a')
  assert.equal(await page.locator('#recs a').count(),1)
  assert.equal(await page.locator('#recs b').count(),0)
  assert.match(await page.getAttribute('#recs a','rel'),/sponsored/)
  assert.equal(calls.length,2)
  await click('.restart')
  await click('#start')
  await click('#back')
  await click('#reset')
  await page.setViewportSize({width:1280,height:860})
  await fit()
  await snap('desktop')
  assert.deepEqual(errors,[])
  assert.deepEqual(unexpected,[])
  console.log('OK: age, 24 answers, navigation, ties, widths, image, share, opt-in, disabled state and mock links')
} finally {
  server.kill()
  await browser?.close()
}
