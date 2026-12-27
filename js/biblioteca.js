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
function tela(){C.textContent='';
 if(!aberta){bt('✕ Fechar',()=>D.close());C.insertAdjacentHTML('beforeend','<h2>Playlists</h2><div id="lg"></div>');
  for(const l of listas())bt(capa(l)+`${esc(l.name)}<br><small>${l.ids.length} músicas</small>`,()=>{aberta=l;tela()},$('#lg'));
  return}
 const l=aberta,ids=l.ids.filter(byId);
 bt('‹ Voltar',()=>{aberta=null;tela()});C.insertAdjacentHTML('beforeend',`<div style="width:55%;margin:12px auto">${capa(l)}</div><h2>${esc(l.name)}</h2>`);
 const tocar=(sh,id)=>{if(!ids.length)return;S.sh=sh;playList(ids,id);mini()};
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
  dados:Object.fromEntries(['meupod','meupod_x','meupod_e'].map(k=>[k,localStorage[k]||null]))};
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
