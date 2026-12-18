function createRun(seed = 'sunrise-16', mode = 'story', difficulty = 'Standard') {
  const state = {seed,mode,difficulty,rng:new SeededRandom(seed),screen:'table',stop:1,turn:1,hp:40,maxHP:40,energy:5,maxEnergy:5,selectedLane:0,
    deck:[],hand:[],discard:[],exhaust:[],collection:[],relics:['sunpin'],stamps:0,score:0,serial:0,nextTax:0,nextSeize:0,tools:{},lastChain:0,combo:freshCombo(),lastCombo:'Every delivery starts something.',
    events:[],stats:{cards:0,combos:0,parades:0,damage:0},reward:[],upgradeMode:false};
  const ids = ['lantern-0','lantern-1','kite-5','parcel-2','moon-4','lantern-3','kite-0','kite-1','parcel-0','parcel-5','moon-1','moon-3','lantern-5','moon-0','parcel-4','kite-2'];
  state.collection = ids.map(id => makeCard(id,++state.serial));
  startStop(state,true); return state;
}
function hasRelic(state,id) { return state.relics.includes(id); }
function recordEvent(state,message) { state.events.unshift(message); state.events = state.events.slice(0,5); }
function drawCards(state,count) {
  for (let n=0;n<count;n++) {
    if (state.hand.length>=7) break;
    if (!state.deck.length && state.discard.length) { state.deck = state.rng.shuffle(state.discard); state.discard=[]; }
    if (state.deck.length) state.hand.push(state.deck.shift());
  }
}
function startStop(state,opening = false) {
  state.screen='table'; state.turn=1; state.selectedLane=0; state.selectedIntent=0; state.nextTax=0; state.nextSeize=0; state.tools={}; state.lastChain=0; state.combo=freshCombo();
  state.maxEnergy = 5 + (hasRelic(state,'thermos')?1:0); state.energy=state.maxEnergy;
  state.opponent=opponentForStop(state.stop);
  const modifier = state.difficulty==='Gentle'?0.8:state.difficulty==='Expert'?1.14:1.1;
  state.rivalMaxHP=Math.round((34+state.stop*5.25+(state.stop>=16?16+(state.stop-16)*2:0))*modifier);
  state.rivalHP=state.rivalMaxHP; state.rivalShield=state.opponent.armor;
  if (hasRelic(state,'patch')) state.hp=Math.min(state.maxHP,state.hp+2);
  state.deck=state.rng.shuffle(state.collection.map(c => ({...c,keywords:[...c.keywords]}))); state.hand=[];state.discard=[];state.exhaust=[];
  if (opening) {
    const openingIDs=['lantern-0','lantern-1','parcel-2','moon-4','kite-5','lantern-3'];
    state.hand=openingIDs.map(id => {const index=state.deck.findIndex(c=>c.id===id);return state.deck.splice(index,1)[0];});
  } else drawCards(state,5+(hasRelic(state,'satchel')?1:0));
  planOpponentIntents(state); recordEvent(state,'Stop '+state.stop+': '+state.opponent.name+'. Pick a lane, then deliver a card.');
}
function cardCost(state,card) { return card.cost + state.nextTax; }
function playCard(state,index) {
  if (state.screen!=='table') return {error:'Finish this stop before delivering.'};
  const card = state.hand[index];
  if (!card) return {error:'No card in that slot. Try another number.'};
  const cost = cardCost(state,card);
  if (state.energy<cost) return {error:card.name+' needs '+cost+' energy. You have '+state.energy+'.',index};
  state.energy-=cost;state.nextTax=0;state.hand.splice(index,1);
  const lane=state.lanes[state.selectedLane];
  const echo=applyKeywords(state,card,state.selectedLane);
  const combo=calculateCombos(state,card);
  const firstBonus=state.lanes.every(l=>!l.played.length) && hasRelic(state,'sunpin')?1:0;
  let damage=card.power+echo+combo.damage+firstBonus+(state.tools[card.suit]||0);
  if (card.type==='TOOL') {state.tools[card.suit]=(state.tools[card.suit]||0)+1;recordEvent(state,card.name+' installed: +1 '+SUITS[card.suit].name+' power this stop.');}
  if (!card.keywords.includes('PIERCE')) {const blocked=Math.min(state.rivalShield,damage);state.rivalShield-=blocked;damage-=blocked;}
  state.rivalHP=Math.max(0,state.rivalHP-damage);state.stats.damage+=damage;state.stats.cards++;state.score+=damage*10;
  lane.played.push(card);state.discard.push(card);
  recordEvent(state,card.name+': '+damage+' delivered'+(echo?' · ECHO +'+echo:'')+(combo.events.length?' · '+combo.events.join(' / '):''));
  if (state.rivalHP<=0) completeStop(state);
  return {card,damage,combo:combo.events,lane:state.selectedLane};
}
function endTurn(state) {
  if (state.screen!=='table') return {};
  const damage=resolveOpponentIntents(state);
  if (state.hp<=0) {state.screen='loss';return {damage,ended:true};}
  state.discard.push(...state.hand);state.hand=[];state.turn++;state.energy=state.maxEnergy;state.combo=freshCombo();
  drawCards(state,Math.max(1,5+(hasRelic(state,'satchel')?1:0)-state.nextSeize));state.nextSeize=0;planOpponentIntents(state);return {damage};
}
function completeStop(state) {
  state.stamps++;state.score+=100*state.stop;state.hp=Math.min(state.maxHP,state.hp+3);
  if (state.stop>=16 && state.mode==='story') {state.screen='win';return;}
  state.screen='reward';state.upgradeMode=false;
  state.reward=state.rng.shuffle(CARD_POOL).slice(0,3).map(c=>({...c,keywords:[...c.keywords]}));
  state.pendingRelic=state.stop%3===0?RELICS.find(r=>!state.relics.includes(r.id))?.id:null;
}
function chooseReward(state,index) {
  if (state.screen!=='reward') return;
  if (state.upgradeMode) {
    const card=state.collection.filter(c=>!c.upgrade)[index];if (!card) return;
    card.upgrade=1;card.power+=2;card.name+=' +';
    if (!card.keywords.includes('REFUND')) card.keywords.push('REFUND');
  } else {
    const card=state.reward[index];if (!card) return;
    state.collection.push({...card,keywords:[...card.keywords],uid:++state.serial});
  }
  if (state.pendingRelic) state.relics.push(state.pendingRelic);
  state.pendingRelic=null;state.stop++;startStop(state);
}
function getHint(state) {
  const affordable=state.hand.map((c,i)=>({c,i})).filter(({c})=>cardCost(state,c)<=state.energy);
  if (!affordable.length) return 'No affordable deliveries. End your turn [Enter] to refill energy and draw 5.';
  const threat=state.lanes.reduce((best,l,i)=>{const value=l.intents.filter(x=>!x.cancelled&&x.type==='attack').reduce((n,x)=>n+x.value,0)-l.shield;return value>best.value?{i,value}:best;},{i:0,value:0});
  const defense=affordable.find(({c})=>c.keywords.includes('STUN')||c.keywords.includes('SHIELD'));
  const chain=affordable.find(({c})=>c.suit===state.combo.lastSuit);
  const pick=threat.value>=5&&defense?defense:chain||affordable.find(({c})=>c.keywords.includes('REFUND'))||affordable[0];
  return 'Try ['+(pick.i+1)+'] '+pick.c.name+(pick===defense?' in '+LANE_NAMES[threat.i]:'')+'. '+(pick===defense?'Counter the inspection before it hits.':pick===chain?'Keep the suit chain going for bonus damage.':'Set up a keyword duet or a four-suit parade.');
}
function saveRun(state) {
  try {localStorage.setItem('sunrise-parcel-run',JSON.stringify({...state,rngValue:state.rng.value,combo:{...state.combo,suits:[...state.combo.suits]}}));} catch {}
}
function loadRun() {
  try {const s=JSON.parse(localStorage.getItem('sunrise-parcel-run'));if(!s||!s.collection?.length||!s.lanes)return null;s.rng=new SeededRandom(s.seed);s.rng.value=s.rngValue;s.combo.suits=new Set(s.combo.suits);return s;} catch {return null;}
}
