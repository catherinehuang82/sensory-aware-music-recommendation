// Public Spotify app ID only. Never include a client secret.
const clientId='2b04cf526ab04c2883b026a45943966e'
const callback=location.protocol==='https:'?new URL('./',location.href).href:location.origin+location.pathname
const key='soft-rotation-pending'
const encode64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
function playlistControls(top){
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
   sessionStorage.setItem(key,JSON.stringify({state,verifier,at:Date.now(),ids:top.map(s=>songs.indexOf(s))}))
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
 const top=pending.ids.map(id=>songs[id])
 panel.innerHTML='<h1>Your playlist</h1><div id="notice" role="status"></div><button id="save"></button><button id="copy">Copy song list</button>'+rows(top,true)
 playlistControls(top)
 const note=document.querySelector('#notice'),btn=document.querySelector('#save')
 if(!q.has('code')||Date.now()-pending.at>600000){note.textContent='Sign-in canceled or expired. Nothing saved.';return true}
 btn.disabled=true
 note.textContent='Checking Spotify matches…'
 prepare(top,q.get('code'),pending.verifier,note,btn).catch(()=>{note.textContent='Could not verify every match. Nothing saved. Try the individual links.';btn.disabled=false})
 return true
}
async function prepare(top,code,verifier,note,btn){
 const token=await fetch('https://accounts.spotify.com/api/token',{method:'POST',body:new URLSearchParams({grant_type:'authorization_code',client_id:clientId,redirect_uri:callback,code,code_verifier:verifier})})
 if(!token.ok)throw Error('Sign-in')
 const {access_token}=await token.json()
 async function api(path,body){
  const r=await fetch('https://api.spotify.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify(body)})
  if(!r.ok)throw Error('Spotify')
  return r.json()
 }
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')
 const tracks=[]
 for(const s of top){
  const artist=s.artist.split(/ & | feat\. /)[0]
  const data=await api('search?'+new URLSearchParams({type:'track',limit:10,q:s.title+' '+artist}))
  const t=data.tracks.items.find(t=>t&&t.is_playable!==false&&norm(t.name.split(' - ')[0])===norm(s.title)&&t.artists.some(a=>norm(a.name)===norm(artist)||norm(a.name)===norm(s.artist)))
  if(!t)throw Error('No exact match')
  tracks.push(t)
 }
 note.textContent='Review these recordings before saving a private playlist.'
 const list=document.createElement('ol')
 for(const t of tracks){
  const li=document.createElement('li')
  li.textContent=t.name+' — '+t.artists.map(a=>a.name).join(', ')
  list.append(li)
 }
 note.append(list)
 btn.disabled=false
 btn.textContent='Create private playlist'
 btn.onclick=async()=>{
  btn.disabled=true
  let playlist
  try{
   playlist=await api('me/playlists',{name:'Soft Rotation',public:false})
   await api('playlists/'+playlist.id+'/items',{uris:tracks.map(t=>t.uri)})
   note.textContent='Playlist saved. '
  }catch{note.textContent='Save interrupted. Check Spotify before retrying. '}
  if(playlist){const link=document.createElement('a');link.href='https://open.spotify.com/playlist/'+playlist.id;link.textContent='Open playlist';note.append(link)}
 }
}
