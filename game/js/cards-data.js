const SUITS = {
  lantern: {name:'Lantern', icon:'✹', color:'#ed7835', light:'#fff0b2', tagline:'Light the way'},
  kite: {name:'Kite', icon:'◆', color:'#108b81', light:'#c8eee1', tagline:'Ride the wind'},
  parcel: {name:'Parcel', icon:'▣', color:'#d94d70', light:'#ffe0d9', tagline:'Carry a little joy'},
  moon: {name:'Moon', icon:'☾', color:'#6955b9', light:'#e8dffa', tagline:'Follow the stars'}
};
const CARD_NAMES = {
  lantern:['Daybreak Post','Sunbeam Flask','Beacon Buddy','Glow Express','First Light','Golden Hour','Candle Courier','Firefly Mail','Dawn Patrol','Solar Stamp','Warm Welcome','Glimmer Run','Bright Idea','Wick Kit','Pocket Sunrise','Lighthouse'],
  kite:['Tailwind Letter','Ribbon Rider','Breeze Express','Cloud Hopper','Air Mail','Gust Runner','Sky Sail','Wind Whisper','Updraft','Cloud Nine','Paper Pilot','Crosswind','Jetstream','Wind Reel','Kite Spool','Sky Compass'],
  parcel:['Peach Package','Ribbon Shield','Priority Post','Double Delivery','Fragile Cargo','Lucky Label','Care Package','Sweet Surprise','Express Crate','Red Ribbon','Box of Joy','Special Delivery','Gift Exchange','Packing Kit','Ribbon Roll','Satchel Tool'],
  moon:['Lunar Letter','Star Shelter','Night Express','Moon Echo','Sleepy Stamp','Silver Change','Dream Parcel','Starry Post','Midnight Mail','Comet Courier','Wish Keeper','Twilight Run','Blue Moon','Star Map','Moon Dial','Night Lantern']
};
const CARD_POOL = Object.entries(CARD_NAMES).flatMap(([suit,names]) => names.map((name,i) => ({
  id:suit+'-'+i, name, suit, variant:i, cost:[1,1,2,1,2,0,1,2,2,1,2,1,3,1,2,2][i],
  power:[3,2,7,2,4,1,3,5,6,3,4,4,9,1,2,3][i],
  keywords:[['DRAW'],['SHIELD'],['PIERCE'],['ECHO'],['STUN'],['REFUND'],['DRAW'],['SHIELD'],['PIERCE'],['ECHO'],['STUN'],['REFUND'],['PIERCE','DRAW'],['SHIELD'],['REFUND'],['DRAW']][i],
  type:i>=13?'TOOL':'DELIVERY', rarity:i>=12?'RARE':i>=6?'UNCOMMON':'COMMON', upgrade:0
})));
function makeCard(id, serial) {
  const card = CARD_POOL.find(c => c.id === id);
  if (!card) throw new Error('Unknown card '+id);
  return {...card, keywords:[...card.keywords], uid:serial};
}
const RELICS = [
  {id:'sunpin',icon:'✹',name:'Sunrise Pin',detail:'+1 power to the first delivery each turn.'},
  {id:'thermos',icon:'♨',name:'Dawn Thermos',detail:'+1 maximum energy.'},
  {id:'satchel',icon:'▣',name:'Deep Satchel',detail:'Draw 1 extra card each turn.'},
  {id:'bell',icon:'♧',name:'Bicycle Bell',detail:'Suit chains deal +2 extra damage.'},
  {id:'patch',icon:'✚',name:'Lucky Patch',detail:'Heal 2 life at the start of each stop.'},
  {id:'seal',icon:'◆',name:'Wax Seal',detail:'+2 damage from keyword combos.'}
];
