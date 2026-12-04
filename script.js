const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

/* Almacenamiento local protegido (algunos navegadores lo bloquean) */
const store = {
  get(key){ try{ return localStorage.getItem(key); }catch(e){ return null; } },
  set(key,val){ try{ localStorage.setItem(key,val); }catch(e){} },
  sget(key){ try{ return sessionStorage.getItem(key); }catch(e){ return null; } },
  sset(key,val){ try{ sessionStorage.setItem(key,val); }catch(e){} }
};

let enteredPin = "";
let accessPin = store.get("ourPagePin") || "1518";

const themes = {
  blue:["#4388f5","67,136,245"], red:["#d9587a","217,88,122"],
  yellow:["#e0b43a","224,180,58"], green:["#2cc77b","44,199,123"],
  purple:["#9560ef","149,96,239"], orange:["#f08c6a","240,140,106"]
};

/* ===== PIN ===== */
function updateDots(){ $$("#pinDots i").forEach((dot,i)=>dot.classList.toggle("filled",i<enteredPin.length)); }
function attemptPin(){
  if(enteredPin===accessPin){
    unlock();
  } else {
    $("#pinError").textContent="Ese código no coincide. Inténtelo otra vez ♡";
    $("#pinError").classList.add("wrong"); enteredPin=""; updateDots();
    setTimeout(()=>$("#pinError").classList.remove("wrong"),500);
  }
}
function unlock(){
  $("#pinScreen").classList.add("hidden"); $("#site").classList.remove("hidden");
  store.sset("unlocked","yes");
  startEffects(); startCounter(); observeSections(); startCarousel();
  startMusic();
  $("#musicPill").classList.remove("hidden");
}
$("#keypad").addEventListener("click",e=>{
  const key=e.target.closest("button")?.dataset.key;if(!key)return;
  if(key==="clear")enteredPin=enteredPin.slice(0,-1);
  else if(key==="enter"){if(enteredPin.length===4)attemptPin();else $("#pinError").textContent="Complete los 4 dígitos ♡";return;}
  else if(enteredPin.length<4)enteredPin+=key;
  updateDots();$("#pinError").textContent="Ingrese el código de 4 dígitos";
  if(enteredPin.length===4)setTimeout(attemptPin,180);
});
document.addEventListener("keydown",e=>{
  if($("#pinScreen").classList.contains("hidden"))return;
  if(/^[0-9]$/.test(e.key)&&enteredPin.length<4){enteredPin+=e.key;updateDots();if(enteredPin.length===4)setTimeout(attemptPin,180);}
  if(e.key==="Backspace"){enteredPin=enteredPin.slice(0,-1);updateDots();}
});
/* ===== Efectos ===== */
function startEffects(){
  if(window.heartTimer)return;
  window.heartTimer=setInterval(()=>{
    const h=document.createElement("span");h.className="particle";h.textContent=Math.random()>.5?"♡":"✦";
    h.style.left=Math.random()*100+"%";h.style.fontSize=(10+Math.random()*15)+"px";
    h.style.animationDuration=(6+Math.random()*5)+"s";$("#hearts").append(h);
    setTimeout(()=>h.remove(),11000);
  },1250);
}
function startCounter(){
  if(window.counterTimer)return;
  const start=new Date(2025,3,29);
  function tick(){
    const diff=Math.max(0,Date.now()-start.getTime());
    const days=Math.floor(diff/86400000),hours=Math.floor(diff%86400000/3600000),mins=Math.floor(diff%3600000/60000),secs=Math.floor(diff%60000/1000);
    $("#days").textContent=days.toLocaleString("es-CL");$("#hours").textContent=String(hours).padStart(2,"0");
    $("#minutes").textContent=String(mins).padStart(2,"0");$("#seconds").textContent=String(secs).padStart(2,"0");
  }
  tick();window.counterTimer=setInterval(tick,1000);
}
function observeSections(){
  if(window.sectionsObserved)return;
  window.sectionsObserved=true;
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}}),{threshold:.12});
  $$(".section-heading,.music-card,.letter-card,.carousel,.date-card,.rank-card,.milestones").forEach(el=>{el.classList.add("reveal");io.observe(el)});
}

/* ===== Carrusel de fotos ===== */
let slideIndex=0;
let slideTimer=null;
function startCarousel(){
  if(window.carouselReady)return;
  window.carouselReady=true;
  const slides=$$("#carouselTrack .photo-card");
  const dotsBox=$("#carouselDots");
  slides.forEach((_,i)=>{
    const b=document.createElement("button");
    b.className="dot";b.setAttribute("aria-label","Ir a la foto "+(i+1));
    b.addEventListener("click",()=>{goTo(i);restartAuto()});
    dotsBox.append(b);
  });
  function goTo(i){
    slideIndex=(i+slides.length)%slides.length;
    $("#carouselTrack").style.transform=`translateX(-${slideIndex*100}%)`;
    $$(".dot").forEach((d,k)=>d.classList.toggle("active",k===slideIndex));
  }
  function restartAuto(){
    clearInterval(slideTimer);
    slideTimer=setInterval(()=>goTo(slideIndex+1),4800);
  }
  $("#prevSlide").addEventListener("click",()=>{goTo(slideIndex-1);restartAuto()});
  $("#nextSlide").addEventListener("click",()=>{goTo(slideIndex+1);restartAuto()});
  const carousel=$("#carousel");
  carousel.addEventListener("mouseenter",()=>clearInterval(slideTimer));
  carousel.addEventListener("mouseleave",restartAuto);
  // Deslizar con el dedo en el teléfono
  let startX=null;
  carousel.addEventListener("touchstart",e=>{startX=e.touches[0].clientX},{passive:true});
  carousel.addEventListener("touchend",e=>{
    if(startX===null)return;
    const dx=e.changedTouches[0].clientX-startX;
    if(Math.abs(dx)>40){goTo(slideIndex+(dx<0?1:-1));restartAuto()}
    startX=null;
  });
  goTo(0);restartAuto();
}

/* ===== Personalizar ===== */
$("#openSettings").addEventListener("click",()=>{$("#settingsPanel").classList.add("open");$("#settingsBackdrop").classList.add("show")});
function closeSettings(){$("#settingsPanel").classList.remove("open");$("#settingsBackdrop").classList.remove("show")}
$("#closeSettings").addEventListener("click",closeSettings);
$("#settingsBackdrop").addEventListener("click",closeSettings);
function applyTheme(name){
  const [color,rgb]=themes[name];
  document.documentElement.style.setProperty("--accent",color);
  document.documentElement.style.setProperty("--accent-rgb",rgb);
  $$(".theme-grid button").forEach(b=>b.classList.toggle("selected",b.dataset.theme===name));
}
$$(".theme-grid button").forEach(btn=>btn.addEventListener("click",()=>{
  applyTheme(btn.dataset.theme);
  store.set("ourPageTheme",btn.dataset.theme);
  toast("Tema actualizado ♡");
}));
const savedTheme=store.get("ourPageTheme");
if(savedTheme&&themes[savedTheme])applyTheme(savedTheme);

function setSection(id,on){const section=$(id);if(section)section.classList.toggle("hidden",!on);}
$("#toggleCounter").addEventListener("change",e=>{setSection("#nuestro-dia",e.target.checked);store.set("showCounter",e.target.checked)});
if(store.get("showCounter")==="false"){$("#toggleCounter").checked=false;setSection("#nuestro-dia",false)}
$("#savePin").addEventListener("click",()=>{
  const value=$("#newPin").value.trim();
  if(!/^\d{4}$/.test(value)){toast("El PIN debe tener exactamente 4 números.");return;}
  accessPin=value;store.set("ourPagePin",value);$("#newPin").value="";toast("Nuevo PIN guardado ♡");
});
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}

/* ===== Visor de fotos ===== */
$$(".photo-card").forEach(card=>card.addEventListener("click",()=>{
  $("#lightboxImage").src=card.dataset.photo;$("#lightbox").classList.remove("hidden");
}));
function closeLightbox(){$("#lightbox").classList.add("hidden");$("#lightboxImage").src=""}
$("#closeLightbox").addEventListener("click",closeLightbox);
$("#lightbox").addEventListener("click",e=>{if(e.target.id==="lightbox")closeLightbox()});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){closeLightbox();closeSettings()}
});

/* Si ya desbloqueó antes en esta sesión, entra directo */
if(store.sget("unlocked")==="yes"){
  unlock();
}
