let vid,vurl;const vd=$('#vd');
function video(id){vid=byId(id);if(!vid)return;au.pause();URL.revokeObjectURL(vurl);vurl=URL.createObjectURL(vid.blob);vd.src=vurl;if(!$('#dv').open)$('#dv').showModal();vd.play().catch(()=>{})}
const vstep=d=>{const l=T.filter(t=>t.v);if(l.length)video(l[(l.indexOf(vid)+d+l.length)%l.length].id)};
$('#vp').onclick=()=>vstep(-1);$('#vn').onclick=vd.onended=()=>vstep(1);$('#vx').onclick=()=>$('#dv').close();$('#dv').onclose=()=>vd.pause();
vd.onerror=au.onerror=()=>{if((au.error||vd.error))$('#ttl').textContent='Formato não suportado'};
let ed;
function edit(t){ed=t;$('#e1').value=t.title;$('#e2').value=t.artist;$('#e3').value=t.album;$('#e4').value='';$('#de').showModal()}
$('#es').onclick=async()=>{ed.title=$('#e1').value.trim()||ed.title;ed.artist=$('#e2').value.trim()||ed.artist;ed.album=$('#e3').value.trim()||ed.album;const c=$('#e4').files[0];if(c)ed.cover=c;
 try{await tx('t',s=>s.put(ed))}catch(e){$('#ttl').textContent='Não foi possível salvar';return}
 T.sort((a,b)=>a.title.localeCompare(b.title));$('#de').close();draw()};
function moveP(p,id,d){const i=p.ids.indexOf(id),j=i+d;if(j<0||j>=p.ids.length)return;[p.ids[i],p.ids[j]]=[p.ids[j],p.ids[i]];putP(p)}
(()=>{
const F=[31,62,125,250,500,1000,2000,4000,8000,16000],PR={Normal:[0,0,0,0,0,0,0,0,0,0],Rock:[5,4,2,-1,-2,0,2,4,5,5],Pop:[-1,0,2,4,4,2,0,-1,-1,-1],Jazz:[3,2,1,2,-1,-1,0,1,2,3],'Clássica':[4,3,2,0,0,0,-1,0,2,3],Grave:[7,6,4,2,0,0,0,0,0,0],Voz:[-3,-2,0,2,4,4,3,1,0,-1],'Eletrônica':[5,4,1,0,-2,1,0,2,4,5],'Acústico':[3,3,2,1,2,1,2,3,2,1]};
let E={on:0,pre:0,g:[...PR.Normal],mine:null,dk:matchMedia('(prefers-color-scheme:dark)').matches?1:0},ctx,nodes,amp;
try{Object.assign(E,JSON.parse(localStorage.meupod_e||'{}'))}catch(e){}
const keep=()=>{try{localStorage.meupod_e=JSON.stringify(E)}catch(e){}};
function apply(){if(ctx){amp.gain.value=E.on?10**(E.pre/20):1;nodes.forEach((n,i)=>n.gain.value=E.on?E.g[i]:0)}$('#eon').textContent=E.on?'Ligado':'Desligado';$('#eon').className=E.on?'sel':''}
function wire(){if(!E.on)return;if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C();amp=ctx.createGain();let last=amp;ctx.createMediaElementSource(au).connect(amp);
 nodes=F.map((f,i)=>{const n=ctx.createBiquadFilter();n.type=i===0?'lowshelf':i===9?'highshelf':'peaking';n.frequency.value=f;n.Q.value=1.4;last.connect(n);return last=n});last.connect(ctx.destination);apply()}ctx.resume()}
addEventListener('pointerdown',wire,true);au.addEventListener('play',()=>ctx?.resume());
function bands(){$('#bands').innerHTML=['Pré',...F.map(f=>f<1000?f:f/1000+'k')].map((n,i)=>`<label><input type="range" min="-12" max="12" step="1" value="${i?E.g[i-1]:E.pre}" data-b="${i}" aria-label="${n}">${n}</label>`).join('')}
$('#bands').oninput=e=>{const i=+e.target.dataset.b,v=+e.target.value;i?E.g[i-1]=v:E.pre=v;apply();keep()};
function presets(){$('#pres').textContent='';for(const[n,g]of[...Object.entries(PR),...(E.mine?[['Meu ajuste',E.mine]]:[])]){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{E.g=[...g];E.on=1;wire();apply();bands();keep()};$('#pres').append(b)}}
$('#eon').onclick=()=>{E.on=E.on?0:1;wire();apply();keep()};$('#esv').onclick=()=>{E.mine=[...E.g];presets();keep()};
const q=document.createElement('button');q.className='bt';q.ariaLabel=q.title='Equalizador';q.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 4v16M12 4v16M19 4v16M3 15h4M10 8h4M17 13h4"/></svg>';q.onclick=()=>{bands();presets();$('#dz').showModal()};$('#bar').append(q);
const h=document.createElement('h3');h.textContent='Aparência';const m=document.createElement('button');m.style.cssText='width:100%;padding:12px';
const dark=()=>{document.body.classList.toggle('dk',!!E.dk);m.textContent=E.dk?'☀️ Usar modo claro':'🌙 Usar modo escuro'};m.onclick=()=>{E.dk=E.dk?0:1;dark();keep()};$('#dp h3').before(h,m);
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
dark();apply();
})();
