let inputLocked=false;
function playFromInput(index) {
  if(inputLocked||gameState.screen!=='table') return;
  const source=document.querySelector('.hand .card[data-index="'+index+'"]');
  const target=document.getElementById('lane-'+gameState.selectedLane);
  const result=playCard(gameState,index);
  if(result.error) {showToast(result.error,'error');shakeElement(source||document.querySelector('.energy'));playSound('error');return;}
  animateDelivery(source,target);inputLocked=true;
  setTimeout(()=>inputLocked=false,220);
  playSound(result.combo.length?'combo':'play');renderGame();saveRun(gameState);
  if(result.combo.length)showComboPopup(result.combo.join(' · '));
}
function performAction(action,value,index) {
  if(inputLocked&&['play','end','reward','start'].includes(action))return;
  if(action==='close'){document.getElementById('modal-root').innerHTML='';return;}
  if(action==='help'){showHelp();return;}
  if(action==='catalog'){showCollection(CARD_POOL);return;}
  if(action==='deck'){showCollection([...gameState.deck].sort((a,b)=>a.name.localeCompare(b.name)),'Your draw pile · order hidden');return;}
  if(action==='discard'){showCollection(gameState.discard,'Your discard pile');return;}
  if(action==='inspect-card'){showToast('Build suit chains, collect four suits, or pair a printed keyword.');return;}
  if(action==='sound'){soundEnabled=!soundEnabled;renderGame();playSound('select');return;}
  if(action==='difficulty'){menuDifficulty=value;renderGame();return;}
  if(action==='title'){if(gameState.screen!=='title')saveRun(gameState);gameState.screen='title';renderGame();return;}
  if(action==='continue'){const saved=loadRun();if(saved){gameState=saved;menuDifficulty=saved.difficulty;}else gameState=createRun(activeSeed,'story',menuDifficulty);renderGame();return;}
  if(action==='start'){gameState=createRun(activeSeed,value||'story',menuDifficulty);previousHand.clear();renderGame();saveRun(gameState);playSound('deal');return;}
  if(action==='upgrade'){if(!gameState.collection.some(c=>!c.upgrade)){showToast('Every card is already upgraded. Pick a new parcel!');return;}gameState.upgradeMode=!gameState.upgradeMode;renderGame();return;}
  if(action==='reward'){chooseReward(gameState,index);renderGame();saveRun(gameState);playSound('deal');return;}
  if(gameState.screen!=='table')return;
  if(action==='intent'){const [lane,intent]=value.split(':').map(Number);gameState.selectedLane=lane;gameState.selectedIntent=intent;renderGame();saveRun(gameState);playSound('select');}
  if(action==='lane'){gameState.selectedLane=index;gameState.selectedIntent=0;renderGame();playSound('select');saveRun(gameState);}
  if(action==='play')playFromInput(index);
  if(action==='hint')showToast(getHint(gameState));
  if(action==='end'){const result=endTurn(gameState);renderGame();saveRun(gameState);if(result.damage)shakeElement(document.querySelector('.table'));playSound(gameState.screen==='loss'?'loss':'deal');}
}
function bindInputs() {
  document.addEventListener('click',event=>{
    if(event.target.classList.contains('modal-backdrop')){performAction('close');return;}
    const button=event.target.closest('[data-action]');
    if(!button)return;
    if(document.querySelector('.modal')&&!button.closest('.modal'))return;
    performAction(button.dataset.action,button.dataset.value,Number(button.dataset.index||0));
  });
  document.addEventListener('keydown',event=>{
    const modal=document.querySelector('.modal');
    if(event.key==='Escape'){if(modal)performAction('close');else if(gameState.screen==='title')performAction('continue');return;}
    if(modal){
      if(event.key==='Tab'){const buttons=[...modal.querySelectorAll('button')];if(event.shiftKey&&document.activeElement===buttons[0]){event.preventDefault();buttons.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===buttons.at(-1)){event.preventDefault();buttons[0].focus();}}
      return;
    }
    if(event.target.matches('button')&&(event.key==='Enter'||event.key===' '))return;
    if(event.key==='?'||event.key.toLowerCase()==='m'){performAction(event.key==='?'?'help':'sound');return;}
    if(gameState.screen==='reward'&&/^[1-3]$/.test(event.key)){performAction('reward',null,Number(event.key)-1);return;}
    if(gameState.screen!=='table'||event.repeat)return;
    if(/^[1-7]$/.test(event.key)){event.preventDefault();playFromInput(Number(event.key)-1);}
    if(event.key==='Enter'){event.preventDefault();performAction('end');}
    if(event.key.toLowerCase()==='h')performAction('hint');
    if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();const lane=gameState.selectedLane;performAction('intent',lane+':'+((gameState.selectedIntent+1)%gameState.lanes[lane].intents.length));}
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();performAction('lane',null,(gameState.selectedLane+(event.key==='ArrowRight'?1:2))%3);}
  });
  window.addEventListener('resize',resizeStage);
}
