import { axes, poles, tieQuestions, questions, labels, max, score, shareText, number } from './quiz.js?v=3'
import { cat } from './neko.js'

const app = document.querySelector('#app')
const dialog = document.querySelector('#dialog')
const content = document.querySelector('#content')
const catalogEnabled = document.querySelector('meta[name="catalog"]')?.content === 'on'
const pageSize = 4
const pageCount = questions.length / pageSize
let answers = [], picks = [], page = 0, outcome, controller, imageUrl, activeId

function show(html, mode) {
  controller?.abort()
  content.replaceChildren()
  if (imageUrl) URL.revokeObjectURL(imageUrl)
  imageUrl = undefined
  app.className = mode
  app.innerHTML = html
  window.scrollTo(0, 0)
  app.focus({preventScroll: true})
}
function modal(title, html) {
  content.innerHTML = '<h2 id="dialog-title">' + title + '</h2>' + html
  dialog.showModal()
  dialog.scrollTop = 0
}
document.querySelector('#close').onclick = () => dialog.close()
document.querySelector('#info').onclick = () => modal('診断のしくみ', `
  <p>恋愛と性癖の「好み」を、4つのものさしで見る遊びです。良い・悪いはありません。</p>
  ${legend()}
  <h3>どうやって決まる？</h3>
  <p>1つの軸につき6問。回答を −2 〜 +2 点で数え、逆向きの設問は点数の符号を逆にします。合計点のプラス・マイナスで各軸の向きを決めます。4つの軸に2方向ずつで、組み合わせは16通りです。</p>
  <p>同点の軸だけ二択の質問で補い、結果は1タイプに決まります。メーターの位置は24問の得点で、正確さや人口比ではありません。</p>
  <p>独自のエンタメ診断です。公式のMBTI®検査や、科学的に検証された心理検査ではありません。回答はいつでもやめられます。</p>`)
document.querySelector('#privacy').onclick = () => modal('広告・プライバシー', `
  <p>18歳以上の方を対象としたエンタメ診断です。診断コンテンツおよび広告の掲載は、当サイト運営者の責任で行っています。</p>
  <h3>回答を残さない設定</h3>
  <p>診断はこのブラウザ内で行います。回答や結果を外部に自動送信したり、端末の保存領域に記録したりしません。再読み込みすると診断はリセットされます。</p>
  <h3>シェアするとき</h3>
  <p>シェア用の画像・文章には、タイプコード、名前、一言が入ります。個別の回答や広告は入りません。送信先や公開範囲をご確認ください。保存した画像やコピーした文章は端末に残ります。</p>
  <h3>広告について</h3>
  <p>作品を見る操作をした場合に限り、タイプ番号と成人確認のフラグを当サイトのサーバーに送ります。サーバーはタイプに対応する検索語で作品を取得します。広告リンクを通じて購入があった場合、運営者が報酬を受け取ることがあります。</p>
  <p>サイトの配信にはIPアドレス等の通信情報が必要です。移動先での購入・データの扱いには、各サービスの規約が適用されます。</p>`)

function home() {
  answers = []
  picks = []
  page = 0
  outcome = undefined
  activeId = undefined
  show(`
    <div class="cover">
      <div class="stamp">恋と性癖の<span>16</span>タイプ</div>
      <h1>夜の偏愛<span>ねこ診断</span></h1>
      <div class="poster">${cat()}</div>
    </div>
    <section class="entry">
      <h2>ふたりきりのとき、<br>どんな猫になる？</h2>
      <p>誘い方も、ドキッとする瞬間も。<br>あなたの「好き」を4つの軸でひもときます。</p>
      <div class="facts"><b>全24問</b><i></i>約3分<i></i>登録不要</div>
      <button class="cta" id="start">18歳以上です。診断を始める</button>
      <button class="link" id="leave">18歳未満の方はこちら</button>
    </section>`, 'home')
  document.querySelector('#start').onclick = quiz
  document.querySelector('#leave').onclick = () => {
    show('<section class="closed"><img src="./icon.svg" width="64" alt=""><h2>この診断は18歳以上限定です</h2><p>このページを閉じてください。</p></section>', 'closed-page')
  }
}
function question(i) {
  const text = questions[i][2]
  return `<fieldset id="q${i}"><legend><span class="num">${number(i+1)}</span>${text}</legend>
    <div class="scale">
      ${labels.map((label, index) => `<label>
        <input type="radio" name="q${i}" value="${index-2}" aria-label="${label}" ${answers[i] === index-2 ? 'checked' : ''}>
        <span></span>
      </label>`).join('')}
    </div>
    <div class="ends" aria-hidden="true"><span>当てはまらない</span><span>中立</span><span>当てはまる</span></div>
    <div class="selection" aria-live="polite">${labels[answers[i]+2] ?? ''}</div>
  </fieldset>`
}
function quiz() {
  const start = page * pageSize
  const indexes = Array.from({length:pageSize}, (_, n) => start+n)
  const last = page === pageCount - 1
  show(`<div class="quiz-head">
    <div class="progress"><div><b>STEP ${number(page+1)} <em>/ ${number(pageCount)}</em></b><span id="count"></span></div>
    <progress max="${questions.length}" value="0" aria-label="回答済み"></progress></div>
    <h1>どのくらい当てはまりますか？</h1>
    <p>相手もあなたも大人で、お互いに同意している場面を想像してください。</p>
    </div>
    <form autocomplete="off">${indexes.map(question).join('')}
      <div class="actions"><button type="button" id="back" class="link">戻る</button>
      <button id="next" class="cta">${last ? '結果を見る' : '次の4問へ'}</button></div>
      <div id="warning" role="alert"></div>
    </form>`, 'quiz')
  const form = app.querySelector('form')
  const refresh = () => {
    const count = answers.filter(Number.isInteger).length
    app.querySelector('#count').textContent = count + ' / ' + questions.length + ' 問 回答済み'
    app.querySelector('progress').value = count
  }
  refresh()
  form.onchange = e => {
    const radio = e.target
    const i = Number(radio.name.slice(1))
    answers[i] = Number(radio.value)
    const field = radio.closest('fieldset')
    field.classList.remove('missing')
    field.querySelector('.selection').textContent = labels[answers[i]+2]
    app.querySelector('#warning').textContent = ''
    refresh()
  }
  app.querySelector('#back').onclick = () => {
    if (page) { page--; quiz() }
    else {
      modal('最初に戻りますか？', '<p>ここまでの回答は消えます。</p><button class="cta" id="reset">回答を消して戻る</button>')
      content.querySelector('#reset').onclick = () => { dialog.close(); home() }
    }
  }
  form.onsubmit = e => {
    e.preventDefault()
    const missing = indexes.filter(i => answers[i] === undefined)
    if (missing.length) {
      app.querySelector('#warning').textContent = 'あと' + missing.length + '問です。未回答の質問を確認してください。'
      const field = app.querySelector('#q'+missing[0])
      field.classList.add('missing')
      field.querySelector('.selection').textContent = 'この質問にお答えください'
      field.scrollIntoView({block:'center'})
      field.querySelector('input').focus({preventScroll:true})
    } else if (last) {
      outcome = score(answers,picks)
      if (outcome.ties.length) tieBreak()
      else result()
    } else { page++; quiz() }
  }
}

function tieBreak() {
  const tiedCount = outcome.ties.length
  show(`<div class="quiz-head tie-head">
      <div class="tie-kicker">同点の軸だけ・あと${tiedCount}問</div>
      <h1>最後に、もう少しだけ。</h1>
      <p>同じ点数になった項目だけ、どちらか選んでください。迷ったら、今の気分で。</p>
    </div>
    <form autocomplete="off">${outcome.ties.map(i => {
      const [question, ...choices] = tieQuestions[i]
      return `<fieldset class="tie-item" id="tie${i}">
        <legend><span>${axes[i][0]}</span>${question}</legend>
        <div class="tie-options">${choices.map((text,index) => {
          const value = index === 0 ? -1 : 1
          return `<label><input type="radio" name="tie${i}" value="${value}" ${picks[i] === value ? 'checked' : ''}><span>${text}</span></label>`
        }).join('')}</div>
      </fieldset>`
    }).join('')}
      <div class="actions"><button class="link" type="button" id="tie-back">戻る</button>
        <button class="cta">結果を見る</button></div>
      <div id="warning" role="alert"></div>
    </form>`, 'quiz tie-break')
  const form = app.querySelector('form')
  form.onchange = ({target}) => {
    picks[Number(target.name.slice(3))] = Number(target.value)
    target.closest('fieldset').classList.remove('missing')
    app.querySelector('#warning').textContent = ''
  }
  app.querySelector('#tie-back').onclick = quiz
  form.onsubmit = e => {
    e.preventDefault()
    outcome = score(answers,picks)
    if (outcome.pending.length) {
      app.querySelector('#warning').textContent = '各質問でどちらかを選んでください。'
      const field = app.querySelector('#tie'+outcome.pending[0])
      field.classList.add('missing')
      field.querySelector('input').focus()
    } else result()
  }
}
function legend() {
  return `<div class="legend">
    ${axes.map(([label,lo,hi],i) => `<div><b>${label}</b>
      <span><strong>${poles[i][0]}</strong> ${lo}</span>
      <span><strong>${poles[i][1]}</strong> ${hi}</span></div>`).join('')}
    <p>タイプコードは4軸の頭文字。結果が同じタイプなら、コードはいつも同じです。</p>
    <p>24問で同点だった軸は、最後の二択で決めます。</p>
  </div>`
}

function scales() {
  return `<section class="meters"><h2>あなたの4つの傾向</h2>
  ${outcome.totals.map((n,i) => {
    const [name, left, right] = axes[i]
    const pickedSide = n === 0 ? picks[i] : 0
    const leaning = pickedSide ? '二択で ' + (pickedSide > 0 ? right : left) : (Math.abs(n) <= 3 ? 'やや' : '') + (n > 0 ? right : left)
    const [lo,hi] = poles[i]
    const side = n === 0 ? 'neutral' : n > 0 ? 'right' : 'left'
    return `<div class="meter ${side}">
      <div class="meter-head"><b>${name}</b><strong>${leaning}</strong></div>
      <div class="track" style="--x:${50 + 48*n/max}%">
        <meter aria-label="${name}" min="-${max}" max="${max}" value="${n}" aria-valuetext="${leaning}"></meter>
        <i class="pin"></i>
      </div>
      <div class="poles"><span><b>${lo[0]}</b>${left}</span><span>${right}<b>${hi[0]}</b></span></div>
    </div>`
  }).join('')}
  <p>目盛りは24問の得点です。同点の軸は中央に表示し、選んだ二択でコードを決めています。</p>
  <details><summary>タイプコードの読み方</summary>${legend()}</details></section>`
}
function result() {
  const p = outcome.profile
  activeId = p.id
  show(`<div class="identity"><article class="ticket">
    <div class="ticket-top"><span>あなたのタイプ</span><b>No. ${number(p.id+1)} / 16</b></div>
    ${cat(p.id)}
    <div class="type-code">${p.code}</div>
    <h1>${p.name}</h1><p>${p.hook}</p>
    <div class="tear"></div><div class="share-actions"><button id="save">画像を保存</button><button class="cta" id="share">シェアする</button></div>
    <small>共有するのはコード・タイプ名・一言だけ。</small>
  </article>
  </div>
  <div class="insight">
  <section class="reading"><h2>ふたりきりの素顔</h2><p>${p.story}</p>
    <h3>弱いのは、こんな瞬間</h3><p>${p.trigger}</p>
    <h3>今夜、言ってみるなら</h3><blockquote>「${p.line}」</blockquote>
    <small>好みはその日次第。相手の気持ちも、言葉で確かめてください。</small>
  </section>
  ${scales()}
  <section class="pr">
    <div class="tag">PR ｜ 18歳以上限定</div>
    <h2>${p.name}に合う動画</h2>
    <p>このタイプの好みに合わせて、FANZAの作品を探せます。アフィリエイト広告を含みます。</p>
    <div id="recs" aria-live="polite"></div>
    <button type="button" id="load">18歳以上です。作品を見る</button>
    <small>押すと当サイトにタイプ番号と成人確認を送ります。回答は送りません。</small>
  </section>
  <div class="again"><button class="link edit">回答を見直す</button>
  ${outcome.ties.length ? '<button class="link" id="edit-tie">二択を見直す</button>' : ''}
  <button class="link restart">最初からやり直す</button></div></div>`, 'result')
  app.querySelector('#save').onclick = e => downloadCard(p, e.currentTarget)
  app.querySelector('#share').onclick = () => share(p)
  if (catalogEnabled) app.querySelector('#load').onclick = () => recommendations(activeId)
  else app.querySelector('.pr').remove()
  const editTie = app.querySelector('#edit-tie')
  if (editTie) editTie.onclick = tieBreak
  app.querySelector('.edit').onclick = quiz
  app.querySelector('.restart').onclick = home
}

function share(p) {
  const text = shareText(p)
  modal('シェアする内容', '<p class="preview"></p><div class="choices"><button class="cta" id="copy">文章をコピー</button><a id="post" target="_blank" rel="noopener noreferrer">Xで投稿画面を開く</a></div><small>回答の詳細や診断ページのURLは共有しません。</small>')
  content.querySelector('.preview').textContent = text
  content.querySelector('#post').href = 'https://twitter.com/intent/tweet?' + new URLSearchParams({text})
  const copy = content.querySelector('#copy')
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(text); copy.textContent = 'コピーしました' }
    catch {
      const area = document.createElement('textarea')
      area.readOnly = true
      area.value = text
      copy.replaceWith(area)
      area.select()
    }
  }
  if (navigator.share) {
    const button = document.createElement('button')
    button.textContent = 'ほかのアプリで共有'
    button.onclick = async () => {
      try { await navigator.share({text}) }
      catch (e) { if (e.name !== 'AbortError') button.textContent = '共有できません。コピーをお試しください' }
    }
    content.querySelector('.choices').prepend(button)
  }
}
async function downloadCard(p, button) {
  button.disabled = true
  try {
    const { renderCard } = await import('./share.js?v=3')
    const blob = await renderCard(p)
    if (!button.isConnected) return
    if (imageUrl) URL.revokeObjectURL(imageUrl)
    imageUrl = URL.createObjectURL(blob)
    modal('画像を保存', '<img class="card-preview" alt="シェア用の結果画像"><a class="cta" download="yoruneko.png">PNGをダウンロード</a><small>スマホでは画像を長押しして保存することもできます。</small>')
    content.querySelector('img').src = imageUrl
    content.querySelector('a').href = imageUrl
  } catch { modal('画像を作れませんでした', '<p>「シェアする」から文章をコピーできます。</p>') }
  finally { button.disabled = false }
}
async function recommendations(id) {
  const load = app.querySelector('#load')
  const area = app.querySelector('#recs')
  const current = new AbortController()
  controller = current
  const signal = controller.signal
  load.disabled = true
  area.textContent = '作品を探しています…'
  const timer = setTimeout(() => current.abort(), 9500)
  try {
    const response = await fetch('/api/recommend', {
      method:'POST', headers:{'Content-Type':'application/json'},
      credentials:'omit', cache:'no-store', referrerPolicy:'strict-origin', signal,
      body:JSON.stringify({id, adult:true})
    })
    if (response.status === 503 || response.status === 404) {
      area.textContent = '作品紹介は現在準備中です。'
      load.hidden = true
      return
    }
    if (!response.ok) throw new Error()
    const {items} = await response.json()
    if (!Array.isArray(items)) throw new Error()
    area.replaceChildren()
    for (const item of items.slice(0,3)) {
      const link = document.createElement('a')
      const url = new URL(item.url)
      if (url.protocol !== 'https:' || url.username || url.password || url.port ||
          !['al.dmm.co.jp','al.fanza.co.jp'].includes(url.hostname) || typeof item.title !== 'string' || !item.title) continue
      link.rel = 'sponsored nofollow noopener noreferrer'
      link.target = '_blank'
      link.href = item.url
      link.textContent = item.title + ''
      area.append(link)
    }
    if (!area.childElementCount) area.textContent = '今は条件に合う作品がありません。'
    else {
      const credit = document.createElement('small')
      credit.textContent = '作品情報提供：DMM Webサービス ／ FANZA（外部サイト）'
      area.append(credit)
    }
    load.hidden = true
  } catch {
    if (!area.isConnected) return
    area.textContent = '作品を取得できませんでした。少し待ってからお試しください。'
    load.disabled = false
    load.textContent = 'もう一度探す'
  } finally { clearTimeout(timer) }
}
window.addEventListener('pageshow', e => { if (e.persisted) { dialog.close(); home() } })
home()
