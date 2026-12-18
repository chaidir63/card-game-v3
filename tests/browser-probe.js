const browserErrors=[];
window.addEventListener('error',e=>browserErrors.push(e.message));
window.addEventListener('unhandledrejection',e=>browserErrors.push(String(e.reason)));
window.addEventListener('DOMContentLoaded',()=>setTimeout(async()=>{
  const results=[];
  const check=(name,ok,detail='')=>results.push({name,ok:!!ok,detail});
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const key=k=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
  const box=el=>el.getBoundingClientRect();
  function withinStage(selector) {
    const stage=box(document.getElementById('stage'));
    return [...document.querySelectorAll(selector)].every(el=>{const r=box(el);return r.left>=stage.left-1&&r.right<=stage.right+1&&r.top>=stage.top-1&&r.bottom<=stage.bottom+1;});
  }
  function handFits() {
    const hand=box(document.querySelector('.hand'));
    return [...document.querySelectorAll('.hand .card')].every(el=>{const r=box(el);return r.left>=hand.left-1&&r.right<=hand.right+1;});
  }
  try {
    const style=document.createElement('style');style.textContent='*,*:before,*:after{animation:none!important;transition:none!important}';document.head.append(style);
    check('default table, hands, intent banners, life and controls fit viewport',withinStage('.table,.hand .card,.intent,.health,.end-turn,.table-footer'),JSON.stringify({table:box(document.querySelector('.table')).toJSON(),stage:box(document.getElementById('stage')).toJSON()}));
    check('five-card hand fits its reserved row',handFits());
    check('intents have a dedicated unobstructed row',box(document.querySelector('.intent-row')).bottom<=box(document.querySelector('.delivery-lanes')).top);
    check('keywords have a readable default type size',parseFloat(getComputedStyle(document.querySelector('.hand .keyword-list strong')).fontSize)>=17);
    drawCards(gameState,2);renderGame();check('seven-card expanded hand stays inside its reserved row',gameState.hand.length===7&&handFits());
    gameState=createRun('browser');renderGame();key('ArrowRight');check('arrow keys select a lane',gameState.selectedLane===1);key('1');check('number key plays a card',gameState.stats.cards===1);await wait(240);
    key('h');check('hint key shows a tactical reason',document.getElementById('toast').textContent.includes('Try'));
    gameState.energy=0;const before=gameState.hand.length;const expensive=gameState.hand.findIndex(c=>cardCost(gameState,c)>0);playFromInput(expensive);check('wrong move preserves the hand and explains missing energy',gameState.hand.length===before&&document.getElementById('toast').textContent.includes('energy'));
    key('Enter');check('Enter resolves inspectors and starts a new turn',gameState.turn===2);
    performAction('help');check('help overlay opens with six keyword explanations',document.querySelectorAll('.keyword-guide>div').length===6);document.querySelector('.close-modal').click();check('help closes',!document.querySelector('.modal'));
    performAction('catalog');check('almanac displays all 64 cards',document.querySelectorAll('.catalog-grid .card').length===64);performAction('close');
    performAction('title');check('title exposes both modes and three difficulties',document.querySelectorAll('.mode-buttons button').length===2&&document.querySelectorAll('.difficulty button').length===3);check('title primary controls fit viewport',withinStage('.mode-buttons,.title-bottom,.title-facts'));
    performAction('difficulty','Expert');document.querySelector('[data-action="start"][data-value="endless"]').click();check('title choices start the selected mode and difficulty',gameState.mode==='endless'&&gameState.difficulty==='Expert');
    gameState=createRun('reward-browser');gameState.stop=3;completeStop(gameState);renderGame();check('reward has three clickable cards, upgrade and relic',document.querySelectorAll('.reward-option .card').length===3&&document.querySelector('[data-action="upgrade"]')&&document.querySelector('.reward-relic').textContent.includes('Dawn Thermos'));check('reward cards and relic fit viewport',withinStage('.reward-screen,.reward-option,.reward-relic'));
    document.querySelectorAll('.reward-option .card')[1].click();check('reward selection advances naturally and keeps the new card and relic',gameState.stop===4&&gameState.collection.length===17&&gameState.relics.includes('thermos'));
    gameState.stop=16;startStop(gameState);renderGame();check('boss has double readable intent banners',document.querySelectorAll('.intent').length===6&&withinStage('.intent')&&box(document.querySelector('.intent-row')).bottom<box(document.querySelector('.delivery-lanes')).top);
    gameState.rivalHP=1;gameState.rivalShield=0;gameState.hand=[makeCard('parcel-2',999)];playCard(gameState,0);renderGame();check('natural card play opens victory with confetti',document.querySelector('.result-win')&&document.querySelector('h1').textContent==='DELIVERED!'&&document.querySelectorAll('.confetti').length===64);check('victory statistics, build and retry fit viewport',withinStage('.result-screen,.build-summary,.result-actions,.seed-note'));
    gameState=createRun('loss-browser');gameState.hp=1;gameState.lanes.forEach(l=>l.intents=[{type:'attack',value:10,cancelled:false}]);endTurn(gameState);renderGame();check('natural inspection opens loss screen',document.querySelector('.result-loss')&&document.querySelector('h1').textContent.includes('RETURN TO'));check('loss summary and retry fit viewport',withinStage('.result-screen,.build-summary,.result-actions,.seed-note'));
  } catch(error) {browserErrors.push(error.stack);}
  check('no browser errors or rejected promises',browserErrors.length===0,browserErrors.join('\n'));
  const report=document.createElement('pre');report.id='browser-verification';report.textContent=JSON.stringify(results);document.body.append(report);
},700));
