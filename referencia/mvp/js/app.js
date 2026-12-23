{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const T=s=>String(s).replace(/\$([^$]+)\$/g,(m,x)=>{try{return katex.renderToString(x,{throwOnError:false})}catch(e){return '<i>'+esc(x)+'</i>'}});
const ITEMS=LECCIONES.flatMap(l=>l.q), Q=Object.fromEntries(ITEMS.map(q=>[q.id,q]));
const barajar=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const semilla=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hoy=(d=0)=>{const x=new Date();x.setDate(x.getDate()+d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};

/* ---------- estado (en este navegador) ---------- */
const CL='lambda-v1';
let E={id:Math.random().toString(36).slice(2,8).padEnd(6,'0'),alias:'',r:{},h:{},xp:0,dias:[],muestra:[],lib:false,son:true};
try{E={...E,...JSON.parse(localStorage.getItem(CL)||'{}')}}catch(e){}
const guardar=()=>{try{localStorage.setItem(CL,JSON.stringify(E))}catch(e){}};
const racha=()=>{let n=0,d=E.dias.includes(hoy())?0:-1;while(E.dias.includes(hoy(d))){n++;d--}return n};
const hecho=l=>E.h[l.id]!=null;
const abierta=i=>E.lib||i===0||hecho(LECCIONES[i])||hecho(LECCIONES[i-1]);
const actual=()=>{const i=LECCIONES.findIndex(l=>!hecho(l));return i<0?LECCIONES.length-1:i};
const tema=l=>TEMAS.find(t=>l.id.startsWith(t.id+'_')), nivel=l=>NIVELES[l.id.split('_')[1]];

/* ---------- ruta ---------- */
const POS=[[58.06,86.12],[73.16,78.07],[64.99,70.02],[41.76,61.97],[26.81,53.92],[35.17,45.87],[58.43,37.82],[73.22,29.76],[64.68,21.71]];
const LET=[[4,90.6],[4,67],[55,42.4]],LLA=[[25,89.8],[41,82.5],[36,82.5],[74,65],[59,57.2],[70,58],[25,40.6],[40,32.6],[32,24.6]];
const estrellas=h=>h>=6?3:h>=4?2:1;
const senda=(()=>{const P=POS.map(p=>[p[0],p[1]*3.85]),Q=[[52,358],...P];return n=>{let d='';for(let i=0;i<n;i++){const a=Q[Math.max(0,i-1)],b=Q[i],c=Q[i+1],e=Q[Math.min(Q.length-1,i+2)];if(!i)d='M'+b;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return d}})();
function ruta(){
  const n=$('#nodos'),a=actual();n.innerHTML=`<svg class="sd" viewBox="0 0 100 385" aria-hidden="true"><path d="${senda(9)}"/><path class="h" d="${senda(LECCIONES.every(hecho)?9:a+1)}"/></svg>`;
  TEMAS.forEach((t,i)=>{const s=el('div','sg '+t.c,`<b>${t.n}</b><i>${t.zona}</i>`);s.style.cssText=`left:${LET[i][0]}%;top:${LET[i][1]}%`;n.append(s)});
  LECCIONES.map((l,i)=>[l,i]).reverse().forEach(([l,i])=>{
    const d=el('div','nd '+tema(l).c+(hecho(l)?' done':'')+(i===a&&!hecho(l)?' now':'')+(abierta(i)?'':' lock'));d.style.cssText=`left:${POS[i][0]}%;top:${POS[i][1]}%`;
    const b=el('button','',`<img src="img/${l.img}.webp" alt="">`);b.setAttribute('aria-label',`${tema(l).n}, ${nivel(l)}: ${l.t}${hecho(l)?', completada':abierta(i)?'':', bloqueada'}`);b.onclick=()=>ficha(i);
    d.append(b,el('em','',nivel(l)+(hecho(l)?'<u>'+[1,2,3].map(k=>`<img src="img/estrella.webp" alt="" class="${k<=estrellas(E.h[l.id])?'':'vac'}">`).join('')+'</u>':'')));n.append(d)});
  const L=$('#ll');L.style.left=LLA[a][0]+'%';L.style.top=LLA[a][1]+'%';
  $('#hr').textContent=racha();$('#hx').textContent=E.xp;
  const l=LECCIONES[a],fin=LECCIONES.every(hecho);
  $('#asi').innerHTML=`<h2>${fin?'Llegaste a la cumbre':'Sigue: '+l.t}</h2><p>${fin?'Repasa tus errores en el mapa de conceptos.':tema(l).n+', nivel de '+nivel(l).toLowerCase()+(DEMOS[l.id]?'. Primero la ves, luego la demuestras.':'. Seis preguntas.')}</p><button class="b">${fin?'Repetir la última':'Empezar'}</button>`;
  $('#asi button').onclick=()=>empezar(a);
}
const irA=()=>{if($('#ruta').hidden)return;const r=$('#ruta').getBoundingClientRect(),y=r.top+scrollY+r.height*POS[actual()][1]/100-innerHeight*.56;scrollTo(0,Math.max(0,y))};
function ficha(i){
  const l=LECCIONES[i],D=$('#ho'),ok=abierta(i),h=E.h[l.id];
  D.innerHTML=`<img src="img/${l.img}.webp" alt=""><h2 id="hot">${l.t}</h2><p>${tema(l).n}, nivel de ${nivel(l).toLowerCase()}. ${ok?(h!=null?`Tu mejor resultado: ${h}/6.`:(DEMOS[l.id]?'Demostración viva y seis retos.':'Seis preguntas.')):'Completa el nivel anterior para abrirlo.'}</p>`;
  if(ok){const b=el('button','b',h!=null?'Practicar otra vez':'Empezar');b.onclick=()=>{D.close();empezar(i)};D.append(b)}
  const c=el('button','b g',ok?'Ahora no':'Entendido');c.onclick=()=>D.close();D.append(c);D.showModal();
}
$('#ho').onclick=e=>{if(e.target===$('#ho'))$('#ho').close()};

/* ---------- lección ---------- */
let S=null,V=null,t0=0,oc=0,tOc=0;   // S: sesión serializable, V: vista de la pregunta
document.addEventListener('visibilitychange',()=>{if(document.hidden)tOc=Date.now();else if(tOc){oc+=Date.now()-tOc;tOc=0}});
let ac;const tono=(fs,d=.11)=>{if(!E.son)return;try{ac=ac||new (window.AudioContext||webkitAudioContext)();fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*d;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d*1.9);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d*2)})}catch(e){}};
const cu=()=>$('#cu>div'),pi=()=>$('#pi>div');
function empezar(i){const l=LECCIONES[i];S={li:i,cola:l.q.map(q=>q.id),tot:l.q.length,ok:0,xp:0,vistos:[],ini:Date.now(),guia:true,esc:0};abrir()}
function practicar(ids,t){if(!ids.length)return;S={li:-1,t,cola:barajar(ids).slice(0,8),ok:0,xp:0,vistos:[],ini:Date.now(),guia:false};S.tot=S.cola.length;abrir()}
function abrir(){$('#le').hidden=false;$('#app').inert=true;document.body.style.overflow='hidden';S.guia?guia():pregunta();$('#sal').focus({preventScroll:true})}
function cerrar(){S=V=null;$('#le').hidden=true;$('#app').inert=false;document.body.style.overflow='';todo();irA()}
$('#sal').onclick=()=>{if(!S||!S.vistos.length||S.fin||S.guia)return cerrar();const D=$('#ho');D.innerHTML='<img src="img/llama-triste.webp" alt=""><h2 id="hot">¿Salir de la lección?</h2><p>Tus respuestas quedan registradas, pero el nivel no se completa.</p>';const a=el('button','b t','Seguir aquí'),b=el('button','b g','Salir');a.onclick=()=>D.close();b.onclick=()=>{D.close();cerrar()};D.append(a,b);D.showModal()};
const pintaSon=()=>{$('#son').setAttribute('aria-pressed',E.son);$('#ond').setAttribute('d',E.son?'M17 8.5a5 5 0 0 1 0 7':'M16 9.5 21 14.5M21 9.5 16 14.5')};$('#son').onclick=()=>{E.son=!E.son;guardar();pintaSon()};pintaSon();
const avance=()=>{const p=S.fin?100:100*(1-S.cola.length/S.tot);$('.pr i').style.width=Math.max(4,p)+'%';$('.pr').setAttribute('aria-valuenow',Math.round(p))};
function boton(txt,f,dis){$('#pi').className='';pi().innerHTML='';const b=el('button','b t',txt);b.id='ok';b.disabled=!!dis;b.onclick=f;pi().append(b);return b}

/* cuaderno: una demostración que se revela paso a paso, apta para proyectar */
function lineas(id){const q=Q[id],s=SOL[id];if(q.t==='order')return q.s.map((f,i)=>[f,s.j[i]]);
  if(q.t==='fill'){let k=0;return[...q.l.map(l=>[l.replace(/▢/g,()=>q.b[k++]),'']),...s.c.map(c=>['',c])]}
  return[...q.l.map((l,i)=>[i===q.bad?s.fix:l,'']),...s.c.slice(-1).map(c=>['',c])]}
function presentar(){
  const L=lineas(S.pres),c=cu(),n=S.paso;$('.pr i').style.width=100*n/L.length+'%';
  c.innerHTML=`<p class="nv">${tema({id:S.pres}).n}</p><h2>${CUADERNO[S.pres]}</h2><ol class="ca gr">${L.slice(0,n).map(([f,j])=>`<li>${f?`<div>${T(f)}</div>`:''}${j?`<p>${T(j)}</p>`:''}</li>`).join('')}</ol>`;
  requestAnimationFrame(()=>{$('#cu').scrollTop=1e6});
  const b=boton(n<L.length?'Siguiente paso':'Cerrar',()=>{if(n<L.length){S.paso++;presentar()}else cerrar()});
  if(n>1){const a=el('button','b g','Volver un paso');a.onclick=()=>{S.paso--;presentar()};pi().append(a)}b.focus({preventScroll:true});
}
function guia(){
  if(S.pres)return presentar();
  if(DEMOS[LECCIONES[S.li].id])return escena();
  const l=LECCIONES[S.li],g=l.guia,c=cu();avance();$('#cu').scrollTop=0;
  c.innerHTML='<div class="gu">'+(g.fig?'<canvas class="w" id="nube" width="1200" height="680" aria-label="Nube de puntos en tres dimensiones con sus ejes principales"></canvas><small>Arrastra para girar la nube. Eje magenta: primer componente.</small>':'<img src="img/llama-piensa.webp" alt="">')+`<h2>${g.h}</h2><p>${T(g.p)}</p><div class="fo">${T(g.f)}</div></div>`;
  if(g.fig)nube($('#nube'));boton('Vamos',()=>{S.guia=false;pregunta()});
}
/* demostración viva: escenas que arman la fórmula antes de las preguntas */
function escena(){
  const D=DEMOS[LECCIONES[S.li].id],n=S.esc||0,x=D[n],c=cu();$('.pr i').style.width=Math.max(4,100*n/D.length)+'%';$('#cu').scrollTop=0;
  c.innerHTML=`<p class="nv">Demostración viva, escena ${n+1} de ${D.length}</p><h2>${x.h}</h2><p class="tx">${T(x.p)}</p><div class="fo">${T(x.f)}</div><p class="me">${T(x.m)}</p><div id="fig"></div>`;
  const sigue=()=>{S.esc=n+1;if(S.esc>=D.length){if(S.solo)return cerrar();S.guia=false;pregunta()}else escena()};
  boton('Haz la prueba para seguir',sigue,true);
  const mu=el('button','b g','Muéstrame cómo');pi().append(mu);
  mu.onclick=()=>{mu.disabled=true;const de=S,esp=t=>new Promise(r=>setTimeout(r,t)),vivo=()=>S===de&&(S.esc||0)===n&&!ya;(async()=>{
    const pz=[...F.querySelectorAll('.pzs .pz')];for(const b of pz){if(!vivo())return;b.click();await esp(1500)}
    for(const [i,v] of x.sol||[]){const e=F.querySelectorAll('input')[i],a=+e.value;for(let k=1;k<=40;k++){if(!vivo())return;const t=k/40,s=t*t*(3-2*t);e.value=a+(v-a)*s;e.dispatchEvent(new Event('input'));await esp(28)}await esp(250)}})()};
  // solo se da por lograda si la condición se mantiene al detenerse
  const F=$('#fig'),de=S;let ya=false,cumple=false,rel=0;
  ['input','pointermove','pointerdown'].forEach(t=>F.addEventListener(t,e=>{if(t==='input'||e.buttons)cumple=false},true));
  const logro=()=>{if(ya||!cumple||S!==de||(S.esc||0)!==n)return;ya=true;tono([523,784]);$('#pi').className='si';pi().innerHTML=`<div class="fb" role="status"><img src="img/llama-feliz.webp" alt=""><div><h3>Lo encontraste</h3><p>${T(x.y)}</p></div></div>`;const k=el('button','b t',n===D.length-1?(S.solo?'Terminar':'Ir a los retos'):'Siguiente escena');k.id='ok';k.onclick=sigue;pi().append(k);F.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  x.fig(F,()=>{cumple=true;clearTimeout(rel);rel=setTimeout(logro,n===D.length-1?1400:600)},T);
}
function nube(cv){
  const x=cv.getContext('2d'),r=semilla(5),N=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283*r()),B=[[.82,.38,.43],[-.5,.84,.21],[-.28,-.39,.88]],P=[];
  for(let i=0;i<130;i++){const s=[N()*1.25,N()*.55,N()*.28];P.push([0,1,2].map(k=>s[0]*B[0][k]+s[1]*B[1][k]+s[2]*B[2][k]))}
  const spr=['#17a9b3','#ffb92e'].map(c=>{const o=document.createElement('canvas');o.width=o.height=64;const q=o.getContext('2d'),g=q.createRadialGradient(24,20,2,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.25,c);g.addColorStop(1,c==='#17a9b3'?'#07515a':'#a86300');q.fillStyle=g;q.beginPath();q.arc(32,32,31,0,7);q.fill();return o});
  let a=.5,b=.3,dr=null,vivo=!matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pr=p=>{const X=p[0]*Math.cos(a)+p[2]*Math.sin(a),z=-p[0]*Math.sin(a)+p[2]*Math.cos(a),Y=p[1]*Math.cos(b)-z*Math.sin(b),Z=p[1]*Math.sin(b)+z*Math.cos(b),k=170*7/(7+Z);return[600+X*k,340-Y*k,Z,k/170]};
  const eje=(v,L,c,w)=>{const p=pr(v.map(u=>u*L)),q=pr(v.map(u=>-u*L));x.strokeStyle=c;x.fillStyle=c;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(p[0],p[1]);x.stroke();const g=Math.atan2(p[1]-q[1],p[0]-q[0]);x.beginPath();x.moveTo(p[0]+34*Math.cos(g),p[1]+34*Math.sin(g));x.lineTo(p[0]+20*Math.cos(g+2),p[1]+20*Math.sin(g+2));x.lineTo(p[0]+20*Math.cos(g-2),p[1]+20*Math.sin(g-2));x.fill()};
  const pinta=()=>{x.clearRect(0,0,1200,680);const R=P.map((p,i)=>[...pr(p),i]).sort((u,v)=>v[2]-u[2]);const d=f=>R.filter(f).forEach(p=>{const s=30*p[3];x.drawImage(spr[p[4]%5?0:1],p[0]-s/2,p[1]-s/2,s,s)});d(p=>p[2]>0);eje(B[2],.9,'#7a3690',8);eje(B[1],1.5,'#c98508',10);eje(B[0],2.7,'#d81b60',14);d(p=>p[2]<=0)};
  const paso=()=>{if(!cv.isConnected)return;if(vivo&&!dr){a+=.006;pinta()}requestAnimationFrame(paso)};
  cv.onpointerdown=e=>{dr=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);vivo=false};cv.onpointermove=e=>{if(!dr)return;a-=(e.clientX-dr[0])*.01;b=Math.max(-1.4,Math.min(1.4,b+(e.clientY-dr[1])*.01));dr=[e.clientX,e.clientY];pinta()};cv.onpointerup=cv.onpointercancel=()=>dr=null;pinta();paso();
}

const tabla=t=>{const f=v=>v.toFixed(2);return `<table><tr>${t.h.map(h=>`<th>${h}</th>`).join('')}</tr>${t.r.map(r=>'<tr>'+r.map((v,i)=>typeof v==='number'?`<td class="${v>.4?'h':''}" style="${v>.4?`background:color-mix(in srgb,#9c0f43 ${Math.round(v*100)}%,#d81b60)`:''}">${f(v)}</td>`:`<td>${v}</td>`).join('')+'</tr>').join('')}</table>`};
function pregunta(){
  if(!S.cola.length)return final();
  const q=Q[S.cola[0]],c=cu();avance();$('#cu').scrollTop=0;t0=Date.now();oc=0;
  c.innerHTML=`<p class="nv">${S.vistos.includes(q.id)?'Otra oportunidad':NIVELES[q.id.split('_')[1][0]]}</p><h2>${T(q.q)}</h2>${q.tb?tabla(q.tb):''}`;
  const z=el('div');c.append(z);const b=boton('Comprobar',()=>revisar(),true);
  V=TIPOS[q.t](q,z,v=>{b.disabled=!v});
}
/* Cada tipo dibuja y devuelve ver(): {ok, res?} y marca la solución */
const TIPOS={
 mc(q,z,on){let s=-1;const o=barajar(q.o.map((_,i)=>i)),w=el('div','op');o.forEach(i=>{const b=el('button','',T(q.o[i]));b.dataset.i=i;b.onclick=()=>{s=i;w.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b));on(1)};w.append(b)});z.append(w);
  return()=>{w.querySelectorAll('button').forEach(b=>{b.disabled=true;b.classList.remove('sel');if(+b.dataset.i===0)b.classList.add('bien');else if(+b.dataset.i===s)b.classList.add('mal')});return{ok:s===0,tu:T(q.o[s]),w:s}}},
 num(q,z,on){const w=el('div','nu',`<input id="num" inputmode="decimal" autocomplete="off" aria-label="Tu respuesta" placeholder="0">${q.u?`<b>${q.u}</b>`:''}`);z.append(w);const i=w.querySelector('input'),v=()=>parseFloat(i.value.replace(',','.'));i.oninput=()=>on(!isNaN(v()));i.onkeydown=e=>{if(e.key==='Enter'&&!isNaN(v())){e.preventDefault();$('#ok').click()}};
  return()=>{i.disabled=true;let x=v();if(q.u==='%'&&x<=1&&q.a>1)x*=100;const ok=Math.abs(x-q.a)<=q.tol+1e-9;i.classList.add(ok?'bien':'mal');return{ok,tu:esc(i.value)+(q.u?' '+q.u:''),res:'Respuesta: '+q.a+(q.u?' '+q.u:'')}}},
 order(q,z,on){let s=[];const L=el('div','sl'),K=el('div','bk'),o=barajar(q.s.map((_,i)=>i));if(o.every((v,i)=>v===i))o.reverse();const pinta=()=>{L.innerHTML='';s.forEach((i,p)=>{const b=el('button','pz',T(q.s[i]));b.onclick=()=>{s.splice(p,1);pinta()};L.append(b)});K.innerHTML='';o.filter(i=>!s.includes(i)).forEach(i=>{const b=el('button','pz',T(q.s[i]));b.onclick=()=>{s.push(i);pinta()};K.append(b)});on(s.length===q.s.length)};pinta();z.append(L,K);
  return()=>{const ok=s.every((v,i)=>v===i);const mal=[...s];s=q.s.map((_,i)=>i);pinta();L.querySelectorAll('button').forEach((b,i)=>{b.disabled=true;b.classList.add(mal[i]===i?'bien':'mal')});return{ok,res:ok?'':'Arriba está el orden correcto. En rosa, los pasos que tenías en otro lugar.'}}},
 fill(q,z,on){const B=barajar([...q.b.map((t,i)=>({t,i})),...q.x.map(t=>({t,i:-1}))]),h=q.b.map(()=>null);let k=0,n=0;const f=el('div','pf',q.l.map(l=>'<div>'+l.split('▢').map(T).join('\u0001')+'</div>').join('').replace(/\u0001/g,()=>`<button class="hu" data-n="${n++}" aria-label="Hueco ${n}"></button>`)),w=el('div','fi');
  const pinta=()=>{f.querySelectorAll('.hu').forEach((b,i)=>{b.innerHTML=h[i]!=null?T(B[h[i]].t):'';b.classList.toggle('sel',i===k)});w.querySelectorAll('.pz').forEach((b,i)=>b.classList.toggle('off',h.includes(i)));on(h.every(v=>v!=null))};
  f.querySelectorAll('.hu').forEach((b,i)=>b.onclick=()=>{h[i]=null;k=i;pinta()});B.forEach((o,i)=>{const b=el('button','pz',T(o.t));b.onclick=()=>{h[k]=i;const v=h.indexOf(null);k=v<0?k:v;pinta()};w.append(b)});z.append(f,w);pinta();
  return()=>{const m=h.map((v,i)=>B[v].i===i);h.forEach((_,i)=>h[i]=B.findIndex(o=>o.i===i));k=-1;pinta();f.querySelectorAll('.hu').forEach((b,i)=>{b.disabled=true;b.classList.add(m[i]?'bien':'mal')});w.remove();return{ok:m.every(Boolean)}}},
 error(q,z,on){let s=-1;const w=el('div','bk');q.l.forEach((l,i)=>{const b=el('button','ln',T(l));b.onclick=()=>{s=i;w.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('sel',j===i));on(1)};w.append(b)});z.append(w);
  return()=>{w.querySelectorAll('button').forEach((b,i)=>{b.disabled=true;b.classList.remove('sel');if(i===q.bad)b.classList.add('bien');else if(i===s)b.classList.add('mal')});return{ok:s===q.bad,tu:T(q.l[s]),lin:1}}},
 match(q,z,on){let a=null,e=0,n=0;const g=el('div','mt'),A=barajar(q.p.map((_,i)=>i));let D=barajar(A);const mk=(i,c)=>{const b=el('button','pz',T(q.p[i][c]));b.dataset.c=c;b.onclick=()=>{if(!a||a.c===c){g.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');a={i,c,b};return}
    const p=a;a=null;p.b.classList.remove('sel');if(p.i===i){[b,p.b].forEach(x=>{x.classList.add('bien');x.disabled=true});tono([660]);if(++n===q.p.length)on(1),$('#ok').click()}else{e++;tono([200]);[b,p.b].forEach(x=>{x.classList.add('mal');setTimeout(()=>x.classList.remove('mal'),500)})}};return b};
  A.forEach((i,r)=>g.append(mk(i,0),mk(D[r],1)));z.append(g);return()=>({ok:e===0,res:e?`Uniste todo, con ${e} ${e>1?'intentos fallidos':'intento fallido'}.`:''})},
 scree(q,z,on){let s=-1;const w=el('div','sc'),m=Math.max(...q.v);q.v.forEach((v,i)=>{const b=el('button','',`<span>${v}</span>`);b.style.setProperty('--h',v/m*100+'%');b.setAttribute('aria-label',`Componente ${i+1}, autovalor ${v}`);b.onclick=()=>{s=i;w.querySelectorAll('button').forEach((x,j)=>x.classList.toggle('on',j<=i));on(1);t.textContent=`Conservas ${i+1} de ${q.v.length}`};w.append(b)});const t=el('p','vr','Conservas 0 de '+q.v.length);z.append(w,t);
  return()=>{w.querySelectorAll('button').forEach((x,j)=>{x.disabled=true;x.classList.toggle('on',j<=q.a)});return{ok:s===q.a,res:`Se conservan ${q.a+1}.`}}},
 axis(q,z,on){const r=semilla(11),N=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283*r()),th=.6;let P=[];for(let i=0;i<34;i++){const u=N()*1.5,v=N()*.5;P.push([u*Math.cos(th)-v*Math.sin(th),u*Math.sin(th)+v*Math.cos(th)])}
  const mx=P.reduce((s,p)=>s+p[0],0)/34,my=P.reduce((s,p)=>s+p[1],0)/34;P=P.map(p=>[p[0]-mx,p[1]-my]);const va=a=>P.reduce((s,p)=>s+(p[0]*Math.cos(a)+p[1]*Math.sin(a))**2,0)/33;let M=0,am=0;for(let a=0;a<Math.PI;a+=.002)if(va(a)>M){M=va(a);am=a}
  let a=2.2,mv=false;z.innerHTML='<svg class="w" viewBox="-170 -125 340 250" role="img" aria-label="Nube de puntos con un eje giratorio"></svg><div class="vr"><span>Varianza sobre el eje</span><b></b></div><input type="range" id="gir" min="0" max="180" step="1" aria-label="Ángulo del eje">';const s=z.querySelector('svg'),i=z.querySelector('input'),k=42;
  const pinta=()=>{const c=Math.cos(a),n=Math.sin(a);s.innerHTML=P.map(p=>{const d=p[0]*c+p[1]*n;return `<line x1="${p[0]*k}" y1="${-p[1]*k}" x2="${d*c*k}" y2="${-d*n*k}" stroke="#d81b60" stroke-width="1.2" opacity=".45"/>`}).join('')+`<line x1="${-230*c}" y1="${230*n}" x2="${230*c}" y2="${-230*n}" stroke="#d81b60" stroke-width="5" stroke-linecap="round"/>`+P.map(p=>`<circle cx="${p[0]*k}" cy="${-p[1]*k}" r="5" fill="#14a3ad" stroke="#07515a" stroke-width="1.5"/>`).join('')+P.map(p=>{const d=p[0]*c+p[1]*n;return `<circle cx="${d*c*k}" cy="${-d*n*k}" r="3.2" fill="#ffb92e" stroke="#7a4b00" stroke-width=".8"/>`}).join('');z.querySelector('b').textContent=va(a).toFixed(2);i.value=Math.round(a*180/Math.PI)};
  const pt=e=>{const b=s.getBoundingClientRect();a=(Math.atan2(-(e.clientY-b.top-b.height/2),e.clientX-b.left-b.width/2)+2*Math.PI)%Math.PI;pinta();on(1)};s.onpointerdown=e=>{if(i.disabled)return;mv=true;s.setPointerCapture(e.pointerId);pt(e)};s.onpointermove=e=>mv&&pt(e);s.onpointerup=s.onpointercancel=()=>mv=false;i.oninput=()=>{a=i.value*Math.PI/180;pinta();on(1)};pinta();
  return()=>{const v=va(a);i.disabled=true;mv=false;a=am;pinta();return{ok:v>=.985*M,res:`Tu eje logró ${v.toFixed(2)}; el máximo es ${M.toFixed(2)}.`}}},
 sigmoid(q,z,on){let x=1.5;const X=v=>30+v*30,Y=p=>205-p*180,f=v=>1/(1+Math.exp(-(q.b0+q.b1*v)));let d='';for(let v=0;v<=10;v+=.1)d+=(d?'L':'M')+X(v).toFixed(1)+' '+Y(f(v)).toFixed(1);
  z.innerHTML=`<svg class="w" viewBox="0 0 345 240" role="img" aria-label="Curva logística"><path d="M30 25H335M30 205H335" stroke="currentColor" opacity=".25" stroke-width="2"/><g fill="currentColor" font-size="13" font-weight="700" text-anchor="middle"><text x="16" y="30">1</text><text x="16" y="210">0</text>${[0,2,4,6,8,10].map(v=>`<text x="${X(v)}" y="227">${v}</text>`).join('')}</g><path d="${d}" fill="none" stroke="#7a3690" stroke-width="7" stroke-linecap="round"/><line id="g1" stroke="#d81b60" stroke-width="2.5" stroke-dasharray="5 5"/><circle id="g2" r="11" fill="#d81b60" stroke="#fff" stroke-width="3"/></svg><div class="vr"><span>Valor de x</span><b></b></div><input type="range" id="sig" min="0" max="10" step="0.1" aria-label="Valor de x">`;
  const i=z.querySelector('input'),pinta=()=>{const L=z.querySelector('#g1'),C=z.querySelector('#g2');[['x1',X(x)],['x2',X(x)],['y1',205],['y2',Y(f(x))]].forEach(([k,v])=>L.setAttribute(k,v));C.setAttribute('cx',X(x));C.setAttribute('cy',Y(f(x)));z.querySelector('b').textContent=x.toFixed(1);i.value=x};i.oninput=()=>{x=+i.value;pinta();on(1)};pinta();
  return()=>{i.disabled=true;const v=x;x=q.a;pinta();return{ok:Math.abs(v-q.a)<=q.tol+1e-9,res:`Con x = ${v.toFixed(1)}, p = ${f(v).toFixed(2)}.`}}}
};
function solucion(q,v){
  const s=SOL[q.id],d=el('section','so'),w=!v.ok&&(v.lin?'Esa línea es correcta. El fallo está en otra.':s.w?.[v.w]);
  const pasos=q.t==='order'?q.s.map((f,i)=>`<li><div>${T(f)}</div><p>${s.j[i]}</p></li>`):s.c.map(c=>`<li><p>${T(c)}</p></li>`);
  d.innerHTML=(!v.ok&&v.tu?`<h3 class="x">Tu respuesta</h3><p class="r">${v.tu}</p>${w?`<p>${T(w)}</p>`:''}`:!v.ok&&v.res&&q.t!=='order'?`<h3 class="x">Tu intento</h3><p>${v.res}</p>`:'')+(!v.ok&&(q.t==='mc'||q.t==='num'||s.fix)?`<h3 class="v">${s.fix?'La línea corregida':'La correcta'}</h3><p class="r">${T(q.t==='mc'?q.o[0]:s.fix||q.a+(q.u?' '+q.u:''))}</p>`:'')+`<h3>El camino</h3><ol class="ca">${pasos.join('')}</ol>${v.ok?'':`<p class="rc"><b>Quédate con esto.</b> ${T(q.e)}</p>`}`;
  return d}
const BIEN=['¡Eso es!','Bien visto','Exacto','¡Vas subiendo!'],MAL=['Todavía no','Casi','Mira este paso'];
function revisar(){
  const q=Q[S.cola[0]],seg=Math.min(1295,Math.max(1,Math.round((Date.now()-t0-oc)/1000))),v=V(),pri=!S.vistos.includes(q.id);
  if(!E.r[q.id])E.r[q.id]={ok:v.ok?1:0,s:seg,n:1,d:v.ok?1:0};else if(!E.r[q.id].d){E.r[q.id].n=Math.min(35,E.r[q.id].n+1);if(v.ok)E.r[q.id].d=1}
  if(pri){S.vistos.push(q.id);if(v.ok)S.ok++}
  S.cola.shift();if(v.ok)S.xp+=pri?10:5;else S.cola.push(q.id);
  if(!E.dias.includes(hoy()))E.dias=[...E.dias,hoy()].slice(-400);guardar();avance();tono(v.ok?[523,659,784]:[262,196]);
  S.comb=v.ok&&pri?(S.comb||0)+1:0;
  $('#pi').className=v.ok?'si':'no';const R=a=>a[Math.random()*a.length|0],so=solucion(q,v),corta={num:()=>q.a+(q.u?' '+q.u:''),error:()=>'La línea '+(q.bad+1)+' tiene el error.'}[q.t];
  pi().innerHTML=`<div class="fb" role="status"><img src="img/llama-${v.ok?'feliz':'triste'}.webp" alt=""><div><h3>${v.ok?(S.comb>2?S.comb+' seguidas':R(BIEN)):R(MAL)}</h3><p>${v.ok?(q.t==='axis'?v.res+' ':'')+T(q.e):corta?'<b>Correcta:</b> '+corta():'Arriba ves la solución y cómo se llega.'}</p></div></div>`;
  const b=el('button','b'+(v.ok?' t':''),v.ok?'Continuar':'Ya lo entendí');b.id='ok';b.onclick=pregunta;pi().append(b);
  const mostrar=()=>{cu().append(so);so.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  if(v.ok){const m=el('button','b g','Ver el camino');m.onclick=()=>{m.remove();mostrar()};pi().append(m)}else mostrar();
  b.focus({preventScroll:true});
  V=null;
}
function final(){
  S.fin=true;avance();const n=S.vistos.length,l=LECCIONES[S.li];E.xp+=S.xp;if(l)E.h[l.id]=Math.max(E.h[l.id]||0,S.ok);guardar();
  const m=Math.max(1,Math.round((Date.now()-S.ini)/60000)),c=cu();$('#cu').scrollTop=0;
  c.innerHTML=`<div class="fin">${l?`<div class="es">${[1,2,3].map(k=>`<img src="img/estrella.webp" alt="" class="${k<=estrellas(S.ok)?'':'vac'}">`).join('')}</div>`:''}<img src="img/llama-feliz.webp" alt="Lambda celebra"><h2>${l?(S.li===LECCIONES.length-1?'¡Llegaste a la cumbre!':'¡Nivel superado!'):'Repaso terminado'}</h2><p>${l?l.t:S.t}</p><div class="re"><div><b>${S.ok}/${n}</b><span>al primer intento</span></div><div><b>+${S.xp}</b><span>puntos</span></div><div><b>${m}</b><span>${m>1?'minutos':'minuto'}</span></div></div></div>`;
  tono([523,659,784,1047],.13);['#d81b60','#ffb92e','#14a3ad','#7a3690','#fff1da'].flatMap(k=>Array(8).fill(k)).forEach(k=>{const f=el('i','cf');f.style.cssText=`left:${Math.random()*100}%;background:${k};--x:${(Math.random()*160-80)|0}px;animation-delay:${(Math.random()*.7).toFixed(2)}s`;c.append(f)});
  boton('Volver a la ruta',cerrar).focus({preventScroll:true});
}

/* ---------- conceptos ---------- */
const deC=k=>ITEMS.filter(q=>q.k.includes(k)),errados=()=>ITEMS.filter(q=>E.r[q.id]&&!E.r[q.id].ok).map(q=>q.id);
function conceptos(){
  $('#gr').innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+ARISTAS.map(([a,b])=>{const A=CONCEPTOS[a],B=CONCEPTOS[b];return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" vector-effect="non-scaling-stroke"/>`}).join('')+'</svg>';
  for(const k in CONCEPTOS){const c=CONCEPTOS[k],I=deC(k),n=I.filter(q=>E.r[q.id]?.ok).length,b=el('button',n/I.length>=.8?'m':'',`${c.n}<small>${n} de ${I.length}</small>`);b.style.cssText=`left:${c.x}%;top:${c.y}%;--p:${100*n/I.length}%`;b.onclick=()=>practicar(I.map(q=>q.id),c.n);$('#gr').append(b)}
  const e=errados();$('#rep').disabled=!e.length;$('#rep').textContent=e.length?`Repasar errores (${e.length})`:'Sin errores por repasar';
}
$('#rep').onclick=()=>practicar(errados(),'Repaso de errores');

/* ---------- cuaderno ---------- */
function cuaderno(){
  const C=$('#cq');C.innerHTML='';
  TEMAS.forEach(t=>{const li=LECCIONES.findIndex(l=>l.id===t.id+'_D'),s=el('div','cq '+t.c,`<h3>${t.n}</h3>`),v=el('button','vv',`<img src="img/${LECCIONES[li].img}.webp" alt=""><span><b>Demostración viva</b>${DEMOS[t.id+'_D']?.length} escenas para mover y descubrir</span>`);
    v.onclick=()=>{S={li,cola:[],tot:1,ok:0,xp:0,vistos:[],guia:true,esc:0,solo:true};abrir()};s.append(v);
    for(const id in CUADERNO)if(id.startsWith(t.id+'_')){const ab=E.lib||E.r[id],b=el('button','pz pb'+(ab?'':' ce'),`<span>${CUADERNO[id]}</span><small>${ab?lineas(id).length+' pasos':'Resuelve su reto'}</small>`);b.disabled=!ab;b.onclick=()=>{S={li:-1,cola:[],tot:1,vistos:[],guia:true,pres:id,paso:1};abrir()};s.append(b)}
    C.append(s)});
}
/* ---------- datos ----------
   Código: LAM1|id|alias|3 caracteres por ítem: acierto(1/0/-), segundos en base 36 (2) */
let SIM=null;
const codigo=()=>'LAM1|'+E.id+'|'+encodeURIComponent(E.alias.trim())+'|'+ITEMS.map(q=>{const r=E.r[q.id];return r?r.ok+r.s.toString(36).padStart(2,'0'):'-00'}).join('');
function leer(t){const p=t.trim().split('|');if(p.length!==4||p[0]!=='LAM1'||p[3].length!==ITEMS.length*3||!/^([01-][0-9a-z]{2})+$/.test(p[3])||!/^[a-z0-9]{6}$/.test(p[1]))return null;let al='';try{al=decodeURIComponent(p[2]).slice(0,24)}catch(e){}
  return{id:p[1],alias:al,r:ITEMS.map((_,i)=>{const c=p[3].slice(i*3,i*3+3);return c[0]==='-'?null:[+c[0],parseInt(c.slice(1),36)]})}}
function simular(){const r=semilla(2026),N=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.283*r()),par=ITEMS.map(()=>[.8+r()*1.1,-.35+N()*.8]);
  return Array.from({length:240},(_,j)=>{const g=N(),F={C:0,I:0,D:0};for(const k in F)F[k]=Math.sqrt(.5)*g+Math.sqrt(.5)*N();return{id:'SIM-'+String(j+1).padStart(3,'0'),alias:'simulado',r:ITEMS.map((q,i)=>{const[a,b]=par[i],n=q.id.split('_')[1][0],c=q.t==='mc'?.2:0,p=c+(1-c)/(1+Math.exp(-a*(F[n]-b)));return[r()<p?1:0,Math.min(900,Math.round(Math.exp(3.1+(n==='D'?.6:0)+N()*.5)))]})}})}
const muestra=()=>{if(SIM)return SIM;const yo=leer(codigo()),m=E.muestra.map(leer).filter(Boolean);return Object.keys(E.r).length&&!m.some(x=>x.id===yo.id)?[yo,...m]:m};
const media=a=>a.reduce((s,v)=>s+v,0)/a.length;
function corr(a,b){const x=media(a),y=media(b);let n=0,u=0,v=0;a.forEach((p,i)=>{n+=(p-x)*(b[i]-y);u+=(p-x)**2;v+=(b[i]-y)**2});return u*v>1e-12?n/Math.sqrt(u*v):null}
function datos(){
  const M=muestra(),C=M.filter(m=>m.r.every(Boolean)),k=ITEMS.length,tot=C.map(m=>m.r.reduce((s,v)=>s+v[0],0)),P=ITEMS.map((_,i)=>{const v=M.map(m=>m.r[i]).filter(Boolean);return v.length?media(v.map(x=>x[0])):null});
  let kr=null;if(C.length>2){const mt=media(tot),va=media(tot.map(t=>(t-mt)**2)),pq=ITEMS.reduce((s,_,i)=>{const p=media(C.map(m=>m.r[i][0]));return s+p*(1-p)},0);if(va>1e-12)kr=k/(k-1)*(1-pq/va)}
  const pv=P.filter(p=>p!=null);
  $('#kp').innerHTML=[[M.length,'participantes'],[C.length,'con las 54 respuestas'],[pv.length?Math.round(100*media(pv))+' %':'–','acierto medio por ítem'],[kr==null?'–':kr.toFixed(2),'KR-20, consistencia interna']].map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('');
  $('#kn').textContent=SIM?'Estás viendo datos simulados con tres factores correlacionados. Sirven para probar tu notebook, no como resultados.':C.length<3?'KR-20 y r ítem se calculan desde 3 participantes con todo respondido, y son estables recién con muestras mucho mayores.':'KR-20 y r ítem usan solo a quienes respondieron todo.';
  $('#its').innerHTML=ITEMS.map((q,i)=>{const r=C.length>2?corr(C.map(m=>m.r[i][0]),tot.map((t,j)=>t-C[j].r[i][0])):null;return `<div class="it"><b>${q.id.replace('_',' ')}</b><i style="--w:${P[i]==null?0:P[i]*100}%;--c:var(--${tema(q).c})"></i><span>${P[i]==null?'–':Math.round(P[i]*100)}</span><span class="${r!=null&&r<.2?'bad':''}">${r==null?'–':r.toFixed(2)}</span></div>`}).join('');
  const niv=Object.keys(NIVELES);$('#gt').innerHTML='<tr><th>Tema</th>'+niv.map(n=>`<th>${NIVELES[n]}</th>`).join('')+'</tr>'+TEMAS.map(t=>`<tr><td>${t.n}</td>`+niv.map(n=>{const v=P.filter((p,i)=>p!=null&&ITEMS[i].id.startsWith(t.id+'_'+n));if(!v.length)return'<td>–</td>';const m=media(v);return`<td class="h" style="background:color-mix(in srgb,#0a666f ${Math.round(Math.max(0,m-.3)/.6*100)}%,#b5124d)">${Math.round(m*100)} %</td>`}).join('')+'</tr>').join('');
  $('#sim').textContent=SIM?'Quitar simulados':'Cargar 240 simulados';$('#csv').disabled=$('#ccsv').disabled=!M.length;$('#bor').disabled=!E.muestra.length||!!SIM;$('#bor').textContent='Vaciar muestra';
}
const aviso=t=>$('#av').textContent=t;
const copiar=async(t,m)=>{try{await navigator.clipboard.writeText(t);aviso(m)}catch(e){$('#peg').value=t;$('#peg').select();aviso('No se pudo copiar solo. El texto está en el cuadro, listo para copiar.')}};
const csv=()=>{const c=v=>{v=String(v);if(/^[=+@-]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};return[['id','alias',...ITEMS.map(q=>q.id),...ITEMS.map(q=>q.id+'_seg')],...muestra().map(m=>[m.id,m.alias,...m.r.map(v=>v?v[0]:''),...m.r.map(v=>v?v[1]:'')])].map(f=>f.map(c).join(',')).join('\n')};
$('#ali').value=E.alias;$('#ali').oninput=e=>{E.alias=e.target.value;guardar()};
$('#cop').onclick=()=>copiar(codigo(),'Código copiado. Envíaselo a quien reúne los datos.');
$('#agr').onclick=()=>{const L=$('#peg').value.split(/\s+/).filter(Boolean);let n=0,m=0;L.forEach(t=>{const x=leer(t);if(!x)return m++;const i=E.muestra.findIndex(c=>c.split('|')[1]===x.id);if(i<0)E.muestra.push(t),n++;else if(x.r.filter(Boolean).length>=leer(E.muestra[i]).r.filter(Boolean).length)E.muestra[i]=t,n++});if(n){SIM=null;$('#peg').value=''}guardar();datos();aviso(!L.length?'Pega al menos un código.':`${n} ${n===1?'código agregado':'códigos agregados'}.`+(m?` ${m} no se ${m===1?'reconoció':'reconocieron'}: revisa que estén completos.`:''))};
$('#sim').onclick=()=>{SIM=SIM?null:simular();datos();aviso(SIM?'240 participantes simulados cargados.':'Simulados retirados.')};
$('#ccsv').onclick=()=>copiar(csv(),'CSV copiado.');
$('#bor').onclick=e=>{const b=e.target;if(b.dataset.c){delete b.dataset.c;E.muestra=[];guardar();datos();aviso('Muestra vacía.')}else{b.dataset.c=1;b.textContent='Toca otra vez para borrar';setTimeout(()=>{if(b.dataset.c){delete b.dataset.c;b.textContent='Vaciar muestra'}},4000)}};
let DL=null;$('#csv').hidden=true;window.claude?.use?.('downloads').then(d=>{DL=d;$('#csv').hidden=!d}).catch(()=>{});
$('#csv').onclick=async()=>{try{await DL.save({filename:SIM?'lambda_simulado.csv':'lambda_respuestas.csv',data:csv()});aviso('CSV listo.')}catch(e){aviso('No se descargó. Puedes usar Copiar CSV.')}};
$('#lib').checked=E.lib;$('#lib').onchange=e=>{E.lib=e.target.checked;guardar();ruta();cuaderno()};

/* ---------- navegación ---------- */
let vis='ruta';
function ver(v){vis=v;['ruta','conceptos','cuaderno','datos'].forEach(x=>$('#'+x).hidden=x!==v);$$('nav button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));v==='ruta'?irA():scrollTo(0,0)}
$$('nav button').forEach(b=>b.onclick=()=>ver(b.dataset.v));
const todo=()=>{ruta();conceptos();cuaderno();datos()};
const arrancar=d=>{todo();if(d?.vis)ver(d.vis);else irA();if(d?.S&&!d.S.fin){S=d.S;abrir()}};
window.claude?.hot?.snapshot?.(()=>({vis,S}));
window.claude?.hot?.ready?window.claude.hot.ready(arrancar):arrancar(window.claude?.hot?.data);
addEventListener('load',irA);
}
