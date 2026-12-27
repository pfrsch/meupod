/* Botões, volume, retomada e separação entre música e vídeo */
function botao(d){top_().np?(d>0?step(1):prev()):move(d)}

const aviso=document.createElement('div');aviso.id='vol';aviso.hidden=true;$('#scr').append(aviso);
let sumir,podeVolume=(()=>{const a=new Audio();a.volume=.5;return a.volume===.5})();
if(/iP(hone|ad|od)/.test(navigator.userAgent))podeVolume=false;
function volume(d){
 if(podeVolume){S.vol=Math.round(Math.max(0,Math.min(1,(S.vol??1)+d*.05))*100)/100;au.volume=vd.volume=S.vol;save()}
 aviso.textContent=podeVolume?'🔊 '+'▮'.repeat(Math.round(S.vol*10)).padEnd(10,'▯'):'No iPhone, use os botões de volume';
 aviso.hidden=false;clearTimeout(sumir);sumir=setTimeout(()=>aviso.hidden=true,1500)}

/* cada música e vídeo lembra onde parou */
function lembrar(m,t){if(!t||m.currentTime<2)return;S.pm=S.pm||{};
 if(m.duration-m.currentTime<5)delete S.pm[t.id];else S.pm[t.id]=m.currentTime;
 if(t===cur())S.pos=m.currentTime;save()}
for(const[m,quem]of[[au,cur],[vd,()=>vid]]){let ultimo=0;
 m.addEventListener('loadedmetadata',()=>{const t=quem(),p=t&&S.pm?.[t.id];if(p&&p<m.duration-5)m.currentTime=p});
 m.addEventListener('timeupdate',()=>{if(Math.abs(m.currentTime-ultimo)>2){ultimo=m.currentTime;lembrar(m,quem())}});
 m.addEventListener('pause',()=>lembrar(m,quem()));
 m.addEventListener('ended',()=>{const t=quem();if(t&&S.pm){delete S.pm[t.id];save()}})}
document.addEventListener('visibilitychange',()=>lembrar(au,cur()));

/* confere se o arquivo tem imagem: com imagem é vídeo, sem imagem é música */
function ehVideo(blob,palpite){return new Promise(ok=>{const v=document.createElement('video'),u=URL.createObjectURL(blob);
 const fim=r=>{clearTimeout(tempo);v.removeAttribute('src');URL.revokeObjectURL(u);ok(r)},tempo=setTimeout(()=>fim(palpite),3000);
 if(!palpite)return fim(false);v.preload='metadata';v.muted=true;v.onloadedmetadata=()=>fim(v.videoWidth>0);v.onerror=()=>fim(palpite);v.src=u})}

vd.ondblclick=()=>cheia.click();
addEventListener('pronto',async()=>{au.volume=vd.volume=S.vol??1;
 for(const t of T.filter(t=>t.v))if(!await ehVideo(t.blob,true)){t.v=false;await tx('t',s=>s.put(t));draw()}});
