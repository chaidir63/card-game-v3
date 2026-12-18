function renderIntents(state) {
  return state.lanes.map((lane,li)=>`<div class="intent-column">${lane.intents.map((intent,ii)=>`
    <button data-action="intent" data-value="${li}:${ii}" aria-pressed="${state.selectedLane===li&&(state.selectedIntent||0)===ii}"
      title="Target ${lane.name}: ${intent.name}. STUN cancels this intent."
      class="intent intent-${intent.type} ${intent.cancelled?'cancelled':''} ${state.selectedLane===li&&(state.selectedIntent||0)===ii?'aimed':''}">
      <span class="intent-icon">${intent.cancelled?'✓':intent.icon}</span>
      <span class="intent-copy"><b>${intent.cancelled?'CANCELLED':intent.name} <strong>${intent.value}</strong></b>
      <small>${intent.cancelled?'✓ COUNTERED · NO EFFECT':intent.hint}</small></span>
    </button>`).join('')}</div>`).join('');
}
function renderComboMeter(state) {
  const c=state.combo,chain=c.streak>=1?c.streak+2:3,duet=4+(hasRelic(state,'seal')?2:0);
  const keywords=Object.entries(c.keywords).sort((a,b)=>b[1]%2-a[1]%2).slice(0,2);
  return `<div class="combo-bar">
    <div class="combo-caption"><span>THREE WAYS TO</span><b>COMBO!</b><small>All bonuses stack ↗</small></div>
    <div class="combo-box ${c.streak>=2?'active':''}"><div><b>① SUIT CHAIN</b><strong>+${chain+(hasRelic(state,'bell')?2:0)}</strong></div>
      <p>${c.lastSuit?SUITS[c.lastSuit].icon+' × '+c.streak:'✹ → ✹'} <span>Next matching suit</span></p>
      <div class="meter"><i style="width:${Math.min(100,c.streak*33)}%"></i></div></div>
    <div class="combo-box parade ${c.parade?'active':''}"><div><b>② FULL PARADE</b><strong>+8</strong></div>
      <p class="suit-dots">${Object.entries(SUITS).map(([id,s])=>`<span class="${c.suits.has(id)?'lit':''}" style="--suit:${s.color}">${s.icon}</span>`).join('')}<small>${c.parade?'✓ Delivered!':c.suits.size+'/4 suits'}</small></p>
      <div class="meter"><i style="width:${c.suits.size*25}%"></i></div></div>
    <div class="combo-box keyword-combo ${c.keywordBonus?'active':''}"><div><b>③ KEYWORD DUET</b><strong>+${duet}</strong></div>
      <p>${keywords.length?keywords.map(([k,v])=>`<span class="duet-chip">${KEYWORDS[k].icon} ${k} ${v%2?'1/2':'✓'}</span>`).join(''):'<span>Pair any printed keyword</span>'}</p>
      <div class="meter"><i style="width:${c.keywordBonus?100:keywords.length?50:0}%"></i></div></div>
  </div>`;
}
function renderTable(state,newCards=new Set()) {
  const boss=state.stop>=16,handWidth=state.hand.length>6?126:state.hand.length>5?145:164;
  const incoming=incomingDamage(state);
  return `${renderBrand(state)}
  <section class="table ${boss?'boss-table':''}">
    <div class="table-caption"><span>✦ ROOFTOP DELIVERY DUEL</span><span>${escapeHTML(state.difficulty)} · ${state.mode==='story'?'STORY':'ENDLESS'} · TURN ${state.turn}</span></div>
    <div class="rival-strip">
      <div class="rival-identity"><div class="portrait">${portraitIllustration(state.opponent.animal,state.opponent.color)}</div>
        <div><small>${state.opponent.role}</small><h2>${state.opponent.name}</h2><p>${state.opponent.tag}</p></div></div>
      <div class="opponent-hand" aria-label="Opponent hand, ${state.rivalHand.length} inspection cards">
        ${state.rivalHand.map((_,i)=>`<div class="card-back" style="--angle:${(i-(state.rivalHand.length-1)/2)*8}deg;--lift:${Math.abs(i-(state.rivalHand.length-1)/2)*7}px"><div><span>☾</span><b>INSPECTION</b><small>POSTAL AUTHORITY</small></div></div>`).join('')}
        <span class="hand-count">RIVAL HAND <b>${state.rivalHand.length}</b></span></div>
      <div class="rival-health health"><span>RIVAL LIFE</span><strong id="rival-hp">${state.rivalHP}<small>/${state.rivalMaxHP}</small></strong>
        <div class="life-track"><i style="width:${state.rivalHP/state.rivalMaxHP*100}%"></i></div><small>⬟ ARMOR ${state.rivalShield}</small></div>
    </div>
    <div class="intent-label"><span>↓ ${boss?'BOSS · TWO INTENTS PER LANE':'NEXT INSPECTION'} · CLICK A BANNER TO AIM STUN</span>
      <span class="incoming ${incoming>=state.hp?'lethal':''}" role="status">${incoming>=state.hp?'⚠ LETHAL':incoming?'♥ INCOMING':'⬟ SAFE'} <b>${incoming}</b> ${incoming?'DAMAGE':'DAMAGE'} · ON END TURN</span></div>
    <div class="intent-row">${renderIntents(state)}</div>
    <div class="delivery-lanes">${state.lanes.map((lane,i)=>`
      <button data-action="lane" data-index="${i}" aria-pressed="${state.selectedLane===i}" class="lane ${state.selectedLane===i?'selected':''}" id="lane-${i}">
        <span class="lane-title"><b><i>0${i+1}</i> ${lane.name}</b><span>${state.selectedLane===i?'● SELECTED':'SELECT LANE'}</span></span>
        <span class="lane-body"><span class="lane-parcels">${lane.played.length?lane.played.slice(-5).map(card=>`<span class="mini-delivery" style="--suit:${SUITS[card.suit].color}">${SUITS[card.suit].icon}<b>${card.power}</b></span>`).join(''):'<span class="lane-mark">▣</span><span class="lane-drop">Send a little sunshine here</span>'}</span>
        <span class="lane-shield">⬟ <b>${lane.shield}</b><small>SHIELD</small></span></span>
      </button>`).join('')}</div>
    ${renderComboMeter(state)}
    <div class="your-turn-label"><span><i></i> YOUR TURN <b>Choose a lane. Play a card. Find your rhythm.</b></span><span>DELIVERIES IN HAND · ${state.hand.length}</span></div>
    <div class="player-row">
      <aside class="courier-panel"><div class="courier-heading"><div class="pip-portrait">${portraitIllustration()}</div><div><small>COURIER</small><h2>Pip</h2></div></div>
        <div class="player-health health"><span>YOUR LIFE</span><strong id="player-hp">${state.hp}<small>/${state.maxHP}</small></strong><div class="life-track"><i style="width:${state.hp/state.maxHP*100}%"></i></div></div>
        <div class="energy"><span>ϟ</span><b>${state.energy}<small>/${state.maxEnergy}</small></b><em>ENERGY</em></div>
        ${state.nextTax?'<small class="tax-note">NEXT CARD TAX +'+state.nextTax+'</small>':''}</aside>
      <div class="hand" style="--card-w:${handWidth}px" data-count="${state.hand.length}">
        ${state.hand.map((card,i)=>renderCard(card,i,{state,fresh:newCards.has(card.uid)})).join('')||'<div class="empty-hand">Every parcel is on its way.<br>End your turn to draw a fresh hand.</div>'}</div>
      <aside class="turn-panel"><div class="pile-counts"><button data-action="deck"><span class="pile-icon">▤</span><b>${state.deck.length}</b><small>DECK</small></button><button data-action="discard"><span class="pile-icon">▥</span><b>${state.discard.length}</b><small>DISCARD</small></button></div>
        <button class="end-turn ${incoming>=state.hp?'danger':''}" data-action="end">END TURN <span>→</span><small>${incoming>=state.hp?'⚠ LETHAL INSPECTION':'ENTER ↵'}</small></button>
        <button class="hint-button" data-action="hint">✦ A little hint <kbd>H</kbd></button><p class="keyboard-note">1–5 play · ← → lane<br>↑ ↓ aim · ? help</p></aside>
    </div>
    <div class="table-footer"><div class="relic-row"><span>RELICS</span>${renderRelics(state)}${Object.entries(state.tools).map(([s,n])=>`<span class="relic tool-relic">${SUITS[s].icon} +${n}</span>`).join('')}</div>
      <div class="stamp-total">▣ ${state.stamps} STAMPS <span>·</span> ${state.score.toLocaleString()} POINTS</div></div>
  </section>
  <footer class="outside-footer"><span class="event-log">${escapeHTML(state.events[0]||state.lastCombo)}</span><button data-action="title">ROUTE MENU ↗</button></footer>`;
}
