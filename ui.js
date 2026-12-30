function rows(list,play=false){return list.map((s,i)=>`<div class="row">${i+1}<div><strong>${s.title}</strong>${s.artist}${play?`<br><a href="https://open.spotify.com/search/${encodeURIComponent(s.title+' '+s.artist)}" target="_blank" rel="noreferrer">Find on Spotify ↗</a>`:''}</div><small>${s.genre}</small></div>`).join('')}
const panel=document.querySelector('section')
let recommendations=null, current, historyPairs=[]
function label(song,i){return i?'Track B':'Track A'}
function advance(i){
 historyPairs.push(current.pair.map((s,k)=>(k===i?'✓ ':'')+s.title+' — '+s.artist).join(' / '))
 render(current.choose(i===2?null:i))
}
function render(results){
 stopAudio()
 recommendations=results?results.top:null
 const n=current.round+1
 panel.innerHTML=results?`<small>Your listening list</small><h1>${results.picks?'Top matches':'Starting suggestions'}</h1>
<p>${results.picks?'Matches from different artists based on your choices.':'You skipped every pair, so these picks are general.'}</p>
<button id="save">Save top 6 to Spotify</button><button id="copy">Copy song list</button><div id="notice" role="status"></div>
${'<details><summary>Reveal the five pairs</summary>'+historyPairs.map((x,i)=>'<p>'+(i+1)+'. '+x+'</p>').join('')+'</details>'}
${rows(results.top,true)}
<details><summary>Explore ${results.more.length} more songs</summary>
<p>Sorted by similarity, including looser matches and repeat artists.</p>${rows(results.more)}</details>
<p>Rankings use hand-assigned ratings for rhythm, acoustic texture, vocals, warmth, space, energy, danceability, mood and tonal brightness.</p>`:
 `<small>Pair ${n} of 5</small><progress value="${n}" max="5" aria-label="Current pair"></progress><h1>Which sound do you prefer?</h1><p>Listen to either track before choosing. You can also skip this pair.</p><div class="grid">${current.pair.map((s,i)=>`<article class="card"><span class="art" aria-hidden="true"><span class="disc"></span></span><strong>${label(s,i)}</strong><div class="player"></div><button class="choose" aria-label="Choose ${label(s,i)}">Choose ${label(s,i)}</button></article>`).join('')}</div><button class="choose">Skip this pair</button>`
 if(results) playlistControls(results.top,results.more)
 else refreshPlayers()
 panel.querySelectorAll('.choose').forEach((button,i)=>button.onclick=()=>advance(i))
 const heading=panel.querySelector('h1')
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
}
function reset(){begin()}
prefs.onsubmit=e=>{e.preventDefault();prefs.querySelector('details').open=false;begin()}
const demos=['Quiet keys|Piano|140341011','Porch light|Country|340432333','After hours|Jazz|230421322','Soft horizon|Ambient|000440022','Tiny steps|Classical|340323244','Trailhead|Folk|340432233','Window seat|Jazz beats|220431322','Still water|Classical|140341011','Seaside|Bossa nova|340422443','Day glow|Electronic|310332334','Rain room|Ambient|000440022','Small circles|Minimalist classical|240331122','Moss trail|Game soundtrack|230432233','Night lights|Synthwave|310332333','Glass river|Drum and bass|410333323','Lamp glow|Chillhop|220431322','Westward|Country|240431222','Faded sky|Indie|230331222','Hearth|Classical|040440012','Porch swing|Jazz|230432332'].map((line,i)=>{
 const [title,genre,rating]=line.split('|')
 return {title,artist:'Original demo '+(i+1),genre,src:'audio/'+i+'.wav',v:[...rating].reduce((v,x)=>v.concat(+x,4-x),[])}
})
function stopAudio(){
 panel.querySelectorAll('audio').forEach(a=>{a.pause();a.removeAttribute('src');a.load()})
}
function refreshPlayers(){
 panel.querySelectorAll('.player').forEach((box,i)=>{
  const song=current.pair[i],src=song.src,name=label(song,i)
  box.innerHTML='<audio controls preload="metadata"></audio><span role="status"></span>'
  const player=box.querySelector('audio')
  player.setAttribute('aria-label','Listen to '+name)
  const repeat=document.createElement('button')
  repeat.className='repeat'
  repeat.setAttribute('aria-pressed','false')
  repeat.textContent='↻ Repeat'
  repeat.onclick=()=>{
   player.loop=!player.loop
   repeat.setAttribute('aria-pressed',String(player.loop))
   repeat.textContent=player.loop?'↻ Repeat on':'↻ Repeat'
  }
  player.after(repeat)
  player.volume=.25
  player.onplay=()=>panel.querySelectorAll('audio').forEach(other=>{if(other!==player)other.pause()})
  player.onerror=()=>box.querySelector('span').textContent='Cannot play this file. Try another recording.'
  player.src=src
 })
}
document.querySelector('#reset').onclick=reset
if(!resumePlaylist())reset()
