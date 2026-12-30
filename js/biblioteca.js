/* Reprodutor de playlists; backup e restauração ficam no menu Ajustes */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#lib{margin:0;width:100%;max-width:520px;height:100%;max-height:100%;margin-inline:auto;border:0;padding:0;background:linear-gradient(#2b2d42,#101114 40%);color:#fff}
#lib[open]{display:flex;flex-direction:column}#lc{flex:1;overflow:auto;padding:calc(14px + env(safe-area-inset-top)) 16px 16px}
#lib button{font:inherit;color:#fff;background:#ffffff14;border:0;border-radius:99px;padding:10px 16px;cursor:pointer}
#lg{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0 24px}#lib #lg button{border-radius:14px;padding:10px;text-align:left;min-width:0}
.cv2{width:100%;aspect-ratio:1;border-radius:10px;object-fit:cover;display:grid;place-items:center;font-size:44px;margin-bottom:8px;background:linear-gradient(135deg,#1db954,#2f7fe0)}
#lib .fx{display:block;width:100%;text-align:left;border-radius:10px;background:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#lib .fx.on{color:#1ed760}
#lm{padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:#1c1d22;display:flex;gap:8px;align-items:center}#lm span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lm progress{position:absolute;left:0;right:0;width:100%;height:3px;margin-top:-52px;accent-color:#1ed760}</style>`);
document.body.insertAdjacentHTML('beforeend',`<dialog id="lib"><div id="lc"></div><progress id="lp" value="0" max="1"></progress><div id="lm"><span id="ln"></span><button id="l1" aria-label="Anterior">⏮</button><button id="l2" aria-label="Tocar ou pausar">⏯</button><button id="l3" aria-label="Próxima">⏭</button></div></dialog><input type="file" id="bk" hidden>`);
const D=$('#lib'),C=$('#lc'),musicas=()=>T.filter(t=>!t.v);
const listas=()=>[{name:'Todas as músicas',ids:musicas().map(t=>t.id)},{name:'Favoritas',ids:musicas().filter(t=>t.fav).map(t=>t.id)},...P];
let aberta=null;
const bt=(txt,fn,pai=C,cls='')=>{const b=document.createElement('button');b.innerHTML=txt;b.className=cls;b.onclick=fn;pai.append(b);return b};
const capa=l=>{const c=l.cover||l.ids.map(byId).find(t=>t?.cover)?.cover;return c?`<img class="cv2" src="${urlDe(c)}" alt="">`:'<div class="cv2">♫</div>'};
function tela(){C.textContent='';D.style.background=aberta?.cor?`linear-gradient(${aberta.cor},#101114 55%)`:'';
 if(!aberta){bt('✕ Fechar',()=>D.close());C.insertAdjacentHTML('beforeend','<h2>Playlists</h2><div id="lg"></div>');
  for(const l of listas())bt(capa(l)+`${esc(l.name)}<br><small>${l.ids.length} músicas</small>`,()=>{aberta=l;tela()},$('#lg')).style.background=l.cor||'';
  bt('<div class="cv2">＋</div>Nova playlist',()=>{const n=(prompt('Nome da playlist')||'').trim();if(!n)return;const p={id:Date.now(),name:n,ids:[]};P.push(p);putP(p);aberta=p;tela()},$('#lg'));
  return}
 const l=aberta,ids=l.ids.filter(byId);
 bt('‹ Voltar',()=>{aberta=null;tela()},C,'volta');C.insertAdjacentHTML('beforeend',`<div style="width:55%;margin:12px auto">${capa(l)}</div><h2>${esc(l.name)}</h2>`);
 const tocar=(sh,id)=>{if(!ids.length)return;S.sh=sh;playList(ids,id);mini()};
 if(l.id)editorPlaylist(l,C,bt,tela);
 bt('▶ Tocar',()=>tocar(0));C.append(' ');bt('⇄ Aleatório',()=>tocar(1));C.insertAdjacentHTML('beforeend','<p></p>');
 for(const id of ids){const t=byId(id);bt(`${esc(t.title)}<br><small>${esc(t.artist)}</small>`,()=>tocar(S.sh,id),C,'fx'+(cur()===t?' on':''))}}
function mini(){const t=cur();$('#ln').textContent=t?t.title+' · '+t.artist:'Nada tocando';$('#l2').textContent=au.paused?'▶':'❚❚'}
$('#l1').onclick=prev;$('#l2').onclick=toggle;$('#l3').onclick=()=>step(1);
for(const e of['play','pause','loadstart'])au.addEventListener(e,()=>{if(D.open){mini();if(e==='loadstart'&&aberta)tela()}});
au.addEventListener('timeupdate',()=>{if(D.open&&au.duration)$('#lp').value=au.currentTime/au.duration});

/* arquivo único: cabeçalho, índice em JSON e depois as músicas */
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(b)});
async function salvar(){try{
 const partes=[];let pos=0;const guarda=b=>{if(!b)return null;partes.push(b);const r=[pos,b.size,b.type];pos+=b.size;return r};
 const idx={tracks:T.map(t=>({...t,blob:guarda(t.blob),cover:guarda(t.cover)})),playlists:P.map(p=>({...p,cover:guarda(p.cover)})),
  dados:Object.fromEntries(['meupod','meupod_x','meupod_e','meupod_w'].map(k=>[k,localStorage[k]||null]))};
 const json=new Blob([JSON.stringify(idx)]),arq=new Blob(['MEUPOD1\n',String(json.size).padStart(10,'0'),json,...partes]);
 const d=new Date(),nome=`meupod-${d.toISOString().slice(0,19).replace(/\D/g,'')}.meupod`;
 if(window.Capacitor?.isNativePlatform()){const F=Capacitor.Plugins.Filesystem,o={path:'MeuPod/'+nome,directory:'DOCUMENTS'},M=2097152;
  await F.writeFile({...o,data:'',recursive:true});
  for(let i=0;i<arq.size;i+=M){aviso.hidden=false;aviso.textContent=`Salvando backup ${Math.round(i/arq.size*100)}%`;await F.appendFile({...o,data:await b64(arq.slice(i,i+M))})}
  alert('Backup salvo em Documentos/MeuPod/'+nome)}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(arq);a.download=nome;D.append(a);a.click();a.remove();alert('Backup gerado. Confira se o arquivo apareceu nos downloads.')}
 localStorage.meupod_bk=d.toLocaleDateString('pt-BR');aviso.hidden=true;draw()
}catch(e){aviso.hidden=true;alert('O backup não foi concluído: '+e.message)}}
$('#bk').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{
 if(await f.slice(0,8).text()!=='MEUPOD1\n')throw new Error('este não é um backup do MeuPod');
 const n=+await f.slice(8,18).text(),idx=JSON.parse(await f.slice(18,18+n).text()),ini=18+n;
 const le=r=>r?f.slice(ini+r[0],ini+r[0]+r[1],r[2]):undefined;
 if(f.size<ini+Math.max(0,...idx.tracks.map(t=>t.blob[0]+t.blob[1])))throw new Error('arquivo incompleto');
 for(const t of idx.tracks)if(!byId(t.id))await tx('t',s=>s.put({...t,blob:le(t.blob),cover:le(t.cover)}));
 for(const p of idx.playlists)if(!P.some(x=>x.id===p.id))await tx('p',s=>s.put({...p,cover:le(p.cover)}));
 if(confirm('Músicas e playlists restauradas. Restaurar também anotações e temas? Os atuais serão substituídos.')){
  for(const[k,v]of Object.entries(idx.dados))if(v)localStorage[k]=v;if(idx.dados.meupod)Object.assign(S,JSON.parse(idx.dados.meupod))}
 location.reload()
}catch(x){alert('Não foi possível restaurar: '+x.message)}};

const q=document.createElement('button');q.className='bt';q.ariaLabel=q.title='Playlists';q.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 6h11M4 11h11M4 16h6M18 17V8l3 1"/><circle cx="16" cy="17" r="2"/></svg>';
q.onclick=()=>{aberta=null;tela();mini();D.showModal()};$('#bar').append(q);
IC.unshift(['Salvar backup','⤓','#1f9466'],['Restaurar backup','⤒','#2f7fe0']);
const ajustes=AJUSTES.items;AJUSTES.items=()=>[...ajustes(),{...row('Salvar backup',salvar),val:localStorage.meupod_bk||'nunca'},row('Restaurar backup',()=>$('#bk').click())];
})();

/* Personalização das playlists */
function editorPlaylist(l,C,bt,tela){
 const box=document.createElement('div');box.className='ed';C.append(box);
 bt('🖼 Capa',()=>imagem(f=>{l.cover=f;putP(l);tela()}),box);
 bt('✎ Nome',()=>{const n=(prompt('Nome da playlist',l.name)||'').trim();if(n){l.name=n;putP(l);tela()}},box);
 bt('☑ Músicas',()=>{C.textContent='';bt('✓ Pronto',tela);
  for(const t of T.filter(t=>!t.v))bt((l.ids.includes(t.id)?'☑ ':'☐ ')+esc(t.title),function(){l.ids=l.ids.includes(t.id)?l.ids.filter(x=>x!==t.id):[...l.ids,t.id];putP(l);this.textContent=(l.ids.includes(t.id)?'☑ ':'☐ ')+t.title},C,'fx')},box);
 bt('✕ Apagar',()=>{if(!confirm('Apagar "'+l.name+'"? As músicas continuam salvas.'))return;P.splice(P.indexOf(l),1);tx('p',s=>s.delete(l.id));C.querySelector('.volta').click()},box);
 const cores=document.createElement('div');cores.className='ed';C.append(cores);
 const usar=c=>{l.cor=c;putP(l);tela()};
 for(const c of['','#e0447f','#e0602a','#d9a400','#1f9466','#2f7fe0','#7652c9','#c4213a']){const b=bt('',()=>usar(c),cores,'bola');b.style.background=c||'#555';b.ariaLabel=c?'Cor '+c:'Cor padrão'}
 const i=document.createElement('input');i.type='color';i.value=l.cor||'#2f7fe0';i.ariaLabel='Outra cor';i.onchange=()=>usar(i.value);cores.append(i)}

/* Papel de parede e gradiente da tela do iPod */
(()=>{
let W={wp:'',v:.6};try{Object.assign(W,JSON.parse(localStorage.meupod_w||'{}'))}catch(e){}
document.head.insertAdjacentHTML('beforeend',`<style>
body #scr.wp{--veu:rgba(255,255,255,var(--v));background:linear-gradient(var(--veu),var(--veu)),var(--wp) center/cover}body.dk #scr.wp{--veu:rgba(12,13,16,var(--v))}
#scr.wp .row:not(.on){text-shadow:0 0 6px var(--veu)}
#wps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#wps button,#wps label{aspect-ratio:3/4;border-radius:14px;display:grid;place-items:center;font-size:12px;padding:0;cursor:pointer;border:1px solid #fff4}
.wl{display:flex;gap:10px;align-items:center;margin-top:12px}.wl input[type=range]{flex:1}
.ed{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;align-items:center}#lib .ed .bola{width:30px;height:30px;padding:0;border:2px solid #fff8}.ed input{width:34px;height:34px;border:0;background:none}</style>`);
function aplicar(){const s=$('#scr');s.classList.toggle('wp',!!W.wp);s.style.setProperty('--wp',W.wp||'none');s.style.setProperty('--v',W.v)}
function guardar(){aplicar();try{localStorage.meupod_w=JSON.stringify(W)}catch(e){alert('Imagem grande demais para salvar.')}}
const grad=(a,b)=>`linear-gradient(160deg,${a},${b})`;
const h=document.createElement('div');h.innerHTML='<h3>Tela do iPod</h3><div id="wps"></div><div class="wl">Gradiente <input type="color" id="g1" value="#ff9a9e" aria-label="Cor 1"><input type="color" id="g2" value="#8ec5fc" aria-label="Cor 2"></div><label class="wl">Suavizar <input type="range" id="wv" min="0.35" max="0.85" step="0.05"></label>';
$('#dp').append(h);
const G=$('#wps'),op=(txt,wp)=>{const b=document.createElement('button');b.textContent=txt;if(wp){b.style.background=wp;b.ariaLabel='Fundo'}b.onclick=()=>{W.wp=wp;guardar()};G.append(b)};
op('Nenhum','');for(const[a,b]of[['#ff9a9e','#fecfef'],['#a18cd1','#fbc2eb'],['#84fab0','#8fd3f4'],['#f6d365','#fda085'],['#30cfd0','#330867'],['#0f2027','#2c5364']])op('',grad(a,b));
const f=document.createElement('label');f.textContent='＋ Foto';G.append(f);
f.onclick=()=>imagem(async file=>{const im=await createImageBitmap(file),k=Math.min(1,600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);W.wp=`url(${c.toDataURL('image/jpeg',.82)})`;guardar()});
$('#g1').oninput=$('#g2').oninput=()=>{W.wp=grad($('#g1').value,$('#g2').value);guardar()};
$('#wv').value=W.v;$('#wv').oninput=e=>{W.v=+e.target.value;guardar()};aplicar();
})();

/* Tela de reprodução, vidro e acessibilidade */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#scr{isolation:isolate}
body #scr:not(.wp){background:linear-gradient(160deg,var(--a),var(--b))}
#scr header{background:#ffffffb8;color:#111;-webkit-backdrop-filter:blur(14px) saturate(1.6);backdrop-filter:blur(14px) saturate(1.6);border-bottom:1px solid #fff8}
body.dk #scr header{background:#14151ab8;color:#fff;border-color:#fff2}
#view .row{background:#ffffffc2;color:#111;border:1px solid #fff9;margin-bottom:4px;transition:background .18s,transform .18s}
body.dk #view .row{background:#15161cb8;color:#fff;border-color:#ffffff24}
body #view .row.on{background:var(--hl,#1565c0)!important;color:#fff;border-color:#fff8;transform:scale(.985);text-shadow:none}
#view .row:focus-visible,#bar .bt:focus-visible,#lib button:focus-visible{outline:3px solid #ffbf00;outline-offset:-2px}
#view .row>span{white-space:normal;overflow-wrap:anywhere}
#bar{padding:2px 12px;border-radius:99px;background:#ffffff14;border:1px solid #ffffff26;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}#bar .bt{opacity:.75}
#scr.tocando::before{content:"";position:absolute;inset:-30px;z-index:-1;background:var(--art,linear-gradient(160deg,var(--a),var(--b))) center/cover;filter:var(--fx,none)}
#view .np{display:grid;grid-template-columns:40% 1fr;gap:10px;align-content:safe center;height:100%;overflow:auto;text-align:left;color:#fff;padding:10px}
#view .np>img,#view .np>.cv{width:100%;height:auto;aspect-ratio:1;margin:0;align-self:center;border-radius:12px;box-shadow:0 8px 20px #0007}
#view .np>.cv{background:#ffffff38;border:1px solid #fff6;color:#fff}
#view .np>div{background:#000000a6;border:1px solid #ffffff3d;border-radius:14px;padding:9px;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);min-width:0;align-self:center}
#view .np>div:last-child{grid-column:1/-1}
#view .np p{white-space:normal;overflow-wrap:anywhere;line-height:1.25;margin-bottom:4px}#view .np p:first-child{font-size:17px}#view .np small{font-size:13px}
#view .np{grid-template-rows:minmax(0,1fr) auto;gap:6px;padding:8px}#view .np>div:not(.cv):not(:last-child){max-height:100%;overflow:auto;padding:8px}#view .np>div:last-child{padding:2px 9px 4px}
#view .np p:first-child{font-size:15px}#view .np p{margin-bottom:2px}#view .np small{font-size:12px}
#lib progress{appearance:none;-webkit-appearance:none;border:0;background:#ffffff1a}#lib progress::-webkit-progress-bar{background:#ffffff1a}#lib progress::-webkit-progress-value{background:#1ed760}
</style>`);
const scr=$('#scr');
function enfeitar(){
 const np=V.querySelector('.np'),t=cur();scr.classList.toggle('tocando',!!np);
 scr.style.setProperty('--art',np&&cvUrl?`linear-gradient(#0005,#0005),url("${cvUrl}")`:'linear-gradient(160deg,var(--a),var(--b))');
 scr.style.setProperty('--fx',np&&cvUrl?'blur(16px) saturate(1.4)':'none');
 if(np&&t&&!np.querySelector('.alb'))np.querySelector('div p:last-child')?.insertAdjacentHTML('beforebegin',`<p class="alb"><small>${esc(t.album)}</small></p>`);
 V.querySelectorAll('.row').forEach(r=>{r.tabIndex=0;r.setAttribute('role','button')})}
new MutationObserver(enfeitar).observe(V,{childList:true});
V.addEventListener('keydown',e=>{const r=e.target.closest('.row');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();r.click()}});
enfeitar();
})();

/* Widget do Android e menu em vidro claro */
(()=>{
const W=window.Capacitor?.isNativePlatform?.()&&Capacitor.Plugins.Widget;
if(W)for(const e of['play','pause','loadstart'])au.addEventListener(e,()=>{const t=cur();if(t)W.set({title:t.title,artist:t.artist,playing:!au.paused})});
document.head.insertAdjacentHTML('beforeend',`<style>
#view .row{background:#ffffff52;border:1px solid #ffffff8c;box-shadow:inset 0 1px 0 #ffffff80;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);text-shadow:0 0 5px #fff}
body.dk #view .row,#scr.escuro #view .row{background:#ffffff14;border-color:#ffffff33;box-shadow:inset 0 1px 0 #ffffff1f;color:#fff;text-shadow:0 1px 3px #000}
body.dk #scr.wp #view .row{background:#0003}</style>`);
const scr=$('#scr'),pod=$('#pod');
const medir=()=>{const h=getComputedStyle(pod).getPropertyValue('--a').trim().match(/^#(\w\w)(\w\w)(\w\w)$/);
 scr.classList.toggle('escuro',!scr.classList.contains('wp')&&!!h&&(.3*parseInt(h[1],16)+.6*parseInt(h[2],16)+.1*parseInt(h[3],16))<110)};
new MutationObserver(medir).observe(pod,{attributes:true,attributeFilter:['class','style']});
new MutationObserver(medir).observe(V,{childList:true});medir();
})();
