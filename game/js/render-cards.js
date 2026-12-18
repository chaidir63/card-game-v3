function escapeHTML(value) { return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'); }
function renderCard(card,index,options={}) {
  const suit=SUITS[card.suit],cost=options.state?cardCost(options.state,card):card.cost;
  const rules=card.keywords.map(k=>({DRAW:'Draw 1 card',SHIELD:'Lane shield +6',PIERCE:'Ignore armor',ECHO:'Copy last chain',STUN:'Cancel an intent',REFUND:'Energy +1'})[k]).join(' · ');
  return `<button class="card ${options.fresh?'dealt':''} ${options.state&&cost>options.state.energy?'unaffordable':''} ${card.type==='TOOL'?'tool-card':''}" style="--suit:${suit.color};--light:${suit.light};--i:${index}" data-action="${options.inspect?'inspect-card':options.reward?'reward':'play'}" data-index="${index}" aria-label="${escapeHTML(card.name+', cost '+cost+', power '+card.power+', '+card.keywords.join(', ')+'. '+rules)}" title="${escapeHTML(card.keywords.map(k=>KEYWORDS[k].description).join(' ')+(card.type==='TOOL'?' Tool: install +1 power for this suit this stop.':''))}"><span class="card-top"><b class="cost">${cost}<small>ENERGY</small></b><span class="suit-label">${suit.icon} ${suit.name}</span><b class="power">${card.power}<small>POWER</small></b></span><span class="card-art">${suitIllustration(card.suit,card.variant)}</span><span class="card-name">${escapeHTML(card.name)}</span><span class="keyword-list">${card.keywords.map(k=>`<strong>${KEYWORDS[k].icon} ${k}</strong>`).join('')}</span><span class="card-rule">${rules}</span><span class="card-bottom"><span>${card.type==='TOOL'?'⚒ TOOL · SUIT +1':card.rarity}</span><kbd>${index+1}</kbd></span></button>`;
}
function renderRelics(state) {
  return state.relics.map(id=>{const r=RELICS.find(r=>r.id===id);return `<span class="relic" title="${r.detail}"><b>${r.icon}</b> ${r.name}</span>`;}).join('');
}
function renderProgress(state) {
  return `<div class="route-progress"><div><span>${state.mode==='endless'?'ENDLESS ROUTE':'THE MORNING ROUTE'}</span><b>STOP ${String(state.stop).padStart(2,'0')} <i>/ 16</i></b></div><div class="pips">${Array.from({length:16},(_,i)=>`<span class="${i<state.stop-1?'done':i===state.stop-1?'current':''}" title="Stop ${i+1}">${i===15?'★':i<state.stop-1?'✓':''}</span>`).join('')}</div></div>`;
}
function renderBrand(state) {
  return `<header class="brandbar"><button class="brand" data-action="title" aria-label="Open title screen"><span class="brand-stamp">▣<i>✹</i></span><span><em>SUNRISE</em><strong>PARCEL PARADE</strong></span></button><span class="edition">A LITTLE MAIL.<br>A LOT OF POSSIBILITY.</span>${renderProgress(state)}<nav><button class="icon-button" data-action="catalog" title="64-card almanac">▦ <span>64 CARDS</span></button><button class="icon-button" data-action="sound" aria-label="Toggle sound">${soundEnabled?'♫':'♪̸'}</button><button class="icon-button" data-action="help" title="How to play [?]">?</button></nav></header>`;
}
