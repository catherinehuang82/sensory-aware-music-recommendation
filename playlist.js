// Public Spotify app ID only. Never include a client secret.
const clientId='2b04cf526ab04c2883b026a45943966e'
const callback=location.protocol==='https:'?new URL('./',location.href).href:location.origin+location.pathname
const key='soft-rotation-pending'
const encode64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
function playlistControls(top,more=[]){
 const notice=document.querySelector('#notice'),save=document.querySelector('#save')
 save.textContent='Save top '+top.length+' to Spotify'
 document.querySelector('#copy').onclick=async()=>{
  const text=top.map(s=>s.title+' — '+s.artist).join('\n')
  try{await navigator.clipboard.writeText(text);notice.textContent='Song list copied.'}
  catch{const box=document.createElement('textarea');box.readOnly=true;box.value=text;notice.replaceChildren(box);box.select()}
 }
 if(!clientId||location.protocol==='file:'){
  save.disabled=true
  notice.textContent='Spotify saving needs a connected developer app and a hosted page. You can still copy the list or open each song.'
  return
 }
 save.onclick=async()=>{
  try{
   const random=()=>encode64(crypto.getRandomValues(new Uint8Array(48)))
   const verifier=random(),state=random()
   const challenge=encode64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
   sessionStorage.setItem(key,JSON.stringify({state,verifier,at:Date.now(),ids:top.concat(more).map(s=>songs.indexOf(s))}))
   location.assign('https://accounts.spotify.com/authorize?'+new URLSearchParams({client_id:clientId,response_type:'code',scope:'playlist-modify-private',redirect_uri:callback,state,code_challenge_method:'S256',code_challenge:challenge}))
  }catch{notice.textContent='Sign-in needs a secure page and tab storage.'}
 }
}
function resumePlaylist(){
 if(!clientId)return false
 const q=new URLSearchParams(location.search)
 if(!clientId||!q.has('state'))return false
 const pending=JSON.parse(sessionStorage.getItem(key)||'null')
 history.replaceState(null,'',location.pathname)
 if(!pending||pending.state!==q.get('state'))return false
 sessionStorage.removeItem(key)
 const ranked=pending.ids.map(id=>songs[id]),top=ranked.slice(0,6)
 panel.innerHTML='<h1>Your playlist</h1><div id="notice" role="status"></div><button id="save"></button><button id="copy">Copy song list</button>'+rows(top,true)
 playlistControls(top,ranked.slice(6))
 const note=document.querySelector('#notice'),btn=document.querySelector('#save')
 if(!q.has('code')||Date.now()-pending.at>600000){note.textContent='Sign-in canceled or expired. Nothing saved.';return true}
 btn.disabled=true
 note.textContent='Checking Spotify matches…'
 prepare(ranked,q.get('code'),pending.verifier,note,btn).catch(error=>{note.textContent=(error.message==='403'?'Spotify denied access. Check the app allowlist.':error.message==='429'?'Spotify is rate limiting requests. Try later.':'Spotify could not complete the search. Please try again.')+' Nothing saved.';btn.disabled=false})
 return true
}
async function prepare(ranked,code,verifier,note,btn){
 const token=await fetch('https://accounts.spotify.com/api/token',{method:'POST',body:new URLSearchParams({grant_type:'authorization_code',client_id:clientId,redirect_uri:callback,code,code_verifier:verifier})})
 if(!token.ok)throw Error('Sign-in')
 const {access_token}=await token.json()
 async function api(path,body){
  const r=await fetch('https://api.spotify.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify(body)})
  if(!r.ok)throw Error(String(r.status))
  return r.json()
 }
 const tracks=await matchSix(ranked,async query=>{
  const data=await api('search?'+new URLSearchParams({type:'track',limit:10,q:query}))
  return data.tracks.items
 })
 if(!btn.isConnected)return
 if(tracks.length<6){
  note.textContent='Only '+tracks.length+' verified matches. No playlist created.'
  btn.hidden=true
  return
 }
 const selected=tracks.map(m=>m.song)
 panel.querySelectorAll('.row').forEach(row=>row.remove())
 panel.insertAdjacentHTML('beforeend',rows(selected,true))
 playlistControls(selected,ranked.filter(s=>!selected.includes(s)))
 const skipped=tracks.filter(m=>!ranked.slice(0,6).includes(m.song)).length
 note.textContent=(skipped?skipped+' replacement(s) from your ranked list. ':'')+'Review the six tracks below. Spotify may make the empty playlist public. You’ll set it to private before adding music.'
 const list=document.createElement('ol')
 for(const {track} of tracks){
  const li=document.createElement('li')
  li.textContent=track.name+' — '+track.artists.map(a=>a.name).join(', ')
  list.append(li)
 }
 note.append(list)
 btn.disabled=false
 btn.textContent='Create empty playlist'
 btn.onclick=async()=>{
  btn.disabled=true
  let playlist
  try{playlist=await api('me/playlists',{name:'Soft Rotation',public:false})}
  catch{note.textContent='Creation interrupted. Check your Spotify library before retrying.';return}
  const link=document.createElement('a')
  link.href='https://open.spotify.com/playlist/'+playlist.id
  link.target='_blank'
  link.rel='noreferrer'
  link.textContent='Open empty playlist in Spotify ↗'
  note.replaceChildren(link,document.createElement('br'),'Choose … → Make private in Spotify. Check that it says “Private Playlist”, then return here. This app cannot verify access.')
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox'
  label.append(box,' I confirmed this playlist is private in Spotify.')
  note.append(document.createElement('br'),label)
  box.onchange=()=>{btn.disabled=!box.checked}
  btn.textContent='Add six songs'
  btn.onclick=async()=>{
   if(!box.checked||btn.disabled)return
   btn.disabled=box.disabled=true
   try{
    await api('playlists/'+playlist.id+'/items',{uris:tracks.map(m=>m.track.uri)})
    note.textContent='Six songs saved. '
   }catch{note.textContent='Save interrupted. Check the playlist before retrying. '}
   link.textContent='Open playlist ↗'
   note.append(link)
  }
 }
}
async function matchSix(ranked,search){
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')
 const matches=[],used=new Set()
 for(const song of ranked){
  const artist=song.artist.split(/ & | feat\. /)[0]
  const items=await search(song.title+' '+artist)
  const track=items.find(t=>t&&t.uri&&!used.has(t.uri)&&t.is_playable!==false&&
   norm(t.name)===norm(song.title)&&t.artists.some(a=>[norm(artist),norm(song.artist)].includes(norm(a.name))))
  if(!track)continue
  used.add(track.uri)
  matches.push({song,track})
  if(matches.length===6)break
 }
 return matches
}
