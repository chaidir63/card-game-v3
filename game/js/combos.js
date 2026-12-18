function calculateCombos(state, card) {
  const c = state.combo;
  c.streak = c.lastSuit === card.suit ? c.streak + 1 : 1;
  c.lastSuit = card.suit;
  c.suits.add(card.suit);
  let damage = 0;
  const events = [];
  if (c.streak >= 2) {
    const bonus = c.streak + 1 + (hasRelic(state,'bell') ? 2 : 0);
    damage += bonus; state.lastChain = bonus; c.chainBonus = bonus;
    events.push('SUIT CHAIN ×'+c.streak+'  +'+bonus);
  }
  if (c.suits.size === 4 && !c.parade) {
    c.parade = true; damage += 8; c.paradeBonus = 8;
    events.push('FULL PARADE!  +8'); state.stats.parades++;
  }
  for (const keyword of card.keywords) {
    c.keywords[keyword] = (c.keywords[keyword] || 0) + 1;
    if (c.keywords[keyword] % 2 === 0) {
      const bonus = 4 + (hasRelic(state,'seal') ? 2 : 0);
      damage += bonus; c.keywordBonus += bonus; events.push(keyword+' DUET  +'+bonus);
    }
  }
  if (events.length) { state.stats.combos += events.length; state.lastCombo = events.join(' · '); }
  return {damage,events};
}
function freshCombo() { return {lastSuit:null, streak:0, suits:new Set(), keywords:{}, parade:false, chainBonus:0, paradeBonus:0, keywordBonus:0}; }
