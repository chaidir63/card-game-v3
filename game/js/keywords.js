const KEYWORDS = {
  DRAW:{icon:'↗',description:'Draw 1 card. Hand limit: 7.'},
  SHIELD:{icon:'⬟',description:'Add 6 shield to the selected lane this turn.'},
  PIERCE:{icon:'➶',description:'Delivery damage ignores the rival’s armor.'},
  ECHO:{icon:'❖',description:'Add the last suit-chain damage bonus again.'},
  STUN:{icon:'ϟ',description:'Cancel the targeted intent. Click a banner to aim.'},
  REFUND:{icon:'↶',description:'Recover 1 energy after paying this card’s cost.'}
};
function applyKeywords(state, card, lane) {
  let echo = 0;
  for (const keyword of card.keywords) {
    if (keyword === 'DRAW') drawCards(state,1);
    if (keyword === 'SHIELD') state.lanes[lane].shield += 6 + card.upgrade;
    if (keyword === 'REFUND') state.energy = Math.min(state.maxEnergy + 3, state.energy + 1);
    if (keyword === 'ECHO') echo += state.lastChain;
    if (keyword === 'STUN') {
      const aimed=state.lanes[lane].intents[state.selectedIntent||0];
      const intent=aimed&&!aimed.cancelled?aimed:state.lanes[lane].intents.find(i=>!i.cancelled);
      if (intent) { intent.cancelled = true; recordEvent(state,card.name+': '+intent.name+' cancelled!'); }
    }
  }
  return echo;
}
