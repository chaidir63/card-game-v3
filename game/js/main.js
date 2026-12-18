const urlOptions=new URLSearchParams(location.search);
const activeSeed=urlOptions.get('seed')||'sunrise-16';
let menuDifficulty=['Gentle','Standard','Expert'].includes(urlOptions.get('difficulty'))?urlOptions.get('difficulty'):'Standard';
let gameState=createRun(activeSeed,urlOptions.get('mode')==='endless'?'endless':'story',menuDifficulty);
let previousHand=new Set(),lastScreen='';
function renderGame() {
  const newCards=new Set(gameState.hand.filter(c=>!previousHand.has(c.uid)).map(c=>c.uid));
  previousHand=new Set(gameState.hand.map(c=>c.uid));
  let content;
  if(gameState.screen==='title')content=renderTitle(gameState);
  else if(gameState.screen==='reward')content=renderReward(gameState);
  else if(gameState.screen==='win'||gameState.screen==='loss')content=renderResult(gameState,gameState.screen==='win');
  else content=renderTable(gameState,newCards);
  document.getElementById('app').innerHTML=content;
  if(lastScreen!==gameState.screen){
    document.querySelectorAll('.confetti').forEach(e=>e.remove());
    if(gameState.screen==='win'){launchConfetti();playSound('win');}
  }
  lastScreen=gameState.screen;
}
function configureRequestedScreen() {
  const screen=urlOptions.get('screen'),stop=Number(urlOptions.get('stop'));
  if(Number.isInteger(stop)&&stop>=1&&stop<=999){gameState.stop=stop;startStop(gameState);}
  if(screen==='title')gameState.screen='title';
  else if(screen==='reward') {gameState.stop=3;gameState.stamps=2;completeStop(gameState);}
  else if(screen==='win'||screen==='loss') {
    gameState.stop=screen==='win'?16:9;gameState.stamps=screen==='win'?16:8;
    gameState.score=screen==='win'?18640:7240;gameState.stats={cards:94,combos:31,parades:7,damage:924};
    gameState.relics=screen==='win'?['sunpin','thermos','satchel','bell','patch','seal']:['sunpin','thermos','satchel'];
    gameState.opponent=opponentForStop(gameState.stop);gameState.hp=screen==='win'?18:0;
    for(let i=0;i<5;i++)gameState.collection.push(makeCard(CARD_POOL[32+i].id,++gameState.serial));
    gameState.collection[0].power+=2;gameState.collection[0].upgrade=1;gameState.collection[0].keywords.push('REFUND');gameState.screen=screen;
  } else if(!stop) {
    // A legal cold open: Pip has just delivered two Lanterns. Take over mid-turn.
    playCard(gameState,0);playCard(gameState,0);
    recordEvent(gameState,'A bright start: Lantern chain +3! Your next delivery is up to you.');
  }
}
document.getElementById('scenery').innerHTML=rooftopScenery();
configureRequestedScreen();bindInputs();resizeStage();renderGame();
