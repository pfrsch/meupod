/* Menus, músicas autorais, playlists, velocidade e tela cheia */
const urls=new WeakMap(),urlDe=b=>urls.get(b)||urls.set(b,URL.createObjectURL(b)).get(b);
const escolha=(title,lista,atual,usar)=>go({title,items:()=>lista.map(([nome,v,cor])=>({...row(nome,()=>{usar(v);draw()}),val:atual()===v?'✓':'',dot:cor||'#8a8f99'}))});
function velocidade(v){S.vel=v;au.defaultPlaybackRate=au.playbackRate=vd.defaultPlaybackRate=vd.playbackRate=v;save()}
const menuVelocidade=()=>escolha('Velocidade',[.5,.75,1,1.25,1.5,1.75,2].map(v=>[v+'×',v]),()=>S.vel||1,velocidade);

function imagem(usar){const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>i.files[0]&&usar(i.files[0]);i.click()}
const extrasPlaylist=p=>[row('Capa da playlist',()=>imagem(f=>{p.cover=f;putP(p);draw()})),
 row('Tema da playlist',()=>escolha('Tema da playlist',[['Padrão','','#8ea2c6'],['Coral','#ff8a75','#ff8a75'],['Menta','#7fd1ae','#7fd1ae'],['Lavanda','#b7a2e8','#b7a2e8'],['Sol','#f4c542','#f4c542'],['Céu','#6fc3ea','#6fc3ea']],()=>p.cor||'',v=>{p.cor=v;putP(p)}))];

/* Músicas autorais: copiadas para o aparelho na primeira abertura, para tocar offline */
async function autorais(){
 for(const a of AUTORAIS){const id='autoral|'+a.arquivo;if(byId(id))continue;
  try{const r=await fetch(a.arquivo);if(!r.ok)continue;const t={id,aut:1,blob:await r.blob(),title:a.titulo,artist:a.artista||'Autoral',album:a.album||'Autorais'};
   if(a.capa){const c=await fetch(a.capa);if(c.ok)t.cover=await c.blob()}
   await tx('t',s=>s.put(t));T.push(t)}catch(e){}}
 draw()}
const menuAutorais=()=>go({title:'Músicas Autorais',items:()=>{const l=T.filter(t=>t.aut);return l.length?l.map(t=>row(t.title,()=>playList(l.map(x=>x.id),t.id),t.artist,()=>options(t))):[row('Em breve',()=>back(),'Nenhuma música autoral ainda')]}});

const cheia=document.createElement('button');cheia.className='bt';cheia.textContent='Tela cheia';
cheia.onclick=()=>vd.requestFullscreen?vd.requestFullscreen():vd.webkitEnterFullscreen?.();$('#vx').before(cheia);
addEventListener('pronto',()=>{velocidade(S.vel||1);autorais()});
