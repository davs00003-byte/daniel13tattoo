/* Daniel13tattoo — behaviour. Engine: RE.VSL (Queteloquiteluis + Living Room), new hero "Linterna". */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
let L='es';
try{const q=new URLSearchParams(location.search).get('lang');const s=localStorage.getItem('d13lang');L=(q&&T[q])?q:(s&&T[s])?s:((navigator.language||'es').slice(0,2)==='ca'?'ca':'es')}catch(e){}
const t=k=>(T[L]&&T[L][k]!=null)?T[L][k]:T.es[k];
const wa=txt=>`https://wa.me/${CFG.PHONE}?text=${encodeURIComponent(txt)}`;

/* ---------- split headings ---------- */
function split(el){
  el.querySelectorAll('[data-i]').forEach(c=>{
    const s=t(c.dataset.i);const trail=/\s$/.test(s);
    c.innerHTML=s.trim().split(/\s+/).map(w=>`<span class="w"><span>${w.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</span></span>`).join(' ')+(trail?' ':'');
  });
}

/* ---------- i18n ---------- */
let lbKey='x_myth';
function applyLang(){
  document.documentElement.lang=L;
  $$('[data-i]').forEach(el=>{if(el.closest('.sp'))return;el.textContent=t(el.dataset.i)});
  $$('.sp').forEach(split);
  $$('[data-ph]').forEach(el=>el.placeholder=t(el.dataset.ph));
  $$('[data-ia]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.ia)));
  $$('[data-q]').forEach(el=>el.textContent=t(el.dataset.q));
  $$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L));
  document.title=t('meta_t');$('meta[name=description]').content=t('meta_d');
  $('#hintT').textContent=FINE?t('hero_hint'):t('hero_hint_t');
  $('#minP').textContent=CFG.MIN_PRICE;$('#draft').hidden=!CFG.PRICE_DRAFT;
  if(!CFG.EMAIL)$('#ftMail').hidden=true;
  updWa();$('#lbT').textContent=t(lbKey);
  requestAnimationFrame(()=>{fitHero();fitFoot()});
}
function updWa(){
  $$('.js-wa').forEach(a=>{
    const m=a.dataset.msg;let s=t('wa_hi');
    if(m==='project')s+=' '+t('p_cta')+'.';
    if(m==='style')s+=` ${t('wa_style')}: ${t(lbKey)}.`;
    a.href=wa(s);a.target='_blank';a.rel='noopener';
  });
}
$$('.lang button').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.l===L)return;L=b.dataset.l;try{localStorage.setItem('d13lang',L)}catch(e){}
  const m=$('#main');applyLang();
  if(!RM&&m.animate)m.animate([{filter:'blur(6px)',opacity:.4},{filter:'blur(0)',opacity:1}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
  $$('.sp.in').forEach(e=>e.classList.add('in'));
}));

/* ---------- hero: one line on desktop ---------- */
const h1=$('#heroH');
function fitHero(){
  if(innerWidth<760){h1.style.whiteSpace='normal';h1.style.fontSize='clamp(44px,12.5vw,72px)';return}
  h1.style.whiteSpace='nowrap';h1.style.fontSize='100px';
  const r=document.createRange();r.selectNodeContents(h1);const w=r.getBoundingClientRect().width;
  const pe=h1.parentElement,cs=getComputedStyle(pe);const avail=pe.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  h1.style.fontSize=Math.min(160,Math.floor(100*avail/w*.99))+'px';
}
const ftBig=$('#ftBig');
function fitFoot(){ftBig.style.fontSize='100px';const w=ftBig.getBoundingClientRect().width;const pc=getComputedStyle(ftBig.parentElement);const a=ftBig.parentElement.clientWidth-parseFloat(pc.paddingLeft)-parseFloat(pc.paddingRight);ftBig.style.fontSize=Math.floor(100*a/w*.98)+'px'}

/* ---------- hero "Linterna": the visitor holds the light ---------- */
const hero=$('#hero'),dark=$('#dark'),dot=$('#lightDot');
let hx=.5,hy=.38,tx=.5,ty=.38,lux=0,lastX=null,lastY=null,touched=false,bloom=false,heroVis=true,rad=0,radT=0;
function baseR(){return Math.max(180,Math.min(innerWidth,innerHeight)*(innerWidth<760?.5:.42))}
function addLux(dx,dy){const d=Math.hypot(dx,dy);lux=Math.min(1,lux+d/(Math.hypot(innerWidth,innerHeight)*1.6))}
function heroMove(x,y){
  const r=hero.getBoundingClientRect();const nx=(x-r.left)/r.width,ny=(y-r.top)/r.height;
  if(lastX!=null)addLux(x-lastX,y-lastY);lastX=x;lastY=y;tx=nx;ty=ny;
  if(!touched){touched=true;hero.classList.add('live')}
}
hero.addEventListener('pointermove',e=>heroMove(e.clientX,e.clientY));
hero.addEventListener('touchmove',e=>{const p=e.touches[0];heroMove(p.clientX,p.clientY)},{passive:true});
hero.addEventListener('pointerleave',()=>{lastX=null});
let tPrev=performance.now(),tStart=tPrev;
function heroTick(now){
  const dt=Math.min(.05,(now-tPrev)/1000);tPrev=now;
  if(heroVis){
    if(!touched){ // idle: the light wanders over the face so the first second already reads
      const k=(now-tStart)/1000;tx=.5+Math.sin(k*.55)*.16;ty=.34+Math.sin(k*.9)*.08;lux=Math.min(1,lux+dt*.03);
    }
    if(!bloom&&lux>=1){bloom=true;hero.classList.add('bloom')}
    hx+=(tx-hx)*(touched?.18:.05);hy+=(ty-hy)*(touched?.18:.05);
    radT=bloom?Math.hypot(innerWidth,innerHeight)*1.3:baseR()*(1+lux*.55);
    rad+=(radT-rad)*(bloom?.035:.12);
    hero.style.setProperty('--x',(hx*100).toFixed(2)+'%');hero.style.setProperty('--y',(hy*100).toFixed(2)+'%');
    hero.style.setProperty('--r',rad.toFixed(0)+'px');
    dark.style.setProperty('--o',bloom?'.5':(.975-lux*.12).toFixed(3));
    if(touched){const r=hero.getBoundingClientRect();dot.style.transform=`translate(${hx*r.width}px,${hy*r.height}px)`}
    if(scrollY<innerHeight)setMeter(10+lux*30);
    smoke(dt);
  }
  requestAnimationFrame(heroTick);
}
/* smoke: soft drifting fog, lit by the torch */
const cv=$('#smoke'),cx=cv.getContext('2d');let P=[];
function sizeSmoke(){const s=.5;cv.width=Math.round(innerWidth*s);cv.height=Math.round(hero.clientHeight*s);P=Array.from({length:innerWidth<760?16:28},()=>mk(true))}
function mk(init){return{x:Math.random(),y:init?Math.random():1.1,r:.12+Math.random()*.22,v:.012+Math.random()*.02,a:Math.random()*6.28,w:.2+Math.random()*.5}}
function smoke(dt){
  if(RM)return;const W=cv.width,H=cv.height;cx.clearRect(0,0,W,H);
  for(const p of P){p.y-=p.v*dt;p.a+=dt*.3;p.x+=Math.sin(p.a)*.0006;if(p.y<-.3)Object.assign(p,mk(false));
    const d=Math.hypot(p.x-hx,(p.y-hy)*H/W);const lit=Math.max(0,1-d*2.2)*(bloom?.35:1);
    const al=(.025+lit*.11)*p.w;const R=p.r*W;const g=cx.createRadialGradient(p.x*W,p.y*H,0,p.x*W,p.y*H,R);
    g.addColorStop(0,`rgba(239,233,223,${al})`);g.addColorStop(1,'rgba(239,233,223,0)');cx.fillStyle=g;cx.fillRect(p.x*W-R,p.y*H-R,R*2,R*2)}
}

/* ---------- light meter = the narrative device ---------- */
const luxBar=$('#luxBar'),luxN=$('#luxN');let shownLux=-1;
function setMeter(v){v=Math.round(Math.max(10,Math.min(100,v)));if(v===shownLux)return;shownLux=v;luxBar.style.setProperty('--lux',v+'%');luxN.textContent=v+'%'}
const luxSecs=$$('[data-lux]');
function meterScroll(){
  if(scrollY<innerHeight*.6)return;
  const mid=innerHeight*.5;let a=luxSecs[0],b=null;
  for(const s of luxSecs){const r=s.getBoundingClientRect();if(r.top<=mid)a=s;else{b=s;break}}
  let v=+a.dataset.lux;
  if(b){const ra=a.getBoundingClientRect(),f=Math.max(0,Math.min(1,(mid-ra.top)/Math.max(1,ra.height)));v+=(+b.dataset.lux-v)*f}
  setMeter(v);
}

/* ---------- preloader: time-based, can't hang ---------- */
const pre=$('#pre'),preN=$('#preN');let preDone=false;const p0=performance.now(),DUR=RM?250:1500;
function preTick(){if(preDone)return;const p=Math.min(1,(performance.now()-p0)/DUR);preN.textContent=Math.round(p*100)+'%';if(p>=1)finish();else setTimeout(preTick,30)}
function finish(){if(preDone)return;preDone=true;preN.textContent='100%';pre.classList.add('done');document.body.classList.add('ready');revealHero()}
setTimeout(finish,3200);

/* ---------- reveals ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.classList.contains('num'))e.target.querySelectorAll('.cnt').forEach(count)}}),{rootMargin:'0px 0px -12% 0px'});
function revealHero(){$$('#hero .rv').forEach((e,i)=>setTimeout(()=>e.classList.add('in'),200+i*140));$$('.rv,.sp,.clip').forEach(e=>{if(!e.closest('#hero'))io.observe(e)})}
function count(el){const to=+el.dataset.to,dur=1600,s=performance.now();(function f(n){const p=Math.min(1,(n-s)/dur),e=1-Math.pow(1-p,4);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(f)})(s)}

/* ---------- pinned projects ---------- */
const pSec=$('#proyectos'),pIts=$$('.p-it'),pImgs=$$('#pImgs .p-img'),pBars=$$('#pBars i');let pI=-1;
function projects(){
  if(innerWidth<=900)return;
  const r=pSec.getBoundingClientRect(),p=Math.max(0,Math.min(.9999,-r.top/(r.height-innerHeight)));
  const n=pIts.length,i=Math.floor(p*n),f=p*n-i;
  pBars.forEach((b,j)=>b.style.setProperty('--f',j<i?1:j===i?f.toFixed(3):0));
  if(i===pI)return;
  pImgs.forEach((im,j)=>{im.classList.toggle('on',j===i);im.classList.toggle('was',j<i)});
  pIts.forEach((it,j)=>it.classList.toggle('on',j===i));pI=i;
}

/* ---------- process: line → shadow ---------- */
const cmp=$('#cmp'),cmpR=$('#cmpR');
cmpR.addEventListener('input',()=>{cmp.style.setProperty('--x',cmpR.value+'%');swept=true});
let swept=false;
new IntersectionObserver(([e],o)=>{if(e.isIntersecting&&!RM){o.disconnect();const s=performance.now();(function f(n){if(swept)return;const k=Math.min(1,(n-s)/2600);const v=38+Math.sin(k*Math.PI)*42;cmp.style.setProperty('--x',v+'%');cmpR.value=v;if(k<1)requestAnimationFrame(f)})(s)}},{threshold:.55}).observe(cmp);
const stepsEl=$('#steps'),stepEls=$$('.step');
function steps(){const r=stepsEl.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.78-r.top)/(r.height)));stepsEl.style.setProperty('--sp',p.toFixed(3));const k=Math.floor(p*stepEls.length+.15);stepEls.forEach((s,j)=>s.classList.toggle('on',j<k))}

/* ---------- archive: filter + lightbox ---------- */
const chips=$$('.chip'),bxs=$$('.bx');
chips.forEach(c=>c.addEventListener('click',()=>{chips.forEach(x=>x.setAttribute('aria-pressed',x===c));const f=c.dataset.f;bxs.forEach(b=>b.classList.toggle('dim',f!=='all'&&!b.dataset.c.split(' ').includes(f)))}));
const lb=$('#lb');
bxs.forEach(b=>b.addEventListener('click',()=>{lbKey=b.dataset.k;$('#lbImg').src='img/'+b.dataset.img+'-1600.jpg?v=2';$('#lbImg').alt=b.querySelector('img').alt;$('#lbK').textContent='Daniel13 · Black & Grey';$('#lbT').textContent=t(lbKey);updWa();if(lb.showModal)lb.showModal()}));
$('#lbX').addEventListener('click',()=>lb.close());lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});

/* ---------- marquee with scroll velocity ---------- */
const mqT=$('#mqT');mqT.innerHTML+=mqT.innerHTML;let mqX=0,vel=0,mqLY=scrollY;
function mq(dt){vel+=(Math.abs(scrollY-mqLY)-vel)*.1;mqLY=scrollY;mqX-=(40+vel*6)*dt;const w=mqT.scrollWidth/2;if(-mqX>=w)mqX+=w;mqT.style.transform=`translate3d(${mqX}px,0,0)`}

/* ---------- booking → WhatsApp ---------- */
$('#bk').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);
  const ev=f.get('e');const lines=[t('wa_hi'),`${t('wa_zone')}: ${t(f.get('z'))}`,`${t('wa_size')}: ${t(f.get('t'))}`,`${t('wa_style')}: ${t(f.get('s'))}`,`${t('wa_studio')}: ${ev==='e_any'?t('e_any'):ev}`];
  const idea=$('#idea').value.trim();if(idea)lines.push(`${t('wa_idea')}: ${idea}`);
  window.open(wa(lines.join('\n')),'_blank','noopener')});

/* ---------- WhatsApp widget ---------- */
const ww=$('#ww');const wwT=o=>{ww.classList.toggle('open',o);$('#wwB').setAttribute('aria-expanded',o)};
$('#wwB').addEventListener('click',()=>wwT(!ww.classList.contains('open')));$('#wwX').addEventListener('click',()=>wwT(false));
$$('[data-q]').forEach(b=>b.addEventListener('click',()=>window.open(wa(t('wa_hi')+' '+t(b.dataset.q)),'_blank','noopener')));
$('#wwF').addEventListener('submit',e=>{e.preventDefault();const v=$('#wwIn').value.trim();window.open(wa(v||t('wa_hi')),'_blank','noopener')});
addEventListener('keydown',e=>{if(e.key==='Escape')wwT(false)});

/* ---------- legal ---------- */
const lg=$('#legal');$$('.js-legal').forEach(b=>b.addEventListener('click',()=>lg.showModal&&lg.showModal()));$('#legalX').addEventListener('click',()=>lg.close());

/* ---------- cursor + magnetic ---------- */
const cur=$('#cur'),curS=cur.querySelector('span');let mx=-100,my=-100,cxp=-100,cyp=-100;
if(FINE){
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;cur.classList.add('on')});
  const lab=(sel,k)=>$$(sel).forEach(el=>{el.addEventListener('pointerenter',()=>{cur.classList.add('big');curS.textContent=typeof k==='function'?k():t(k)});el.addEventListener('pointerleave',()=>cur.classList.remove('big'))});
  lab('#cmp','r_drag');lab('.bx',()=>L==='en'?'View':'Ver');lab('#pImgs',()=>L==='en'?'Scroll':L==='ca'?'Baixa':'Baja');
  hero.addEventListener('pointerenter',()=>cur.classList.add('off'));hero.addEventListener('pointerleave',()=>cur.classList.remove('off'));
  $$('.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.28}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
}

/* ---------- parallax ---------- */
const pxs=$$('.px');
function parallax(){pxs.forEach(im=>{const r=im.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const p=(r.top+r.height/2-innerHeight/2)/innerHeight;im.style.transform=`translate3d(0,${(-p*6-6).toFixed(2)}%,0)`})}

/* ---------- nav hide ---------- */
const nav=$('#nav');let ly=scrollY;
function navHide(){const y=scrollY;if(y>innerHeight*.8&&y>ly+4)nav.classList.add('hide');else if(y<ly-4||y<innerHeight*.8)nav.classList.remove('hide');ly=y}

/* ---------- scroll + loop ---------- */
function onScroll(){projects();steps();parallax();navHide();meterScroll()}
new IntersectionObserver(([e])=>heroVis=e.isIntersecting).observe(hero);
let lt=performance.now();function loop(n){const dt=Math.min(.05,(n-lt)/1000);lt=n;if(!RM)mq(dt);if(FINE){cxp+=(mx-cxp)*.22;cyp+=(my-cyp)*.22;cur.style.transform=`translate(${cxp}px,${cyp}px)`}requestAnimationFrame(loop)}

/* ---------- init ---------- */
applyLang();sizeSmoke();rad=baseR();
addEventListener('resize',()=>{fitHero();fitFoot();sizeSmoke();onScroll()});
addEventListener('scroll',onScroll,{passive:true});
document.fonts&&document.fonts.ready.then(()=>{fitHero();fitFoot()});
requestAnimationFrame(heroTick);requestAnimationFrame(loop);onScroll();preTick();
addEventListener('load',()=>{
  if(window.Lenis&&!RM){const le=new Lenis({lerp:.1,smoothWheel:true});le.on('scroll',onScroll);(function r(n){le.raf(n);requestAnimationFrame(r)})(performance.now());
    $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2)return;const el=$(id);if(!el)return;e.preventDefault();le.scrollTo(el,{offset:0,duration:1.4})}));}
});
})();
