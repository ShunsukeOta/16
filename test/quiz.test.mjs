import {test} from 'node:test'
import assert from 'node:assert/strict'
import {questions, profiles, labels, axes, score, max, shareText} from '../public/quiz.js'
import {cat} from '../public/neko.js'

test('24 distinct prompts split evenly into four axes with three reverse keys each', () => {
  assert.equal(questions.length, 24)
  assert.equal(new Set(questions.map(q=>q[2])).size, 24)
  assert.equal(axes.length, 4)
  assert.equal(labels.length, 5)
  for(let offset=0;offset<24;offset+=4) {
    assert.deepEqual(questions.slice(offset,offset+4).map(q=>q[0]).sort(), [0,1,2,3])
  }
  axes.forEach((_,i)=>{
    const keys = questions.filter(q=>q[0]===i).map(q=>q[1]).sort()
    assert.deepEqual(keys, [-1,-1,-1,1,1,1])
  })
})

test('all 16 profiles, hooks and illustrations are unique and reachable', () => {
  assert.equal(profiles.length, 16)
  for(const key of ['name','hook','story','trigger','line']) {
    assert.equal(new Set(profiles.map(p=>p[key])).size, 16)
  }
  assert.equal(new Set(profiles.map(p=>cat(p.id))).size,16)
  profiles.forEach(profile=>{
    const signs = profile.id.toString(2).padStart(4,'0').split('').map(n=>n==='1'?1:-1)
    for(const intensity of [1,2]) {
      const {matches, totals}=score(questions.map(([i,sign])=>signs[i]*sign*intensity))
      assert.deepEqual(totals,signs.map(sign=>sign*intensity*max/2))
      assert.deepEqual(matches,[profile])
    }
  })
})

test('neutral and uniform acquiescence stay undecided; mixed ties retain all candidates', () => {
  for(let vote=-2;vote<=2;vote++){
    const result=score(Array(24).fill(vote))
    assert.deepEqual(result.totals,[0,0,0,0])
    assert.equal(result.matches.length,16)
  }
  const mixed = score(questions.map(([i,sign])=>i%2?sign:0))
  assert.deepEqual(mixed.matches.map(p=>p.id), [5,7,13,15])
})

test('one step either side of zero on each question respects its axis and orientation', () => {
  questions.forEach(([axis,key], i)=>{
    for (const n of [-1,1]) {
      const answers=Array(24).fill(0)
      answers[i]=n
      const result=score(answers)
      assert.deepEqual(result.totals, axes.map((_,j)=>j===axis?n*key:0))
      assert.equal(result.matches.length,8)
      assert.ok(result.matches.every(p=>Boolean(p.id&(8>>axis))===(n*key>0)))
    }
  })
})

test('refuse incomplete, sparse and invalid data; no input mutation', () => {
  for (const value of [undefined, NaN, 3, -3, .5, true, '1', null]) {
    assert.throws(()=>score([...Array(23).fill(0),value]))
  }
  assert.throws(()=>score(Array(24)))
  assert.throws(()=>score(Array(23).fill(0)))
  assert.throws(()=>score(Array(25).fill(0)))
  assert.doesNotThrow(()=>score(Object.freeze(Array(24).fill(1))))
})

test('public copies contain no private reading or referrals', () => {
  for(const p of profiles){
    const text = shareText(p)
    assert.ok(text.includes(p.name) && text.includes(p.hook))
    assert.doesNotMatch(text,/fanza|affiliate|https?:|PR/i)
    for(const key of ['story','trigger','line']) assert.ok(!text.includes(p[key]))
  }
})

test('all 81 axis sign patterns produce exactly the compatible profiles', () => {
  for (let k=0;k<81;k++) {
    const signs = k.toString(3).padStart(4,'0').split('').map(n=>Number(n)-1)
    const {matches}=score(questions.map(([i,key])=>signs[i]*key))
    assert.equal(matches.length,2**signs.filter(n=>n===0).length)
    for (const {id} of matches) {
      const bits = id.toString(2).padStart(4,'0')
      signs.forEach((sign,i)=>{if(sign!==0) assert.equal(sign,bits[i]==='1'?1:-1)})
    }
  }
})

test('16 distinct letter codes, magnitude cutoff, candidate labels, share privacy', () => {
  assert.equal(new Set(profiles.map(p=>p.prefix)).size,16)
  assert.equal(profiles[14].prefix,'INSD')
  assert.equal(profiles[0].prefix,'RFWD')
  for(const p of profiles){
    assert.match(p.prefix,/^[RI][FN][WS][DT]$/)
    const votes=questions.map(([axis,sign])=>p.id & (8>>axis) ? sign : -sign)
    assert.equal(score(votes).suffix,'A')
    votes[0]=0
    assert.equal(score(votes).suffix,'B')
    for(const suffix of ['A','B']){
      const text=shareText(p,suffix)
      assert.ok(text.includes(p.prefix+'-'+suffix))
      assert.doesNotMatch(text,/https?:|FANZA|広告|Q[0-9]+|%|やや|軸|点数/)
    }
  }
  const ties=score(questions.map(([i,d])=>i===0?0:d*2))
  assert.equal(ties.suffix,'')
  assert.equal(score(Array(24).fill(0)).suffix,'')
  assert.match(shareText(ties.matches[0],ties.suffix),/候補/)
  assert.doesNotMatch(shareText(ties.matches[0],ties.suffix),/-[AB]/)
})
