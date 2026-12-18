function resizeStage() {
  const scale=Math.min(innerWidth/1440,innerHeight/900);
  document.getElementById('stage').style.setProperty('--scale',scale);
}
let toastTimer;
function showToast(message,kind='info') {
  const toast=document.getElementById('toast');
  toast.textContent=message;toast.className='visible '+kind;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.className='',5500);
}
function shakeElement(element) {
  if (!element) return;
  element.animate([{transform:'translateX(0)'},{transform:'translateX(-9px)'},{transform:'translateX(8px)'},{transform:'translateX(-5px)'},{transform:'translateX(0)'}],{duration:320});
}
function animateDelivery(source,target) {
  if(!source||!target) return;
  const rect=source.getBoundingClientRect(),to=target.getBoundingClientRect(),stage=document.getElementById('stage').getBoundingClientRect(),scale=stage.width/1440;
  const clone=source.cloneNode(true);clone.classList.remove('dealt');clone.classList.add('flying-card');clone.removeAttribute('data-action');
  clone.style.width=rect.width/scale+'px';clone.style.height=rect.height/scale+'px';clone.style.left=(rect.left-stage.left)/scale+'px';clone.style.top=(rect.top-stage.top)/scale+'px';
  document.getElementById('effects').append(clone);
  clone.animate([{transform:'translate(0,0) rotate(0) scale(1)',opacity:1},{transform:'translate('+((to.left+to.width/2-rect.left-rect.width/2)/scale)+'px,'+((to.top+to.height/2-rect.top-rect.height/2)/scale)+'px) rotate(-9deg) scale(.36)',opacity:.8}],{duration:440,easing:'cubic-bezier(.2,.8,.3,1)'}).finished.then(()=>clone.remove()).catch(()=>clone.remove());
}
function showComboPopup(message) {
  const el=document.createElement('div');el.className='combo-popup';el.textContent=message;document.getElementById('effects').append(el);setTimeout(()=>el.remove(),1800);
}
function launchConfetti() {
  const rng=new SeededRandom('victory-confetti');
  for(let i=0;i<64;i++) {const bit=document.createElement('i');bit.className='confetti';bit.style.cssText='--x:'+Math.floor(rng.next()*1440)+'px;--delay:'+(-rng.next()*5)+'s;--duration:'+(4+rng.next()*4)+'s;--spin:'+Math.floor(rng.next()*720)+'deg;background:'+['#ffd14f','#168e83','#e16b6e','#7862b2'][i%4];document.getElementById('effects').append(bit);}
}
