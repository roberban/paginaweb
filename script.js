/* --- Utilities & setup --- */
const $ = sel => document.querySelector(sel);
const passInput = $('#pass-input');
const passBtn = $('#pass-btn');
const accessMsg = $('#access-msg');
const intro = $('#intro');
const heartCanvas = $('#heart-canvas');
const typewriter = $('#typewriter');
const main = $('#main');
const beginStory = $('#begin-story');
const audio = $('#audio');
const player = $('#player');
const playPause = $('#play-pause');
const progress = $('#progress');
const volume = $('#volume');
const timeEl = $('#time');
const songName = $('#song-name');
const slideshow = $('#slideshow');
const slideImg = $('#slide-img');
const slideCaption = $('#slide-caption');
const prevBtn = $('#prev'), nextBtn = $('#next'), slideIndicator = $('#slide-indicator');
const playPrompt = $('#play-prompt');
const playStart = $('#play-start');
const counterEl = $('#counter');
const monthsEl = $('#months'), daysEl = $('#days'), hoursEl = $('#hours'), minutesEl = $('#minutes'), secondsEl = $('#seconds');
const letterEl = $('#letter');
const lastSurprise = $('#last-surprise');
const finalOverlay = $('#final');
const finalMsg = $('#final-msg');

/* --- Background canvas (gradient + stars) --- */
const bg = document.getElementById('canvas-bg');
const effects = document.getElementById('canvas-effects');
const fireworksCanvas = document.getElementById('canvas-fireworks');
const ctx = bg.getContext('2d');
const ctxEff = effects.getContext('2d');
const ctxFire = fireworksCanvas.getContext('2d');

function resizeCanvases(){
  [bg,effects,fireworksCanvas].forEach(c=>{
    c.width = innerWidth * devicePixelRatio;
    c.height = innerHeight * devicePixelRatio;
    c.style.width = innerWidth + 'px';
    c.style.height = innerHeight + 'px';
    c.getContext('2d').scale(devicePixelRatio, devicePixelRatio);
  });
}
addEventListener('resize', resizeCanvases);
resizeCanvases();

// animated gradient background
let gOffset = 0;
function drawBackground(){
  const w = innerWidth, h = innerHeight;
  gOffset += 0.002;
  const g = ctx.createLinearGradient(0,0,w,h);
  g.addColorStop(0, '#0f0c29');
  g.addColorStop(0.4, '#302b63');
  g.addColorStop(0.9, '#8a2387');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,w,h);

  // subtle moving overlay
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<40;i++){
    ctx.fillStyle = 'rgba(255,255,255,'+(Math.sin((gOffset*3)+i)*0.02+0.02)+')';
    const x = (Math.sin(gOffset + i) * w*0.5) + w*0.5;
    const y = (i/40)*h;
    ctx.beginPath();ctx.ellipse(x,y, w*0.02, h*0.01, 0,0,Math.PI*2);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
}

// simple stars particles
const stars = [];
for(let i=0;i<160;i++){
  stars.push({
    x: Math.random()*innerWidth,
    y: Math.random()*innerHeight,
    r: Math.random()*1.6+0.3,
    a: Math.random(),
    s: Math.random()*0.02+0.002
  });
}
function drawStars(){
  ctxEff.clearRect(0,0,innerWidth,innerHeight);
  stars.forEach(s=>{
    s.a += s.s;
    if(s.a>1){s.a=0.02;s.x=Math.random()*innerWidth;s.y=Math.random()*innerHeight}
    ctxEff.fillStyle = 'rgba(255,255,255,'+s.a+')';
    ctxEff.beginPath();ctxEff.arc(s.x,s.y,s.r,0,Math.PI*2);ctxEff.fill();
  });

  // floating hearts & petals (subtle)
  // hearts drawn by CSS/svg in final stages, we'll add some small particles here
  for(let i=0;i<8;i++){
    ctxEff.fillStyle = 'rgba(255,130,180,0.06)';
    const x = (i/8)*innerWidth + (Math.sin(perfNow/1000 + i)*40);
    ctxEff.beginPath();ctxEff.ellipse(x, innerHeight*0.85 + Math.sin(perfNow/900+i)*40, 20,8,0,0,Math.PI*2);ctxEff.fill();
  }
}

let perfNow=0;
function loop(t){
  perfNow = t;
  drawBackground();
  drawStars();
  updateFireworks();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* --- Access logic --- */
function wrongFeedback(){
  const accessBox = document.querySelector('.access');
  accessMsg.style.opacity = 1;
  accessMsg.style.transform = 'translateY(0)';
  accessBox.classList.remove('shake');
  void accessBox.offsetWidth;
  accessBox.classList.add('shake');
  setTimeout(()=>{accessBox.classList.remove('shake')},700);
}

function showIntroSequence(){
  intro.style.display = 'flex';
  intro.classList.add('show');
  intro.style.pointerEvents = 'auto';
  // draw heart slowly
  drawHeartAnimation();
  // typewriter phrases
  let finished = false;
  const fallback = setTimeout(()=>{
    if(!finished){
      finished = true;
      intro.classList.remove('show');
      intro.style.display = 'none';
      showMain();
    }
  }, 7000);
  typeWriterSequence([
    'Hay regalos que se compran...',
    '...y otros que se hacen con el corazón.'
  ], ()=> {
    if(finished) return;
    finished = true;
    clearTimeout(fallback);
    console.log('[app] typewriter finished');
    setTimeout(()=> {
      intro.classList.remove('show');
      intro.style.display = 'none';
      showMain();
    }, 1200);
  });
}

passBtn.addEventListener('click', validate);
passInput.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') validate(); });

function validate(){
  const val = passInput.value.trim();
  if(val.toLowerCase() === 'twins'){
    accessMsg.style.opacity=0;
    console.log('[app] password correct — starting intro');
    // hide access wrapper elegantly
    const accessLayer = document.querySelector('.layer');
    const accessBox = document.querySelector('.access');
    if(accessBox){ accessBox.style.transform='scale(.98)'; accessBox.style.opacity='0.0'; }
    if(accessLayer){ accessLayer.style.opacity='0.0'; }
    setTimeout(()=>{
      if(accessBox) accessBox.style.display='none';
      if(accessLayer) accessLayer.style.display='none';
      document.body.style.overflowY = 'auto';
    },900);
    setTimeout(()=>showIntroSequence(),400);
  } else {
    accessMsg.textContent = 'Ups... intenta otra vez ❤️';
    accessMsg.style.opacity = 1;
    wrongFeedback();
  }
}

/* --- Heart drawing (canvas) --- */
function drawHeartAnimation(){
  const c = heartCanvas;
  const g = c.getContext('2d');
  const W = c.width/ devicePixelRatio;
  const H = c.height/ devicePixelRatio;
  let t = 0;
  g.clearRect(0,0,W,H);
  function heartPoint(t){
    const x = 16*Math.pow(Math.sin(t),3);
    const y = -(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
    return [x,y];
  }
  function frame(){
    t += 0.04;
    g.clearRect(0,0,W,H);
    g.save();
    g.translate(W/2, H/2+20);
    g.scale(8,8);
    // glow
    for(let s=10;s>0;s--){
      g.beginPath();
      for(let i=0;i<100;i++){
        const ang = i/100*Math.PI*2;
        const [x,y] = heartPoint(ang);
        if(i===0) g.moveTo(x,y); else g.lineTo(x,y);
      }
      g.closePath();
      g.fillStyle = `rgba(255,100,150,${0.02*s})`;
      g.fill();
    }
    // main heart
    g.beginPath();
    for(let i=0;i<100;i++){
      const ang = i/100*Math.PI*2;
      const [x,y] = heartPoint(ang);
      if(i===0) g.moveTo(x,y); else g.lineTo(x,y);
    }
    g.closePath();
    const beat = 1 + Math.sin(t*3)*0.04;
    g.scale(beat,beat);
    g.fillStyle = 'rgba(255,90,150,0.98)';
    g.fill();
    g.restore();

    // small stars around heart
    for(let i=0;i<8;i++){
      g.beginPath();
      const a = t + i*0.8;
      const x = W/2 + Math.cos(a)*80;
      const y = H/2 + Math.sin(a)*30;
      g.fillStyle = 'rgba(255,240,200,0.08)';
      g.arc(x,y,2,0,Math.PI*2);g.fill();
    }

    if(t < 5.8) requestAnimationFrame(frame);
    else {
      // keep slight pulse for a while
      let pcount = 0;
      function pulse(){
        pcount++;
        if(pcount<80){ requestAnimationFrame(pulse); frame(); }
      }
      // leave canvas visible until intro hidden
    }
  }
  requestAnimationFrame(frame);
}

/* --- Typewriter sequencing --- */
function typeWriterSequence(lines, cb){
  typewriter.textContent = '';
  let i=0;
  function nextLine(){
    const line = lines[i];
    let j=0;
    const el = document.createElement('div');
    typewriter.appendChild(el);
    function step(){
      if(j<=line.length){
        el.textContent = line.slice(0,j);
        j++;
        setTimeout(step, 60 + Math.random()*30);
      } else {
        i++;
        if(i<lines.length) setTimeout(nextLine,700);
        else cb && cb();
      }
    }
    step();
  }
  nextLine();
}

/* --- Show main content --- */
function showMain(){
  intro.classList.remove('show');
  intro.style.display = 'none';
  intro.style.pointerEvents = 'none';
  const layer = document.querySelector('.layer');
  if(layer){ layer.style.display = 'none'; }
  main.classList.add('show');
  main.style.display = 'flex';
  main.setAttribute('aria-hidden','false');
  document.body.style.overflowY = 'auto';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  // show full main experience immediately
  if(beginStory) beginStory.style.display = 'none';
  if(playPrompt) playPrompt.style.display = 'flex';
  player.style.display = 'flex';
  slideshow.style.display = 'flex';
  counterEl.style.display = 'flex';
  lastSurprise.style.display = 'none';
  // set audio file and initial volume
  const audioFile = 'assets/musica-favorita.mp3';
  audio.src = audioFile;
  songName.textContent = 'Química mayor de Mon Laferte';
  audio.volume = volume.value;
  audio.load();
  console.log('[app] showMain called — audio src set to', audio.src);
  // initialize slideshow and counter
  initSlideshow();
  initCounter(new Date(2026,5,4,0,0,0)); // June 4 2026, month index 5
}

// playStart handler: reveal player and slideshow
if(playStart){
  playStart.addEventListener('click', ()=>{
    if(audio.paused){
      audio.play().then(()=>{ playStart.textContent='⏸️'; }).catch(()=>{ playStart.textContent='▶️'; });
    } else {
      audio.pause();
      playStart.textContent='▶️';
    }
    document.body.style.overflowY = 'auto';
  });
}
if(volume){
  audio.volume = volume.value;
  volume.addEventListener('input', ()=> audio.volume = volume.value);
}

/* --- Audio player --- */
playPause.addEventListener('click', ()=>{
  if(audio.paused){ audio.play(); playPause.textContent='⏸️'; } else { audio.pause(); playPause.textContent='▶️'; }
});
audio.addEventListener('play', ()=>{ if(playStart) playStart.textContent = '⏸️'; if(playPause) playPause.textContent='⏸️'; });
audio.addEventListener('pause', ()=>{ if(playStart) playStart.textContent = '▶️'; if(playPause) playPause.textContent='▶️'; });
audio.addEventListener('ended', ()=>{ if(playStart) playStart.textContent='▶️'; if(playPause) playPause.textContent='▶️'; });
// progress & time
audio.addEventListener('timeupdate', ()=>{
  if(audio.duration){
    const pct = (audio.currentTime / audio.duration) * 100;
    progress.value = pct;
    timeEl.textContent = formatTime(audio.currentTime) + ' / ' + formatTime(audio.duration);
  }
});
progress.addEventListener('input', ()=> {
  if(audio.duration) audio.currentTime = (progress.value/100) * audio.duration;
});
volume.addEventListener('input', ()=> audio.volume = volume.value);
function formatTime(s){
  if(!s || isNaN(s)) return '0:00';
  const m = Math.floor(s/60); const sec = Math.floor(s%60).toString().padStart(2,'0');
  return `${m}:${sec}`;
}

/* --- Slideshow & messages (14) --- */
const messages = [
  'Luana, tu risa es mi lugar favorito, aunque estemos lejos.',
  'Cada foto cuenta un recuerdo que atesoro en la distancia.',
  'Gracias por enseñarme la ternura en cada mensaje.',
  'Tu mirada convierte kilómetros en cercanía cuando la recuerdo.',
  'Eres mi sorpresa favorita incluso por videollamada.',
  'Contigo aprendí a celebrar lo pequeño, cada gesto cuenta.',
  'Cada paso contigo, aunque virtual, me acerca a ti.',
  'Tu voz por teléfono se vuelve mi banda sonora.',
  'Quiero construir mil mañanas juntos, pronto en persona.',
  'Eres el abrazo que sueño tener a diario.',
  'Gracias por la magia de cada detalle y cada hora compartida.',
  'A tu lado todo tiene un color distinto, aunque sea a distancia.',
  'Hoy cumplimos un mes — este es solo el comienzo.',
  'Luana, por ti laten mis mejores versos y mis planes.'
];
let current = 0;
function initSlideshow(){
  slideImg.src = `assets/foto1.jpg`;
  slideCaption.textContent = messages[0];
  slideIndicator.textContent = `1 / 14`;
  // add gentle animation
  slideImg.style.transform = 'scale(1.03)';
  setTimeout(()=> slideImg.style.transform='scale(1.0)',900);

  prevBtn.onclick = ()=> { current = (current-1+14)%14; showSlide(); };
  nextBtn.onclick = ()=> { current = (current+1)%14; showSlide(); };
  // auto advance slowly
  let slideTimer = setInterval(()=>{ current = (current+1)%14; showSlide(); }, 7000);
  // pause auto when hovering
  slideshow.addEventListener('mouseenter', ()=> clearInterval(slideTimer));
  slideshow.addEventListener('mouseleave', ()=> slideTimer = setInterval(()=>{ current = (current+1)%14; showSlide(); },7000));
  // begin story button triggers audio play and reveal slideshow
  beginStory.addEventListener('click', ()=>{
    // simulate clicking playStart
    if(playStart){ playStart.click(); }
  });

  // enable dragging / swiping on slide frame
  const slideFrame = document.getElementById('slide-frame');
  if(slideFrame){
    let startX = 0; let isDown = false;
    slideFrame.addEventListener('pointerdown', (e)=>{
      isDown = true; startX = e.clientX; slideFrame.setPointerCapture(e.pointerId);
    });
    slideFrame.addEventListener('pointerup', (e)=>{
      if(!isDown) return; isDown = false; const dx = e.clientX - startX;
      if(dx > 50){ current = (current-1+14)%14; showSlide(); }
      else if(dx < -50){ current = (current+1)%14; showSlide(); }
    });
    slideFrame.addEventListener('pointercancel', ()=>{ isDown = false; });
    slideFrame.addEventListener('pointermove', (e)=>{
      // optional: you can implement visual dragging here
    });
  }
}
function showSlide(){
  const i = current;
  slideImg.style.opacity = 0;
  setTimeout(()=> {
    slideImg.src = `assets/foto${i+1}.jpg`;
    slideCaption.textContent = messages[i];
    slideIndicator.textContent = `${i+1} / 14`;
    slideImg.style.transform = 'scale(1.06)';
    slideImg.style.opacity = 1;
    setTimeout(()=> slideImg.style.transform='scale(1.0)',800);
    // if last photo, after a pause show letter
    if(i === 13){
      setTimeout(()=> showLetter(),2000);
    }
  },300);
}

/* --- Counter --- */
function initCounter(startDate){
  counterEl.style.display='flex';
  function update(){
    const now = new Date();
    // compute difference in months/days/hms
    let years = now.getFullYear() - startDate.getFullYear();
    let monthsTotal = (now.getMonth() - startDate.getMonth()) + years*12;
    if(now.getDate() < startDate.getDate()){
      monthsTotal -= 1;
    }
    const months = monthsTotal;
    // compute remaining days/hours/mins/secs since last month mark
    let lastMark = new Date(startDate.getTime());
    lastMark.setMonth(startDate.getMonth() + months);
    // correct month rollovers
    while(lastMark > now){ lastMark.setMonth(lastMark.getMonth()-1) }
    const diff = now - lastMark;
    const days = Math.floor(diff / (1000*60*60*24));
    const hrs = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
    const mins = Math.floor((diff % (1000*60*60)) / (1000*60));
    const secs = Math.floor((diff % (1000*60)) / 1000);
    monthsEl.textContent = months;
    daysEl.textContent = days;
    hoursEl.textContent = hrs;
    minutesEl.textContent = mins;
    secondsEl.textContent = secs;
    requestAnimationFrame(update);
  }
  update();
}

/* --- Letter after last photo (typewriter) --- */
const longLetter = `
Mi querida Luana,

Hoy celebro cada pequeño instante que hemos compartido. Aun cuando la distancia marca sus propias reglas, siento que estamos escribiendo una historia hecha a base de minutos sinceros, risas robadas y promesas susurradas.

Gracias por regalarme afecto, paciencia y esa complicidad que transforma lo cotidiano en algo extraordinario. Eres inspiración, calma y coraje en un mismo latido.

Te prometo escuchar más, sorprenderte más, y cuidarte con todo lo que soy.

Con todo mi corazón,
Steven ❤️
  `;
function showLetter(){
  letterEl.classList.add('show');
  letterEl.innerHTML = '';
  let idx = 0;
  function step(){
    if(idx < longLetter.length){
      letterEl.innerHTML += longLetter[idx] === '\n' ? '<br>' : longLetter[idx];
      idx++;
      setTimeout(step, 28 + Math.random()*20);
    } else {
      // reveal final surprise button
      lastSurprise.style.display = 'inline-block';
    }
  }
  step();
}

/* --- Final surprise: fireworks + hearts --- */
lastSurprise.addEventListener('click', ()=>{
  finalOverlay.classList.add('show');
  finalOverlay.setAttribute('aria-hidden','false');
  finalMsg.style.opacity = 1;
  finalMsg.style.transform = 'translateY(0)';
  audio.play().catch(()=>{});
  // launch fireworks
  launchFireworks();
});

/* --- Fireworks engine (simple particles) --- */
let fireworks = [];
function launchFireworks(){
  // spawn bursts
  let bursts = 0;
  const interval = setInterval(()=>{
    spawnBurst(Math.random()*innerWidth*0.8 + innerWidth*0.1, Math.random()*innerHeight*0.6 + innerHeight*0.1);
    bursts++;
    if(bursts>24){ clearInterval(interval); }
  }, 300);
}

function spawnBurst(x,y){
  const colors = ['#ff6bcb','#ffd166','#9be7ff','#ff9a9e','#c7a1ff'];
  const color = colors[Math.floor(Math.random()*colors.length)];
  for(let i=0;i<120;i++){
    fireworks.push({
      x:x, y:y,
      vx:(Math.random()-0.5)*6,
      vy:(Math.random()-0.9)*6,
      life:Math.random()*80+40,
      age:0,
      color: color,
      size: Math.random()*3+1
    });
  }
  // add hearts particles
  for(let i=0;i<200;i++){
    fireworks.push({
      x: x + (Math.random()-0.5)*200,
      y: y + (Math.random()-0.5)*200,
      vx: (Math.random()-0.5)*1.8,
      vy: (Math.random()-0.5)*1.8 - 1,
      life: Math.random()*160+120,
      age:0,
      color: '#ff98c7',
      size: Math.random()*2+0.5,
      heart:true
    });
  }
}

function updateFireworks(){
  const c = ctxFire;
  c.clearRect(0,0,innerWidth,innerHeight);
  for(let i=fireworks.length-1;i>=0;i--){
    const p = fireworks[i];
    p.vy += 0.02;
    p.x += p.vx;
    p.y += p.vy;
    p.age++;
    const alpha = Math.max(0, 1 - p.age / p.life);
    c.globalAlpha = alpha;
    if(p.heart){
      // draw tiny heart
      c.fillStyle = p.color;
      drawHeartAt(c, p.x, p.y, p.size*2);
    } else {
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.size,0,Math.PI*2); c.fill();
    }
    if(p.age > p.life) fireworks.splice(i,1);
  }
  c.globalAlpha = 1;
}
function drawHeartAt(ctx2,x,y,s){
  ctx2.save();
  ctx2.translate(x,y);
  ctx2.scale(s/10,s/10);
  ctx2.beginPath();
  ctx2.moveTo(0,0);
  ctx2.bezierCurveTo(-5,-7,-12,-10,-12,-16);
  ctx2.bezierCurveTo(-12,-22,-6,-26,0,-20);
  ctx2.bezierCurveTo(6,-26,12,-22,12,-16);
  ctx2.bezierCurveTo(12,-10,5,-7,0,0);
  ctx2.closePath();
  ctx2.fill();
  ctx2.restore();
}

/* --- small helpers --- */
// ensure mobile audio play gesture: start audio on user interaction if needed
['touchstart','click'].forEach(evt=>{
  addEventListener(evt, function once(){
    audio.play().then(()=>audio.pause()).catch(()=>{});
    removeEventListener(evt, once);
  }, {passive:true});
});

// polished performance: limit loops when hidden
document.addEventListener('visibilitychange', ()=> {
  if(document.hidden){
    // reduce particle counts
  }
});
