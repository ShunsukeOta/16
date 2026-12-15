import {test} from 'node:test'
import assert from 'node:assert/strict'
import {questions, profiles, labels, axes, tieQuestions, score, max, shareText} from '../public/quiz.js'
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
      const {profile: actual, totals, ties}=score(questions.map(([i,sign])=>signs[i]*sign*intensity))
      assert.deepEqual(totals,signs.map(sign=>sign*intensity*max/2))
      assert.equal(actual,profile)
      assert.deepEqual(ties,[])
    }
  })
})

test('neutral and uniform acquiescence stay undecided; mixed ties only request choices on tied axes', () => {
  for(let vote=-2;vote<=2;vote++){
    const result=score(Array(24).fill(vote))
    assert.deepEqual(result.totals,[0,0,0,0])
    assert.equal(result.profile,null)
    assert.deepEqual(result.pending,[0,1,2,3])
  }
  const mixed = score(questions.map(([i,sign])=>i%2?sign:0))
  assert.deepEqual(mixed.pending,[0,2])
  assert.deepEqual(tieQuestions.map(q=>q.length),[3,3,3,3])
})

test('one step either side of zero on each question respects its axis and orientation', () => {
  questions.forEach(([axis,key], i)=>{
    for (const n of [-1,1]) {
      const answers=Array(24).fill(0)
      answers[i]=n
      const result=score(answers)
      assert.deepEqual(result.totals, axes.map((_,j)=>j===axis?n*key:0))
      assert.equal(result.pending.length,3)
      assert.ok(!result.pending.includes(axis))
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


test('all 81 axis patterns and every possible set of two-way picks yield exactly one compatible code', () => {
  let cases=0
  for (let k=0;k<81;k++) {
    const signs = k.toString(3).padStart(4,'0').split('').map(n=>Number(n)-1)
    const votes = questions.map(([i,key])=>signs[i]*key)
    const ties=signs.flatMap((n,i)=>n===0?[i]:[])
    assert.deepEqual(score(votes).pending,ties)
    assert.equal(Boolean(score(votes).profile),ties.length===0)
    for(let j=0;j<2**ties.length;j++){
      const picks = []
      ties.forEach((i,b)=>{picks[i]=j&(1<<b)?1:-1})
      const {profile,pending,totals}=score(votes,Object.freeze(picks))
      assert.deepEqual(pending,[])
      assert.deepEqual(totals,signs.map(n=>n*6))
      assert.equal(profile.id, signs.reduce((sum,n,i)=>sum+((n||picks[i])>0?8>>i:0),0))
      cases++
    }
  }
  assert.equal(cases,256)
})
test('all-neutral and decisively signed answers use the same fixed code', () => {
  assert.equal(new Set(profiles.map(p=>p.code)).size,16)
  assert.equal(profiles[14].code,'INSD')
  assert.equal(profiles[0].code,'RFWD')
  for(const p of profiles){
    assert.match(p.code,/^[RI][FN][WS][DT]$/)
    const picks=axes.map((_,i)=>p.id&(8>>i)?1:-1)
    assert.equal(score(Array(24).fill(0),picks).profile,p)
    assert.equal(score(questions.map(([i,sign])=>picks[i]*sign*2),picks.map(n=>-n)).profile,p)
    const text=shareText(p)
    assert.ok(text.includes(p.code+'「'))
    assert.doesNotMatch(text,/-[AB]|https?:|FANZA|広告|Q[0-9]+|%|軸|点数/)
  }
  assert.throws(()=>score(Array(24).fill(0),[0]))
})
