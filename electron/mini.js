const title=document.getElementById('title'),artist=document.getElementById('artist'),play=document.getElementById('play');
let playing=false;
if(window.tfDesktop){
 window.tfDesktop.onPlayerState(s=>{title.textContent=s.title||'Nenhuma música selecionada';artist.textContent=s.artist||'LOCAL AUDIO';playing=!!s.playing;play.textContent=playing?'Ⅱ':'▶';});
}
document.getElementById('prev').onclick=()=>window.tfDesktop?.miniControl('prev');
document.getElementById('next').onclick=()=>window.tfDesktop?.miniControl('next');
play.onclick=()=>window.tfDesktop?.miniControl('play');
document.getElementById('close').onclick=()=>window.tfDesktop?.hideMini();
