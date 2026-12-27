(()=>{
const X={th:null,meus:[],st:[],key:'⭐',mv:1,pad:'',po:[]};
try{Object.assign(X,JSON.parse(localStorage.meupod_x||'{}'))}catch(e){}
const keep=()=>{try{localStorage.meupod_x=JSON.stringify(X)}catch(e){$('#ttl').textContent='Sem espaço para salvar'}};
const pod=$('#pod'),el=(tag,txt,fn,par)=>{const n=document.createElement(tag);n.textContent=txt;if(fn)n.onclick=fn;par?.append(n);return n};
// temas: [corpo, roda, letras da roda, destaque, fundo]
const TM={Prata:['#dfe2e5','#ffffff','#7d8288','#1a6fd1','#1b1c1f'],Grafite:['#3b3d41','#222326','#eeeeee','#5b6470','#0e0f11'],Chiclete:['#ff9fc4','#fff0f6','#c2447a','#e0447f','#4a1f38'],Oceano:['#5fb4d6','#eaf9ff','#16607c','#0c7fa3','#062a3a'],Lavanda:['#b7a2e8','#f4efff','#5b429c','#7652c9','#231a3d'],Menta:['#9fdcc0','#f1fff8','#23714f','#1f9466','#0f3025'],Cereja:['#c4213a','#1c1c1e','#ffffff','#c4213a','#2a0a10'],'Pôr do sol':['#ff9a56','#fff4e6','#a3461c','#e0602a','#3d1633']};
function paint(){const c=X.th,v=c?{'--a':c[0],'--b':`color-mix(in srgb,${c[0]} 70%,#000)`,'--w':c[1],'--t':c[2]}:{};
 ['--a','--b','--w','--t'].forEach(k=>v[k]?pod.style.setProperty(k,v[k],'important'):pod.style.removeProperty(k));
 for(const[k,i]of[['--hl',3],['--bg',4]])c?document.body.style.setProperty(k,c[i]):document.body.style.removeProperty(k)}
function themes(){$('#temas').textContent='';for(const[n,c]of[...Object.entries(TM),...X.meus.map((c,i)=>['Meu '+(i+1),c])])el('button',n,()=>{X.th=[...c];paint();picks();keep()},$('#temas')).style.cssText=`--c:${c[0]};--d:${c[3]}`}
function picks(){$('#cores').textContent='';['Corpo','Roda','Letras','Destaque','Fundo'].forEach((n,i)=>{const l=el('label',n+' ',0,$('#cores')),p=el('input','',0,l);p.type='color';p.value=(X.th||TM.Prata)[i];p.oninput=()=>{X.th=X.th||[...TM.Prata];X.th[i]=p.value;paint();keep()}})}
$('#sv').onclick=()=>{X.meus.push([...(X.th||TM.Prata)]);themes();keep()};
$('#rs').onclick=()=>{X.th=null;paint();picks();keep()};
function stickers(){pod.querySelectorAll('.stk').forEach(n=>n.remove());X.st.forEach(s=>{const n=el('div',s.e||'',0,pod);n.className='stk';if(s.img){const i=el('img','',0,n);i.src=s.img;i.alt='sticker'}n.style.left=s.x+'%';n.style.top=s.y+'%';
 n.onpointerdown=e=>{n.setPointerCapture(e.pointerId);n.onpointermove=m=>{const r=pod.getBoundingClientRect();s.x=(m.clientX-r.left-23)/r.width*100;s.y=(m.clientY-r.top-23)/r.height*100;n.style.left=s.x+'%';n.style.top=s.y+'%'}};
 n.onpointerup=n.onpointercancel=()=>{n.onpointermove=null;if(s.x<-10||s.x>97||s.y<-6||s.y>97){X.st.splice(X.st.indexOf(s),1);stickers()}keep()}})}
const add=o=>{X.st.push({...o,x:4+Math.random()*75,y:56+Math.random()*5});stickers();keep();$('#dp').close()};
for(const e of'🌸⭐🦋🌙🍒🎧🔥🌈🐱👾💿🖤')el('button',e,()=>add({e}),$('#stks'));
$('#img').onchange=async e=>{const f=e.target.files[0];if(!f)return;const b=await createImageBitmap(f),k=160/Math.max(b.width,b.height),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);add({img:c.toDataURL('image/png')});e.target.value=''};
const up=el('label','＋',0,$('#stks'));up.className='up';up.htmlFor='img';up.title='Sua imagem (para tirar um sticker, arraste para fora do aparelho)';
const key=el('button','',()=>{key.animate([{rotate:'45deg'},{rotate:'-35deg'},{rotate:'20deg'},{rotate:'0deg'}],1200)},pod);key.id='key';key.ariaLabel='Balançar chaveiro';key.textContent=X.key;
for(const k of['⭐','🧸','🍓','🎀','🔑','👽','🪩','Nenhum'])el('button',k,()=>{X.key=key.textContent=k==='Nenhum'?'':k;keep()},$('#keys'));
const par=$('#par');for(let i=0;i<16;i++){const n=el('i','♪♫✦●'[i%4],0,par);n.style.cssText=`left:${(i*37)%97}%;top:${(i*53)%95}%;font-size:${14+i%5*8}px;animation-delay:-${i}s`}
const tilt=(x,y)=>{if(!X.mv)return;x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));pod.style.transform=`perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg)`;par.style.translate=`${-x*28}px ${-y*28}px`};
addEventListener('pointermove',e=>{if(!e.buttons&&!document.querySelector('dialog[open]'))tilt(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1)});
addEventListener('deviceorientation',e=>{if(e.gamma!=null)tilt(e.gamma/30,(e.beta-45)/30)});
const motion=()=>{document.body.classList.toggle('mv',!!X.mv);$('#mv').textContent=X.mv?'Desligar movimento':'Ligar movimento';par.hidden=!X.mv;if(!X.mv)pod.style.transform=''};
$('#mv').onclick=()=>{X.mv=X.mv?0:1;motion();keep()};
const P=['#fff3a3','#ffc7dd','#c3efb2','#bfe3ff'];
function posts(){const box=$('#posts');box.textContent='';[...X.po].reverse().forEach(p=>{const d=el('div','',0,box);d.className='po';d.style.background=p.c;if(p.s)el('small','♪ '+p.s,0,d);const t=el('textarea','',0,d);t.value=p.t;t.placeholder='Escreva aqui';t.oninput=()=>{p.t=t.value;keep()};
 const b=el('button','Apagar',()=>{if(b.textContent==='Apagar')return b.textContent='Toque de novo para apagar';X.po.splice(X.po.indexOf(p),1);keep();posts()},d)})}
P.forEach((c,i)=>{el('button','+ '+['Amarelo','Rosa','Verde','Azul'][i],()=>{const s=cur();X.po.push({t:'',c,s:s?s.title+' · '+s.artist:''});keep();posts()},$('#cps')).style.background=c});
$('#pad').value=X.pad;$('#pad').oninput=e=>{X.pad=e.target.value;keep()};
$('#bp').onclick=()=>$('#dp').showModal();$('#bn').onclick=()=>$('#dn').showModal();
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#mv').addEventListener('click',()=>{if(X.mv)window.DeviceOrientationEvent?.requestPermission?.().catch(()=>{})});
window.PT={TM,get:()=>X.th,set:c=>{X.th=[...c];paint();picks();keep()}};
paint();themes();picks();stickers();motion();posts();
})();
