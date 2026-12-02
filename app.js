const audio=document.getElementById('audio'), filesInput=document.getElementById('files'), playlist=document.getElementById('playlist');
const title=document.getElementById('trackTitle'),artist=document.getElementById('trackArtist'),seek=document.getElementById('seek');
let tracks=[],current=-1,shuffle=false,repeat=false,urls=[];
const fmt=s=>{if(!Number.isFinite(s))return'0:00';return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
function desktopState(){if(!window.tfDesktop)return;window.tfDesktop.publishState({title:title.textContent,artist:artist.textContent,playing:!audio.paused});}
function render(){const q=document.getElementById('search').value.toLowerCase();playlist.innerHTML='';const visible=tracks.map((t,i)=>({...t,i})).filter(t=>t.name.toLowerCase().includes(q));document.getElementById('count').textContent=tracks.length+' TRACKS';if(!visible.length){playlist.innerHTML='<div class="empty">A biblioteca está vazia.<br>Adiciona ficheiros de áudio para começar.</div>';return}visible.forEach(t=>{const el=document.createElement('div');el.className='song'+(t.i===current?' playing':'');el.innerHTML=`<span class="song-num">${String(t.i+1).padStart(2,'0')}</span><span class="song-name"></span><span class="song-meta">PLAY</span>`;el.querySelector('.song-name').textContent=t.name;el.addEventListener('click',()=>play(t.i));playlist.appendChild(el)})}
function play(i){if(i<0||i>=tracks.length)return;current=i;audio.src=tracks[i].url;audio.play().catch(()=>{});title.textContent=tracks[i].name.replace(/\.[^.]+$/,'');artist.textContent='LOCAL AUDIO FILE';document.getElementById('play').textContent='Ⅱ';render();desktopState()}
function next(){if(!tracks.length)return;let n;if(shuffle&&tracks.length>1){do{n=Math.floor(Math.random()*tracks.length)}while(n===current)}else n=(current+1)%tracks.length;play(n)}
function togglePlay(){if(current<0){if(tracks.length)play(0);return}if(audio.paused)audio.play().catch(()=>{});else audio.pause()}
filesInput.addEventListener('change',e=>{for(const f of e.target.files){if(!f.type.startsWith('audio/'))continue;const url=URL.createObjectURL(f);urls.push(url);tracks.push({name:f.name,url})}render();if(current===-1&&tracks.length)play(0);filesInput.value=''});
document.getElementById('play').onclick=togglePlay;
document.getElementById('prev').onclick=()=>{if(!tracks.length)return;if(audio.currentTime>3)audio.currentTime=0;else play((current-1+tracks.length)%tracks.length)};
document.getElementById('next').onclick=next;
document.getElementById('shuffle').onclick=e=>{shuffle=!shuffle;e.currentTarget.classList.toggle('active',shuffle)};
document.getElementById('repeat').onclick=e=>{repeat=!repeat;e.currentTarget.classList.toggle('active',repeat)};
document.getElementById('volume').oninput=e=>{audio.volume=Number(e.target.value);document.getElementById('volumeValue').textContent=Math.round(audio.volume*100)+'%'};
audio.volume=.8;
audio.ontimeupdate=()=>{seek.value=audio.duration?audio.currentTime/audio.duration*100:0;document.getElementById('currentTime').textContent=fmt(audio.currentTime);document.getElementById('duration').textContent=fmt(audio.duration)};
audio.onplay=()=>{document.getElementById('play').textContent='Ⅱ';desktopState()};
audio.onpause=()=>{document.getElementById('play').textContent='▶';desktopState()};
audio.onended=()=>{if(repeat){audio.currentTime=0;audio.play()}else next()};
seek.oninput=()=>{if(audio.duration)audio.currentTime=Number(seek.value)/100*audio.duration};
document.getElementById('search').oninput=render;
document.getElementById('showMini').onclick=()=>window.tfDesktop?.showMini();
document.querySelectorAll('[data-style]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-style]').forEach(b=>b.classList.toggle('active',b===button));const art=document.querySelector('.track-art');art.classList.remove('style-vinyl','style-cd','style-cassette');art.classList.add('style-'+button.dataset.style)}));
window.tfDesktop?.onMiniControl(action=>{if(action==='play')togglePlay();if(action==='next')next();if(action==='prev'&&tracks.length)play((current-1+tracks.length)%tracks.length)});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error));

window.tfDesktop?.onStopPlayback(() => {
  audio.pause();
  audio.currentTime = 0;
  document.getElementById('play').textContent = '▶';
  seek.value = 0;
  document.getElementById('currentTime').textContent = '0:00';
  desktopState();
});
