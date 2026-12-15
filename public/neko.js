// Original vector artwork. All colors and geometry are local, also used on the share card.
const ink = '#201b26', cream = '#fff6e6'
const palettes = [
  ['#d94148','#fff6e6','#ed7c6c'], ['#ed754d','#29232e','#c68888'],
  ['#e97891','#7e4334','#f5b58b'], ['#9ab8c7','#f6e2ae','#955454'],
  ['#6b927a','#231f2a','#ffc075'], ['#b69ddc','#fff6e6','#9a718e'],
  ['#ffb768','#a6573e','#edabb2'], ['#bf434f','#292032','#fcce88'],
  ['#ef9b78','#fdf3e4','#8f574a'], ['#cc5e76','#272434','#c0afd8'],
  ['#86b7af','#e4aa6a','#b4513c'], ['#d65743','#ecd7bf','#855549'],
  ['#98a7d4','#543749','#eaa988'], ['#f1ba4f','#fff6e6','#e67c69'],
  ['#799f98','#fff6e6','#b0776e'], ['#f6a0a2','#251f31','#daa0a0']
]
function burst(x, y, size, fill) {
  return `<path transform="translate(${x} ${y}) scale(${size/20})" fill="${fill}" d="M0 -20 Q2 -2 16 0 Q2 2 0 20 Q-2 2 -16 0 Q-2 -2 0 -20"/>`
}
export function cat(id = -1) {
  const [heart, fur, accent] = palettes[id] || ['#ea4146', ink, '#fa9884']
  const pupil = id < 0 ? -4 : (id & 2 ? 4 : -3)
  const angle = id === -1 ? -8 : (id & 4 ? 9 : -6)
  const cheek = fur === ink || ['#29232e','#231f2a','#272434','#292032','#251f31','#543749'].includes(fur) ? cream : ink
  const eye = (x, dir, blink = false) => blink ?
    `<path d="M${x-16} 125q15 -16 32 0" fill="none" stroke="${cheek}" stroke-linecap="round" stroke-width="5"/>` :
    `<g transform="translate(${x} 121) rotate(${dir*9})">
      <ellipse rx="21" ry="24" fill="${cream}" stroke="${ink}" stroke-width="3.2"/>
      <ellipse cx="${pupil}" rx="10" ry="19.5" fill="${ink}"/>
      <circle cx="${pupil+3}" cy="-8" r="3" fill="${cream}"/>
    </g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 305" fill="none" aria-hidden="true" focusable="false">
    <g transform="translate(-2 -1)">
      <path fill="${heart}" d="M187 288C151 261 54 191 47 123 39 49 122 24 187 90 227 -2 339 9 350 90 363 176 242 264 187 288Z"/>
      <path d="M194 270Q89 196 71 149M229 249Q285 201 314 159" stroke="${cream}" stroke-opacity=".65" stroke-width="1.8" stroke-dasharray="1.3 4"/>
      ${burst(32,67,16,ink)}${burst(353,190,23,ink)}${burst(76,231,13,heart)}${burst(299,245,13,heart)}
      ${burst(320,81,16,cream)}${burst(79,124,11,cream)}
      <circle cx="91" cy="42" r="4" fill="${heart}"/><circle cx="362" cy="157" r="3.5" fill="${heart}"/>
      <path d="M167 224C120 248 61 233 51 198 43 167 20 181 26 196" stroke="${ink}" stroke-width="23" stroke-linecap="round"/>
      <path d="M167 224C120 248 61 233 51 198 43 167 20 181 26 196" stroke="${fur}" stroke-width="16" stroke-linecap="round"/>
      <path d="M120 217Q114 227 118 236M98 213Q92 222 94 232M80 206Q72 212 73 223" stroke="${accent}" stroke-width="6"/>
      <path d="M119 220Q104 190 145 149L253 144Q302 185 268 218Q214 251 119 220Z" fill="${fur}" stroke="${ink}" stroke-width="4"/>
      <g transform="rotate(${angle} 194 136)">
        <path d="M109 112Q93 59 99 23Q102 10 114 16L163 53Q190 44 223 54L277 17Q287 10 289 25Q296 63 282 105C305 168 250 195 196 195S86 173 109 112Z" fill="${fur}" stroke="${ink}" stroke-width="4.8" stroke-linejoin="round"/>
        <path d="M114 81L109 31 145 60Q126 65 114 81ZM248 61L278 32 274 81Q267 67 248 61" fill="${accent}"/>
        <path d="M176 56l7 22 4-23m6 0 5 25 7-24m4 1 3 20 7-19" fill="${accent}" opacity=".75"/>
        ${id >= 0 && (id & 2) ? `<path d="M119 107C139 82 178 82 191 103Q202 87 219 87Q255 85 270 107Q263 156 229 155L191 139L164 155Q129 156 119 107Z" fill="${accent}" opacity=".78"/>` : ''}
        ${eye(161,-1)}${eye(226,1,id>=0 && (id&1))}
        <path d="M186 144Q194 141 202 144L195 152Q193 154 186 144Z" fill="${accent}" stroke="${ink}" stroke-width="1.6"/>
        <path d="M178 155Q186 165 194 152Q201 165 210 155" stroke="${cheek}" stroke-width="2.6" stroke-linecap="round"/>
        <g stroke="${accent}" stroke-linecap="round" stroke-width="2.2"><path d="M131 144l-4 8m11-7-4 9m119-9-4 8m12-9-4 9"/></g>
        <g stroke="${ink}" stroke-width="3.4" stroke-linecap="round"><path d="M114 143L65 134M116 154L63 158M121 164L83 180M272 140L324 125M275 151L328 148M270 163L313 174"/></g>
        <path d="M115 143l17 3m-17 8 18-2m139-12-12 3m11 8-13 1" stroke="${cheek}" stroke-width="1.8"/>
        ${id>=0 && (id&8) ? `<g transform="translate(256 77) rotate(20)" fill="${heart}" stroke="${ink}" stroke-width="3"><path d="M0 0Q-30 -31 -27 6Q-23 26 0 6Q27 32 30 0Q29 -25 0 0Z"/><circle r="7"/></g>` : ''}
      </g>
      <path d="M120 219Q203 243 274 213L251 246Q218 276 187 288Z" fill="${heart}"/>
      <path d="M105 215Q181 246 285 213" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
      ${[133,250].map((x,i)=>`<g transform="translate(${x} ${i ? 216 : 219}) rotate(${i?-10:12})"><path d="M-23 8C-24 -27 24 -27 24 8C22 27 15 27 7 26Q0 33 -8 26Q-23 29 -23 8Z" fill="${fur}" stroke="${ink}" stroke-width="4"/><path d="M-8 26v-11m16 10V15" stroke="${cheek}" stroke-width="2.5" stroke-linecap="round"/></g>`).join('')}
      <path d="M188 252C175 240 168 251 188 265C208 251 201 239 188 252Z" fill="${cream}"/>
      ${id===-1 ? `<path d="M305 43C292 27 301 16 312 24C311 9 333 8 327 24Q322 36 305 43Z" fill="${ink}"/>` : ''}
    </g></svg>`
}
