const assert = require('node:assert/strict');
const {context} = require('./verify.cjs');
const {run} = context();
run(`
function cloneRun(s) {
  const c = {...s, hand:[...s.hand], deck:[...s.deck], discard:[...s.discard], exhaust:[...s.exhaust],
    events:[...s.events], stats:{...s.stats}, tools:{...s.tools},
    lanes:s.lanes.map(l=>({...l, played:[...l.played], intents:l.intents.map(i=>({...i}))})),
    combo:{...s.combo, suits:new Set(s.combo.suits), keywords:{...s.combo.keywords}}, rng:new SeededRandom(s.seed)};
  c.rng.value=s.rng.value;
  return c;
}
function threat(s) {
  return s.lanes.reduce((sum,l)=>sum+Math.max(0,l.intents.filter(i=>!i.cancelled&&i.type==='attack').reduce((n,i)=>n+i.value,0)-l.shield)
    +l.intents.filter(i=>!i.cancelled&&i.type==='steal').length*3+l.intents.filter(i=>!i.cancelled&&i.type==='tax').length*2,0);
}
function simulate(seed,difficulty,policy='tactical') {
  const s=createRun(seed,'story',difficulty);
  let actions=0,low=s.hp;
  while(!['win','loss'].includes(s.screen)&&actions++<1200) {
    if(s.screen==='reward') {
      // Both policies improve the same compact deck, isolating combat decisions.
      s.upgradeMode=s.collection.some(c=>!c.upgrade);
      chooseReward(s,0);
      continue;
    }
    let best=null,bestScore=-Infinity;
    const base=threat(s);
    for(let i=0;i<s.hand.length;i++) {
      if(cardCost(s,s.hand[i])>s.energy)continue;
      for(let lane=0;lane<(policy==='rush'?1:3);lane++) {
        const c=cloneRun(s);c.selectedLane=lane;
        const result=playCard(c,i);
        const score=(c.screen==='reward'||c.screen==='win'?1000:0)+result.damage
          +(base-threat(c))*(policy==='rush'?0:1.3)+(c.energy-s.energy)*.9+(c.hand.length-s.hand.length+1)*1.4;
        if(score>bestScore){bestScore=score;best={i,lane};}
      }
    }
    if(best){s.selectedLane=best.lane;playCard(s,best.i);}else endTurn(s);
    low=Math.min(low,s.hp);
  }
  return {seed,result:s.screen,stop:s.stop,life:s.hp,low,actions,combos:s.stats.combos};
}
`);
const count=Number(process.env.SIM_SEEDS||100);
const report=[];
for(const difficulty of ['Gentle','Standard','Expert']) {
  for(const policy of ['tactical','rush']) {
    const results=Array.from({length:count},(_,i)=>run(`simulate('audit-${i}',${JSON.stringify(difficulty)},${JSON.stringify(policy)})`));
    assert.ok(results.every(r=>['win','loss'].includes(r.result)),'Every simulated run must terminate');
    const wins=results.filter(r=>r.result==='win');
    const average=(items,key)=>items.length?Number((items.reduce((sum,r)=>sum+r[key],0)/items.length).toFixed(1)):0;
    const row={difficulty,policy,runs:count,wins:wins.length,losses:count-wins.length,winLife:average(wins,'life'),lowestLife:average(wins,'low'),meanStop:average(results,'stop')};
    report.push(row);console.log(JSON.stringify(row));
  }
}
if(count>=100) {
  const standard=report.find(r=>r.difficulty==='Standard'&&r.policy==='tactical');
  const expert=report.find(r=>r.difficulty==='Expert'&&r.policy==='tactical');
  const rush=report.find(r=>r.difficulty==='Standard'&&r.policy==='rush');
  assert.ok(standard.wins>=count*.4&&standard.wins<count*.95,'Standard needs achievable wins and real losses');
  assert.ok(expert.wins>=count*.2&&expert.wins<=standard.wins,'Expert should be demanding but achievable');
  assert.ok(standard.wins>rush.wins,'Reading and countering intents should improve outcomes');
}
