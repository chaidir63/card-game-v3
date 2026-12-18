const RIVALS = [
  {name:'Clerk Clement',role:'THE EARLY BIRD',animal:'bird',color:'#238e88',tag:'Predictable • steady attacks',armor:0},
  {name:'Warden Whisk',role:'ROOFTOP PATROL',animal:'cat',color:'#d26150',tag:'Fortifies • taxes energy',armor:4},
  {name:'Auditor Hoot',role:'NIGHT SHIFT',animal:'owl',color:'#7061a8',tag:'Disrupts • confiscates cards',armor:3},
  {name:'Inspector Nocturne',role:'BOSS • FINAL INSPECTION',animal:'boss',color:'#293d61',tag:'Double intents • relentless',armor:6}
];
const INTENTS = {
  attack:{name:'INSPECT',icon:'ϟ',hint:'SHIELD or STUN counters'},
  guard:{name:'FORTIFY',icon:'⬟',hint:'PIERCE ignores armor'},
  tax:{name:'TAX',icon:'◈',hint:'STUN or REFUND counters'},
  steal:{name:'SEIZE',icon:'✂',hint:'STUN saves your cards'},
  heal:{name:'RECOVER',icon:'✚',hint:'STUN stops recovery'}
};
const LANE_NAMES = ['SUNBRIDGE','RIBBON MARKET','MOONDOCK'];
function opponentForStop(stop) { return {...RIVALS[Math.min(3,Math.floor((Math.min(stop,16)-1)/5))]}; }
function planOpponentIntents(state) {
  const tier = Math.min(3,Math.floor((Math.min(state.stop,16)-1)/5));
  const support = tier===3?state.rng.shuffle(['guard','tax','steal','heal']):[];
  state.selectedIntent=0;
  state.lanes = LANE_NAMES.map((name,lane) => ({name,shield:0,played:[],intents:Array.from({length:tier===3?2:1},(_,index) => {
    const choices = tier===0?['attack','attack','guard']:tier===1?['attack','tax','guard']:['attack','steal','tax','heal'];
    const type = tier===3?(index===0?'attack':support[lane]):lane<2?'attack':state.rng.pick(choices);
    const pressure = Math.floor((state.stop-1)/3) + Math.floor(Math.max(0,state.turn-2)/2);
    const value = type==='attack'?(state.difficulty==='Gentle'?3:5)+pressure+Math.floor(state.rng.next()*3):type==='guard'?4+tier:type==='heal'?5+tier:1;
    return {...INTENTS[type],type,value,cancelled:false};
  })}));
  state.rivalHand=state.lanes.flatMap(l=>l.intents.map(i=>i.type));
  if(tier<3)state.rivalHand.push('reserve','reserve');
}
function resolveOpponentIntents(state) {
  let damage = 0;
  state.lanes.forEach(lane => lane.intents.forEach(intent => {
    if (intent.cancelled) return;
    if (intent.type === 'attack') { const blocked = Math.min(lane.shield,intent.value); lane.shield-=blocked; damage+=intent.value-blocked; }
    if (intent.type === 'guard') state.rivalShield += intent.value;
    if (intent.type === 'tax') state.nextTax += intent.value;
    if (intent.type === 'heal') state.rivalHP = Math.min(state.rivalMaxHP,state.rivalHP+intent.value);
    if (intent.type === 'steal') state.nextSeize += intent.value;
  }));
  state.hp = Math.max(0,state.hp-damage);
  recordEvent(state,damage?'Inspection: −'+damage+' life. Read the next intents.':'Perfect route! No damage taken.');
  return damage;
}

function incomingDamage(state,laneIndex) {
  const lanes=laneIndex===undefined?state.lanes:[state.lanes[laneIndex]];
  return lanes.reduce((total,lane)=>total+Math.max(0,lane.intents.filter(i=>!i.cancelled&&i.type==='attack').reduce((sum,i)=>sum+i.value,0)-lane.shield),0);
}
