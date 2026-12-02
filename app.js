const audio=document.getElementById('audio'), filesInput=document.getElementById('files'), playlist=document.getElementById('playlist');
const title=document.getElementById('trackTitle'),artist=document.getElementById('trackArtist'),seek=document.getElementById('seek');
let tracks=[],current=-1,shuffle=false,repeat=false,urls=[];
const fmt=s=>{if(!Number.isFinite(s))return'0:00';return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
function render(){const q=document.getElementById('search').value.toLowerCase();playlist.innerHTML='';const visible=tracks.map((t,i)=>({...t,i})).filter(t=>t.name.toLowerCase().includes(q));document.getElementById('count').textContent=tracks.length+' TRACKS';if(!visible.length){playlist.innerHTML='<div class="empty">A biblioteca está vazia.<br>Adiciona ficheiros de áudio para começar.</div>';return}visible.forEach(t=>{const el=document.createElement('div');el.className='song'+(t.i===current?' playing':'');el.innerHTML=`<span class="song-num">${String(t.i+1).padStart(2,'0')}</span><span class="song-name"></span><span class="song-meta">PLAY</span>`;el.querySelector('.song-name').textContent=t.name;el.addEventListener('click',()=>play(t.i));playlist.appendChild(el)})}
function play(i){if(i<0||i>=tracks.length)return;current=i;audio.src=tracks[i].url;audio.play().catch(()=>{});title.textContent=tracks[i].name.replace(/\.[^.]+$/,'');artist.textContent='LOCAL AUDIO FILE';document.getElementById('play').textContent='Ⅱ';render()}
function next(){if(!tracks.length)return;let n;if(shuffle&&tracks.length>1){do{n=Math.floor(Math.random()*tracks.length)}while(n===current)}else n=(current+1)%tracks.length;play(n)}
filesInput.addEventListener('change',e=>{for(const f of e.target.files){if(!f.type.startsWith('audio/'))continue;const url=URL.createObjectURL(f);urls.push(url);tracks.push({name:f.name,url})}render();if(current===-1&&tracks.length)play(0);filesInput.value=''});
document.getElementById('play').onclick=()=>{if(current<0){if(tracks.length)play(0);return}if(audio.paused){audio.play();document.getElementById('play').textContent='Ⅱ'}else{audio.pause();document.getElementById('play').textContent='▶'}};
document.getElementById('prev').onclick=()=>{if(audio.currentTime>3){audio.currentTime=0}else play((current-1+tracks.length)%tracks.length)};
document.getElementById('next').onclick=next;
document.getElementById('shuffle').onclick=e=>{shuffle=!shuffle;e.currentTarget.classList.toggle('active',shuffle)};
document.getElementById('repeat').onclick=e=>{repeat=!repeat;e.currentTarget.classList.toggle('active',repeat)};
document.getElementById('volume').oninput=e=>{audio.volume=Number(e.target.value);document.getElementById('volumeValue').textContent=Math.round(audio.volume*100)+'%'};
audio.volume=.8;audio.ontimeupdate=()=>{seek.value=audio.duration?audio.currentTime/audio.duration*100:0;document.getElementById('currentTime').textContent=fmt(audio.currentTime);document.getElementById('duration').textContent=fmt(audio.duration)};
seek.oninput=()=>{if(audio.duration)audio.currentTime=Number(seek.value)/100*audio.duration};
audio.onended=()=>{if(repeat){audio.currentTime=0;audio.play()}else next()};
document.getElementById('search').oninput=render;
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error));
