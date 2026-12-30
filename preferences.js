const prefs=document.querySelector('#prefs')
function eligible(s){
 return !(prefs.voices.checked && s.v[4]>0 ||
  prefs.bright.checked && s.v[16]>=3 ||
  prefs.fast.checked && (s.v[0]>=3 || s.v[10]>=3) ||
  prefs.bass.checked && /bass|hip.hop|chillhop|jazz beats|synthwave|electronic|r&b|reggae/i.test(s.genre))
}
function preference(s){
 switch(prefs.goal.value){
  case 'quiet':return (s.v[8]-s.v[10]-s.v[0])*.025
  case 'focus':return (4-s.v[4]-Math.abs(2-s.v[0]))*.03
  case 'lift':return (s.v[10]+s.v[12]+s.v[14])*.02
  case 'rest':return (s.v[6]-s.v[10]-s.v[16])*.025
  default:return 0
 }
}
function begin(){
 const catalog=songs.filter(eligible)
 const pool=demos.filter(eligible)
 if(pool.length<10||catalog.length<6){
  stopAudio()
  panel.innerHTML='<p role="status">Too few matches for five pairs. Adjust a listening filter to continue.</p>'
  return
 }
 historyPairs=[]
 current=session(pool,catalog,preference)
 render()
}
