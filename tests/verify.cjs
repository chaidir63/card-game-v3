const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname,'..');
const logicFiles=['rng','cards-data','keywords','combos','opponents','state'];
let passed=0;
function context(files=logicFiles,options={}) {
  const storage=new Map(),elements=new Map();
  const element=()=>({innerHTML:'',className:'',textContent:'',style:{setProperty(){}},append(){},remove(){},focus(){}});
  const sandbox={console,setTimeout:()=>0,clearTimeout(){},URLSearchParams,innerWidth:1440,innerHeight:900,location:{search:options.search||''},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)||null},document:{getElementById:id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id);},querySelectorAll:()=>[],querySelector:()=>null,createElement:element,addEventListener(){}},addEventListener(){}};
  sandbox.window=sandbox;
  const c=vm.createContext(sandbox);
  for(const file of files)vm.runInContext(fs.readFileSync(path.join(root,'game/js/'+file+'.js'),'utf8'),c,{filename:file+'.js'});
  return {run:code=>vm.runInContext(code,c),elements};
}
function test(name,fn) {try{fn();passed++;console.log('PASS '+name);}catch(error){console.error('FAIL '+name);throw error;}}
if(require.main===module) {
const {run}=context();
run("var s=createRun('unit'); function ready(ids){s=createRun('unit');s.hand=ids.map((id,i)=>makeCard(id,100+i));s.rivalHP=999;s.rivalMaxHP=999;s.rivalShield=0;s.energy=50;s.relics=[];return s;}");
test('64 unique cards, four shaped suits, six real keywords and tools',()=>{assert.equal(run('CARD_POOL.length'),64);assert.equal(run('new Set(CARD_POOL.map(c=>c.id)).size'),64);assert.equal(run('Object.keys(SUITS).every(s=>CARD_POOL.filter(c=>c.suit===s).length===16)'),true);assert.equal(run('new Set(CARD_POOL.flatMap(c=>c.keywords)).size'),6);assert.equal(run("CARD_POOL.filter(c=>c.type==='TOOL').length"),12);});
test('seeded shuffles and state transitions reproduce exactly',()=>{assert.equal(run("JSON.stringify(createRun('repeat'))===JSON.stringify(createRun('repeat'))"),true);assert.equal(run("JSON.stringify(createRun('a').deck)!==JSON.stringify(createRun('b').deck)"),true);});
test('unaffordable cards leave state untouched',()=>{run("ready(['parcel-2']);s.energy=0;var before=JSON.stringify(s);var result=playCard(s,0)");assert.ok(run('result.error'));assert.equal(run('JSON.stringify(s)===before'),true);});
test('same-suit chain and keyword duet stack on one card',()=>{run("ready(['lantern-0','lantern-0']);playCard(s,0);var result=playCard(s,0)");assert.equal(run('result.damage'),10);assert.equal(run('result.combo.length'),2);assert.equal(run('s.lastChain'),3);});
test('all four suits complete a parade once per turn',()=>{run("ready(['lantern-2','kite-2','parcel-2','moon-2','lantern-2']);for(var n=0;n<4;n++)playCard(s,0)");assert.equal(run('s.combo.parade'),true);assert.equal(run('s.stats.parades'),1);run('playCard(s,0)');assert.equal(run('s.stats.parades'),1);});
test('ECHO copies the previous chain, including across turns',()=>{run("ready(['lantern-1','lantern-5','moon-3']);playCard(s,0);playCard(s,0);var result=playCard(s,0)");assert.equal(run('result.damage'),5);assert.equal(run('s.lastChain'),3);});
test('PIERCE bypasses armor without consuming it',()=>{run("ready(['parcel-2']);s.rivalShield=20;var result=playCard(s,0)");assert.equal(run('result.damage'),7);assert.equal(run('s.rivalShield'),20);});
test('ordinary deliveries spend rival armor first',()=>{run("ready(['lantern-0']);s.rivalShield=2;var result=playCard(s,0)");assert.equal(run('result.damage'),1);assert.equal(run('s.rivalShield'),0);});
test('SHIELD protects only its selected lane',()=>{run("ready(['lantern-1']);s.lanes.forEach(l=>l.intents=[{type:'attack',value:5,cancelled:false}]);s.selectedLane=1;playCard(s,0);var damage=resolveOpponentIntents(s)");assert.equal(run('damage'),10);assert.equal(run('s.lanes[1].shield'),1);});
test('STUN cancels exactly one boss intent in the selected lane',()=>{run("s=createRun('boss');s.stop=16;startStop(s);s.hand=[makeCard('moon-4',90)];s.selectedLane=2;playCard(s,0)");assert.equal(run('s.lanes[2].intents.filter(i=>i.cancelled).length'),1);assert.equal(run('s.lanes[0].intents.some(i=>i.cancelled)'),false);assert.equal(run('s.rivalHand.length'),6);});
test('intent banners expose a dangerous incoming damage forecast',()=>{run("s=createRun('forecast');s.lanes.forEach(l=>l.intents=[]);s.lanes[0].intents=[{type:'attack',value:8,cancelled:false}];s.lanes[1].intents=[{type:'attack',value:5,cancelled:false},{type:'attack',value:4,cancelled:true}];s.lanes[2].shield=3;s.lanes[2].intents=[{type:'attack',value:7,cancelled:false}];");assert.equal(run('incomingDamage(s)'),17);assert.equal(run('incomingDamage(s,2)'),4);});
test('aimed boss intent is the one STUN cancels',()=>{run("s=createRun('aim');s.stop=16;startStop(s);s.selectedLane=1;s.selectedIntent=1;s.lanes[1].intents=[{type:'attack',value:7,cancelled:false},{type:'tax',value:1,cancelled:false}];s.hand=[makeCard('moon-4',91)];playCard(s,0)");assert.equal(run('s.lanes[1].intents[0].cancelled'),false);assert.equal(run('s.lanes[1].intents[1].cancelled'),true);});
test('REFUND returns energy after cost and pays a tax once',()=>{run("ready(['kite-5']);s.energy=2;s.nextTax=1;playCard(s,0)");assert.equal(run('s.energy'),2);assert.equal(run('s.nextTax'),0);});
test('DRAW caps hands at seven; empty decks reshuffle discarded cards',()=>{run("s=createRun('draw');drawCards(s,30)");assert.equal(run('s.hand.length'),7);run("s.hand=[];s.deck=[];s.discard=[makeCard('moon-0',80)];drawCards(s,2)");assert.equal(run('s.hand.length'),1);assert.equal(run('s.discard.length'),0);});
test('tool installation boosts future cards of the same suit',()=>{run("ready(['kite-13','kite-5']);playCard(s,0);var result=playCard(s,0)");assert.equal(run('s.tools.kite'),1);assert.equal(run('result.damage'),5);});
test('SEIZE reduces the next draw and cannot be a cosmetic discard',()=>{run("s=createRun('seize');s.lanes.forEach(l=>l.intents=[]);s.lanes[0].intents=[{type:'steal',value:1,cancelled:false}];endTurn(s)");assert.equal(run('s.hand.length'),4);assert.equal(run('s.nextSeize'),0);});
test('upgrades persist with power and REFUND; a third-stop relic persists',()=>{run("s=createRun('reward');s.stop=3;completeStop(s);s.upgradeMode=true;var old=s.collection[0].power;chooseReward(s,0)");assert.equal(run('s.collection[0].power'),run('old+2'));assert.equal(run('s.collection[0].upgrade'),1);assert.equal(run("s.collection[0].keywords.includes('REFUND')"),true);assert.equal(run("hasRelic(s,'thermos')"),true);assert.equal(run('s.stop'),4);assert.equal(run('s.maxEnergy'),6);assert.equal(run('s.screen'),'table');});
test('card rewards add one card and advance the route',()=>{run("s=createRun('reward2');completeStop(s);chooseReward(s,1)");assert.equal(run('s.collection.length'),17);assert.equal(run('s.stop'),2);});
test('story victory is reachable through actual card play',()=>{run("s=createRun('win');s.stop=16;startStop(s);s.rivalHP=1;s.rivalShield=0;s.hand=[makeCard('parcel-2',99)];playCard(s,0)");assert.equal(run('s.screen'),'win');});
test('defeat is reachable through actual inspector resolution',()=>{run("s=createRun('loss');s.hp=1;s.lanes.forEach(l=>l.intents=[{type:'attack',value:10,cancelled:false}]);endTurn(s)");assert.equal(run('s.screen'),'loss');assert.equal(run('s.hp'),0);});
test('endless passes stop 16 and scales rival life upward',()=>{run("s=createRun('endless','endless');s.stop=16;startStop(s);var bossLife=s.rivalMaxHP;completeStop(s);chooseReward(s,0)");assert.equal(run('s.screen'),'table');assert.equal(run('s.stop'),17);assert.ok(run('s.rivalMaxHP>bossLife'));});
test('save/load restores sets and the exact RNG continuation',()=>{run("s=createRun('save');playCard(s,0);saveRun(s);var loaded=loadRun()");assert.equal(run('loaded.combo.suits instanceof Set'),true);assert.equal(run('loaded.rng.next()'),run('s.rng.next()'));assert.equal(run('loaded.collection.length'),16);});
const scripts=fs.readFileSync(path.join(root,'game/index.html'),'utf8').matchAll(/src="js\/(.+?)\.js"/g);
const allFiles=[...scripts].map(x=>x[1]);
for(const screen of ['', 'title','reward','win','loss','table&stop=16'])test('complete application boots '+(screen||'default cold open'),()=>{const c=context(allFiles,{search:screen?'?screen='+screen:''});const html=c.elements.get('app').innerHTML;assert.ok(html.length>2000);assert.equal(html.includes('undefined'),false);if(screen==='win')assert.ok(html.includes('DELIVERED!'));if(screen==='loss')assert.ok(html.includes('RETURN TO'));if(screen==='title'){assert.ok(html.includes('ENDLESS CHALLENGE'));assert.ok(html.includes('Expert'));}if(!screen){assert.equal(c.run('gameState.hand.length'),5);assert.equal(c.run('gameState.combo.streak'),2);assert.equal(c.run('gameState.energy'),3);assert.ok(html.includes('RIVAL HAND'));}if(screen.includes('stop=16'))assert.equal((html.match(/class="intent intent-/g)||[]).length,6);});
test('all UI assets are relative existing files with no remote links',()=>{const html=fs.readFileSync(path.join(root,'game/index.html'),'utf8');for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)){assert.ok(!m[1].includes('://'));assert.ok(fs.existsSync(path.join(root,'game',m[1])));}assert.ok(!fs.readFileSync(path.join(root,'game/js/state.js'),'utf8').includes('Math.random'));});
console.log('\n'+passed+' verification groups passed. No screenshots taken.');

}
module.exports={context};
