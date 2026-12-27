const $=s=>document.querySelector(s),au=$('#au'),V=$('#view');
let db,T=[],P=[],S={q:[],i:0,pos:0,sh:0,rep:1,skin:''};
try{Object.assign(S,JSON.parse(localStorage.meupod||'{}'))}catch(e){}
const save=()=>{try{localStorage.meupod=JSON.stringify(S)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const open=()=>new Promise((ok,no)=>{const r=indexedDB.open('meupod',1);r.onupgradeneeded=()=>{r.result.createObjectStore('t',{keyPath:'id'});r.result.createObjectStore('p',{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(s,f,m='readwrite')=>new Promise((ok,no)=>{const t=db.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)});
const byId=id=>T.find(t=>t.id===id),cur=()=>byId(S.q[S.i]),fmt=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';

async function tags(f){
 const o={title:f.name.replace(/\.\w+$/,''),artist:'Artista desconhecido',album:'Álbum desconhecido'};
 try{const h=new Uint8Array(await f.slice(0,10).arrayBuffer());if(String.fromCharCode(...h.slice(0,3))!=='ID3'||h[3]<3)return o;
 const ss=(a,i)=>a[i]<<21|a[i+1]<<14|a[i+2]<<7|a[i+3],d=new Uint8Array(await f.slice(10,10+ss(h,6)).arrayBuffer());
 for(let p=0;p+10<d.length;){const id=String.fromCharCode(...d.slice(p,p+4)),n=h[3]===4?ss(d,p+4):(d[p+4]<<24|d[p+5]<<16|d[p+6]<<8|d[p+7])>>>0;if(!n)break;const b=d.slice(p+10,p+10+n);p+=10+n;
  const k={TIT2:'title',TPE1:'artist',TALB:'album'}[id];
  if(k){const v=new TextDecoder(['latin1','utf-16','utf-16be','utf-8'][b[0]]).decode(b.slice(1)).replace(/\0/g,'').trim();if(v)o[k]=v}
  if(id==='APIC'){let i=b.indexOf(0,1);const mime=new TextDecoder().decode(b.slice(1,i));i+=2;const w=b[0]===1||b[0]===2?2:1;while(i<b.length&&(b[i]||(w===2&&b[i+1])))i+=w;o.cover=new Blob([b.slice(i+w)],{type:mime})}}
 }catch(e){}return o}
$('#file').onchange=async e=>{let n=0,fail=0;for(const f of e.target.files){const id=f.name+'|'+f.size;if(byId(id))continue;
 const x=f.name.split('.').pop().toLowerCase(),v=f.type.startsWith('video')||['mp4','m4v','mov','webm'].includes(x)&&!f.type.startsWith('audio');
 const type=f.type||(v?'video/':'audio/')+({mp3:'mpeg',m4a:'mp4',m4v:'mp4',mov:'quicktime',oga:'ogg',opus:'ogg',weba:'webm',aif:'aiff'}[x]||x);
 const t={id,v:await ehVideo(f,v),blob:f.slice(0,f.size,type),...await tags(f)};
 try{await tx('t',s=>s.put(t));T.push(t);n++;$('#st').textContent='+'+n}catch(x){fail++}}
 e.target.value='';T.sort((a,b)=>a.title.localeCompare(b.title));draw();status();if(fail)alert(fail+' música(s) não couberam no armazenamento.')};

let url,cvUrl;
function load(auto,pos=0){const t=cur();if(!t)return;URL.revokeObjectURL(url);URL.revokeObjectURL(cvUrl);url=URL.createObjectURL(t.blob);cvUrl=t.cover?URL.createObjectURL(t.cover):'';au.src=url;
 if(pos)au.addEventListener('loadedmetadata',()=>au.currentTime=pos,{once:true});
 if(auto)au.play().catch(()=>{});S.pos=pos;save();
 if('mediaSession'in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:t.artist,album:t.album,artwork:[{src:cvUrl||'icon-512.png'}]});
 if(top_().np)draw()}
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function playList(ids,id){if(byId(id)?.v)return video(id);ids=ids.filter(x=>byId(x)&&!byId(x).v);if(!ids.length)return;S.q=[...ids];if(S.sh){mix(S.q);if(id){S.q=S.q.filter(x=>x!==id);S.q.unshift(id)}}S.i=Math.max(0,S.q.indexOf(id||S.q[0]));load(1);go(NP)}
function step(d){if(!S.q.length)return;S.i=(S.i+d+S.q.length)%S.q.length;load(1)}
const prev=()=>au.currentTime>3?au.currentTime=0:step(-1),toggle=()=>{if(!cur())return;au.paused?au.play():au.pause()};
au.onended=()=>{if(S.rep===2){au.currentTime=0;au.play()}else if(S.rep||S.i<S.q.length-1)step(1)};
let last=0;au.ontimeupdate=()=>{const s=$('#sk');if(s){s.max=au.duration||1;s.value=au.currentTime;$('#t1').textContent=fmt(au.currentTime);$('#t2').textContent=fmt(au.duration)}if(Math.abs(au.currentTime-last)>4){last=S.pos=au.currentTime;save()}};
const status=()=>$('#st').textContent=(au.paused?'❚❚':'▶')+(S.sh?' 🔀':'')+['',' 🔁',' 🔂'][S.rep];au.onplay=au.onpause=status;
if('mediaSession'in navigator)for(const[a,f]of Object.entries({play:()=>au.play(),pause:()=>au.pause(),nexttrack:()=>step(1),previoustrack:prev,seekto:e=>au.currentTime=e.seekTime}))try{navigator.mediaSession.setActionHandler(a,f)}catch(e){}

let stack=[],items=[];const top_=()=>stack[stack.length-1];
const go=v=>{if(v===NP&&top_()===NP)return draw();stack.push({...v,sel:0,self:v});if(v===NP)stack[stack.length-1]=NP;draw()};
const back=()=>{if(stack.length>1){stack.pop();draw()}};
const row=(label,act,sub,menu)=>({label,act,sub,menu});
const songs=(title,get,pl)=>({title,items:()=>{const l=get();return l.length?l.map(t=>row(t.title,()=>playList(l.map(x=>x.id),t.id),t.artist,()=>options(t,pl))):[title==='Favoritas'?row('Favorite uma música no botão ⋯',()=>back()):title.startsWith('Busca')?row('Nada encontrado. Voltar',()=>back()):row('Adicionar '+(title==='Vídeos'?'vídeos':'músicas'),add)]}});
const add=()=>$('#file').click();
const group=(title,k)=>({title,items:()=>{const l=[...new Set(T.filter(t=>!t.v).map(t=>t[k]))].sort().map(n=>row(n,()=>go(songs(n,()=>T.filter(t=>!t.v&&t[k]===n)))));return l.length?l:[row('Adicionar músicas',add)]}});
const putP=p=>tx('p',s=>s.put(p));
function newP(ids=[]){const name=(prompt('Nome da playlist')||'').trim();if(!name)return;const p={id:Date.now(),name,ids};P.push(p);putP(p);draw();return p}
const opcoesPlaylist=p=>go({title:'Opções',items:()=>[row('▶ Tocar tudo',()=>p.ids.length&&playList(p.ids)),row('Escolher músicas',()=>go(picker(p))),...extrasPlaylist(p),
 row('Renomear',()=>{const n=(prompt('Novo nome',p.name)||'').trim();if(n){p.name=n;stack.forEach(v=>{if(v.pl===p)v.title=n});putP(p);draw()}}),
 row('Apagar playlist',()=>{if(confirm('Apagar "'+p.name+'"?')){P=P.filter(x=>x!==p);tx('p',s=>s.delete(p.id));back();back()}})]});
const plist=p=>({pl:p,title:p.name,opcoes:()=>opcoesPlaylist(p),items:()=>{const l=songs('',()=>p.ids.map(byId).filter(Boolean),p).items();return p.ids.map(byId).some(Boolean)?l:[row('Escolher músicas',()=>go(picker(p)))]}});
const picker=p=>({title:'Marque as músicas',items:()=>{const l=T.filter(t=>!t.v).map(t=>({...row(t.title,()=>{p.ids=p.ids.includes(t.id)?p.ids.filter(x=>x!==t.id):[...p.ids,t.id];putP(p);draw()},t.artist),val:p.ids.includes(t.id)?'✓':'○'}));return l.length?l:[row('Adicionar músicas',add)]}});
function options(t,pl){go({title:t.title,items:()=>[
 row(t.fav?'Tirar dos favoritos':'Favoritar',()=>{t.fav=!t.fav;tx('t',s=>s.put(t));back()}),
 row('Editar informações',()=>edit(t)),
 ...(pl?[row('Mover para cima',()=>{moveP(pl,t.id,-1);back()}),row('Mover para baixo',()=>{moveP(pl,t.id,1);back()})]:[]),
 ...(t.v?[]:[row('Tocar a seguir',()=>{if(cur())S.q.splice(S.i+1,0,t.id);else{S.q=[t.id];S.i=0;load(1)}save();back()})]),
 ...P.map(p=>row('Adicionar a '+p.name,()=>{if(!p.ids.includes(t.id))p.ids.push(t.id);putP(p);back()})),
 row('Adicionar a nova playlist',()=>{if(newP([t.id]))back()}),
 ...(pl?[row('Remover desta playlist',()=>{pl.ids=pl.ids.filter(x=>x!==t.id);putP(pl);back()})]:[]),
 row('Apagar do aparelho',async()=>{if(!confirm('Apagar "'+t.title+'"?'))return;const playing=cur()===t;await tx('t',s=>s.delete(t.id));T=T.filter(x=>x!==t);for(const p of P){p.ids=p.ids.filter(x=>x!==t.id);putP(p)}
  S.i-=S.q.slice(0,S.i).filter(x=>x===t.id).length;S.q=S.q.filter(x=>x!==t.id);if(S.i>=S.q.length)S.i=0;if(playing){au.pause();au.removeAttribute('src');load(0)}save();back()})]})}
const NP={title:'Tocando agora',np:1,sel:0,items:()=>[]};
const AJUSTES={title:'Ajustes',items:()=>[
 row('Aleatório: '+(S.sh?'sim':'não'),()=>{S.sh^=1;if(S.sh&&S.q.length){const c=S.q.splice(S.i,1)[0];S.q=[c,...mix(S.q)];S.i=0}save();status();draw()}),
 row('Repetir: '+['não','tudo','uma'][S.rep],repeat),
 row('Velocidade: '+(S.vel||1)+'×',menuVelocidade),
 row('Cor do aparelho',colors)]};
const HOME={title:'MeuPod',items:()=>[
 row('Tocando agora',()=>go(NP)),row('Músicas Autorais ('+T.filter(t=>t.aut).length+')',menuAutorais),row('Músicas ('+T.filter(t=>!t.v).length+')',()=>go(songs('Músicas',()=>T.filter(t=>!t.v)))),
 row('Vídeos ('+T.filter(t=>t.v).length+')',()=>go(songs('Vídeos',()=>T.filter(t=>t.v)))),
 row('Playlists',()=>go({title:'Playlists',items:()=>[row('+ Nova playlist',()=>{const p=newP();if(p)go(picker(p))}),...P.map(p=>({...row(p.name,()=>go(plist(p)),p.ids.length+' músicas'),pl:p}))]})),
 row('Favoritas',()=>go(songs('Favoritas',()=>T.filter(t=>t.fav)))),row('Artistas',()=>go(group('Artistas','artist'))),row('Álbuns',()=>go(group('Álbuns','album'))),
 row('Buscar',()=>{const q=(prompt('Buscar música ou artista')||'').toLowerCase();if(q)go(songs('Busca: '+q,()=>T.filter(t=>(t.title+' '+t.artist).toLowerCase().includes(q))))}),
 row('+ Adicionar músicas',add),
 row('Ajustes',()=>go(AJUSTES))]};
const IC=[['Ajustes','⚙','#6b7280'],['Músicas Autorais','★','#e09b1b'],['Velocidade','⏩','#e0602a'],['Capa','▣','#3b82f6'],['Tema','◐','#c2447a'],['Tocando','▶','#1a6fd1'],['▶','▶','#1a6fd1'],['Músicas','♫','#e8447a'],['Vídeos','▣','#8e5bd6'],['Playlists','≡','#f08a24'],['Favorit','♥','#e5484d'],['Tirar dos','♡','#e5484d'],['Artistas','★','#14a38b'],['Álbuns','◉','#5b6ee1'],['Buscar','⌕','#6b7280'],['+','＋','#2fa84f'],['Adicionar','＋','#2fa84f'],['Carregar','♪','#0ea5c6'],['Aleatório','⤨','#d9468f'],['Repetir','↻','#7c6ae6'],['Cor do','◐','#c98a10'],['Editar','✎','#3b82f6'],['Renomear','✎','#3b82f6'],['Escolher','☑','#14a38b'],['Tocar a','⇥','#1a6fd1'],['Mover para c','↑','#6b7280'],['Mover para b','↓','#6b7280'],['Remover','−','#f08a24'],['Apagar','✕','#d93036']];
function rowHTML(r,i,v){let l=r.label,val=r.val||'';if((v.title==='MeuPod'||v.title==='Ajustes')){const m=l.match(/^(.*?)(?: \((\d+)\)|: (.+))$/);if(m){l=m[1];val=m[2]||m[3]}}
 const k=r.dot?['','',r.dot]:r.sub!==undefined&&!/ músicas$/.test(r.sub)?['','♪','#8a8f99']:IC.find(x=>l.startsWith(x[0]))||['','♪','#8a8f99'];l=l.replace(/^[+▶] /,'');
 const end=r.menu?'<b data-m="1">⋯</b>':l==='Aleatório'?`<span class="sw s${S.sh}" style="flex:none"></span>`:`<em>${esc(val)}</em>${(v.title==='MeuPod'||v.title==='Ajustes')&&!/Adicionar|Carregar|Buscar/.test(l)||/ músicas$/.test(r.sub)?'›':''}`;
 return `<div class="row${i===v.sel?' on':''}" data-i="${i}">${r.pl?.cover?`<img class="ic" src="${urlDe(r.pl.cover)}" alt="">`:`<i class="ic" style="--k:${r.pl?.cor||k[2]}">${k[1]}</i>`}<span>${esc(l)}${r.sub?`<small>${esc(r.sub)}</small>`:''}</span>${end}</div>`}
function colors(){go({title:'Cor do aparelho',items:()=>Object.entries(PT.TM).map(([n,c])=>({...row(n,()=>{S.skin='';$('#pod').className='';PT.set(c);save();draw()}),dot:c[0],val:String(PT.get()||PT.TM.Prata)===String(c)?'✓':''}))})}
function repeat(){go({title:'Repetir',items:()=>['Não repetir','Repetir tudo','Repetir uma'].map((n,i)=>({...row(n,()=>{S.rep=i;save();status();draw()}),dot:'#7c6ae6',val:S.rep===i?'✓':''}))})}
function draw(){const v=top_();$('#ttl').textContent=v.title;$('#mais').hidden=!v.opcoes;items=v.items();
 if(v.np){const t=cur();V.innerHTML=t?`<div class="np">${cvUrl?`<img src="${cvUrl}" alt="">`:'<div class="cv">♫</div>'}<div><p>${esc(t.title)}</p><p><small>${esc(t.artist)}</small></p><p><small>${S.i+1} de ${S.q.length}</small></p></div><div><input type="range" id="sk" step="any" aria-label="Posição"><div class="tm"><span id="t1">0:00</span><span id="t2">0:00</span></div></div></div>`:'<div class="row">Escolha uma música.</div>';
  if(t){$('#sk').oninput=e=>au.currentTime=e.target.value;au.ontimeupdate()}return}
 v.sel=Math.max(0,Math.min(v.sel,items.length-1));
 $('header').style.background=v.pl?.cor||'';
 V.innerHTML=(v.pl?.cover?`<img class="banner" src="${urlDe(v.pl.cover)}" alt="">`:'')+items.map((r,i)=>rowHTML(r,i,v)).join('');mark()}
function mark(){[...V.querySelectorAll('.row')].forEach((e,i)=>e.classList.toggle('on',i===top_().sel));V.querySelectorAll('.row')[top_().sel]?.scrollIntoView({block:'nearest'})}
$('#mais').onclick=()=>top_().opcoes?.();
V.onclick=e=>{const r=e.target.closest('[data-i]');if(!r)return;const i=+r.dataset.i;top_().sel=i;mark();e.target.dataset.m?items[i].menu():items[i].act()};
const move=d=>{const v=top_();if(v.np){volume(d);return}v.sel=Math.max(0,Math.min(items.length-1,v.sel+d));mark()};
const select=()=>top_().np?toggle():items[top_().sel]?.act();
const W=$('#wheel'),ang=e=>{const r=W.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
let a0=null,acc=0,tot=0;
W.onpointerdown=e=>{if(e.target.id==='ok')return;W.setPointerCapture(e.pointerId);a0=ang(e);acc=tot=0};
W.onpointermove=e=>{if(a0===null)return;const a=ang(e),d=(a-a0+540)%360-180;a0=a;acc+=d;tot+=Math.abs(d);while(Math.abs(acc)>=22){move(Math.sign(acc));acc-=22*Math.sign(acc)}};
W.onpointerup=e=>{if(a0===null)return;a0=null;if(tot>12)return;const a=ang(e);a>-135&&a<-45?back():a>=-45&&a<=45?botao(1):a>45&&a<135?toggle():botao(-1)};
W.onpointercancel=()=>a0=null;
let hold,held;const ok=$('#ok');
ok.onpointerdown=()=>{held=0;hold=setTimeout(()=>{held=1;const r=items[top_().sel];if(top_().np&&cur())options(cur());else r?.menu?.()},550)};
ok.onpointerup=ok.onpointerleave=()=>clearTimeout(hold);ok.onclick=()=>{if(!held)select();held=0};ok.oncontextmenu=e=>e.preventDefault();
onkeydown=e=>{if(document.querySelector('dialog[open]'))return;const f={ArrowDown:()=>move(1),ArrowUp:()=>move(-1),ArrowRight:()=>step(1),ArrowLeft:prev,Escape:back,' ':toggle}[e.key];if(f){e.preventDefault();f()}};
onpagehide=()=>{S.pos=au.currentTime;save()};
addEventListener('DOMContentLoaded',async()=>{$('#pod').className=S.skin;stack=[{...HOME,sel:0}];
 try{db=await open();T=await tx('t',s=>s.getAll(),'readonly');P=await tx('p',s=>s.getAll(),'readonly')}catch(e){alert('Não foi possível abrir o armazenamento. Saia do modo anônimo.')}
 T.sort((a,b)=>a.title.localeCompare(b.title));S.q=S.q.filter(byId);if(S.i>=S.q.length)S.i=0;draw();load(0,S.pos);status();dispatchEvent(new Event('pronto'));
 navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js')});
