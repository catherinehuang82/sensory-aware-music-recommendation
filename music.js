// Hand-authored ratings, 0–4: pulse, acoustic texture, vocals, warmth, spaciousness, energy, danceability, valence, brightness.
const songs = `Here Comes the Sun|The Beatles|Folk pop|344412244
Sunset Lover|Petit Biscuit|Electronic|301342223
Don't Know Why|Norah Jones|Vocal jazz|244431212
River Flows in You|Yiruma|Piano|140341013
Put Your Records On|Corinne Bailey Rae|Soul|334422344
Bloom|The Paper Kites|Indie folk|143441122
Better Together|Jack Johnson|Acoustic pop|344422343
A Walk|Tycho|Electronic|310342233
Banana Pancakes|Jack Johnson|Acoustic pop|244421332
Come Away With Me|Norah Jones|Vocal jazz|144441122
Pink + White|Frank Ocean|R&B|224332223
Clair de lune|Claude Debussy|Classical|040241012
Sea of Love|Cat Power|Indie folk|143341112
Friday Morning|Khruangbin|Instrumental soul|230432332
Holocene|Bon Iver|Indie folk|243242113
Easy|Commodores|Soul|234422332
Harvest Moon|Neil Young|Folk|244431232
Awake|Tycho|Electronic|310233223
Gymnopédie No. 1|Erik Satie|Piano|040140011
By Your Side|Sade|Soul|224441222
One Summer’s Day|Joe Hisaishi|Piano|140241023
Beyond|Leon Bridges|Soul|234432232
Sunrise|Norah Jones|Vocal jazz|243421233
Weightless|Marconi Union|Ambient|000240021
Heartbeats|José González|Acoustic|243232213
Daydream|Tycho|Electronic|210342233
Is This Love|Bob Marley & The Wailers|Reggae|334412443
The Girl from Ipanema|Stan Getz & João Gilberto|Bossa nova|243431333
Bluebird|Alexis Ffrench|Piano|240331023
Mystery of Love|Sufjan Stevens|Indie folk|243341113
Luv(sic) Pt. 3 (Instrumental)|Nujabes|Jazz beats|320322322
An Ending (Ascent)|Brian Eno|Ambient|000140012
Blackbird|The Beatles|Acoustic|243321123
Lovely Day|Bill Withers|Soul|324413443
Kiss the Rain|Yiruma|Piano|140141012
August 10|Khruangbin|Instrumental soul|330422332
Yellow|Coldplay|Alternative|324323223
The Scientist|Coldplay|Piano pop|244332111
Ocean Eyes|Billie Eilish|Dream pop|114341112
Birds of a Feather|Billie Eilish|Pop|324333433
Lover|Taylor Swift|Pop|234432233
Cardigan|Taylor Swift|Indie pop|224331212
Golden Hour|Kacey Musgraves|Country pop|234432233
Dreams|Fleetwood Mac|Soft rock|334332423
Landslide|Fleetwood Mac|Folk|144341112
Fast Car|Tracy Chapman|Folk|344332212
Vienna|Billy Joel|Piano pop|244432222
Just the Two of Us|Grover Washington Jr. & Bill Withers|Soul|334422443
Stand by Me|Ben E. King|Soul|334432333
What a Wonderful World|Louis Armstrong|Jazz|144441141
Three Little Birds|Bob Marley & The Wailers|Reggae|334422443
I'm Yours|Jason Mraz|Acoustic pop|344423344
Lucky|Jason Mraz & Colbie Caillat|Acoustic pop|244432343
Bubbly|Colbie Caillat|Acoustic pop|244431343
Photograph|Ed Sheeran|Pop|234432212
Perfect|Ed Sheeran|Pop|244432233
Gravity|John Mayer|Blues|234431221
Slow Dancing in a Burning Room|John Mayer|Blues|234332211
Best Part|Daniel Caesar & H.E.R.|R&B|244441331
Get You|Daniel Caesar feat. Kali Uchis|R&B|224441321
Location|Khalid|R&B|314332322
Good Days|SZA|R&B|224342223
Sweet Creature|Harry Styles|Folk pop|244431233
Adore You|Harry Styles|Pop|324323433
Sunday Morning|Maroon 5|Pop|334423433
Somewhere Only We Know|Keane|Piano rock|334323223
Space Song|Beach House|Dream pop|213342112
Sunsetz|Cigarettes After Sex|Dream pop|213341111
Show Me How|Men I Trust|Indie pop|323341321
Can I Call You Tonight?|Dayglow|Indie pop|323323334
Riptide|Vance Joy|Indie folk|344323334
Home|Edward Sharpe & The Magnetic Zeros|Indie folk|344423343
Nuvole Bianche|Ludovico Einaudi|Piano|240342012
Comptine d'un autre été|Yann Tiersen|Piano|240331112
Aruarian Dance|Nujabes|Jazz beats|230441322
Porcelain|Moby|Electronic|211342213
1/1|Brian Eno|Ambient|000440022
A Walk in the Skies|Joe Hisaishi|Orchestral|140341023
Spiegel im Spiegel|Arvo Pärt|Minimalist classical|040340012
Opening|Philip Glass|Minimalist classical|240332122
Written on the Sky|Max Richter|Minimalist classical|140341011
Sweden|C418|Game soundtrack|130341012
Wet Hands|C418|Game soundtrack|140341022
Gusty Garden Galaxy|Mahito Yokota|Game soundtrack|340323144
Resurrections|Lena Raine|Game soundtrack|310333223
A Moment Apart|ODESZA|Electronic|211343233
Resonance|HOME|Synthwave|310332332
A Real Hero|College & Electric Youth|Synthwave|313332332
Circles|Adam F|Drum and bass|410333322
Inner City Life|Goldie|Drum and bass|413333322
Feather|Nujabes|Hip-hop|334322332
Snowman|WYS|Chillhop|220431322
Affection|Jinsang|Chillhop|220431322
Take Me Home, Country Roads|John Denver|Country|344432343
Jolene|Dolly Parton|Country|344323313
Rainbow|Kacey Musgraves|Country|144441122
Both Sides Now|Joni Mitchell|Folk|144341112
The Sound of Silence|Simon & Garfunkel|Folk|244331112
Fade Into You|Mazzy Star|Dream pop|213341111
Into the Mystic|Van Morrison|Soul|234432232`.split('\n').map(line=>{
 const [title,artist,genre,v]=line.split('|')
 return {title,artist,genre,v:[...v].map(Number).reduce((a,x)=>a.concat(x,4-x),[])}
})
function cosine(a,b){
 const dot=(x,y)=>x.reduce((s,n,i)=>s+n*y[i],0)
 return dot(a,b)/Math.sqrt(dot(a,a)*dot(b,b))
}
function session(candidates=songs,catalog=songs,bonus=()=>0){
 const sample=(items,count)=>items[Math.floor(Math.random()*Math.min(count,items.length))]
 const start=sample(candidates,candidates.length)
 const contrasts=candidates.filter(s=>s!==start&&s.genre!==start.genre&&s.artist!==start.artist)
 const second=sample(contrasts.length?contrasts:candidates.filter(s=>s!==start),candidates.length)
 let profile=Array(18).fill(1), picks=0, seen=new Set(), pair=[start,second],round=0
 const score=s=>cosine(profile,s.v)+bonus(s)
 const ranked=()=>catalog.filter(s=>!seen.has(s)).sort((a,b)=>score(b)-score(a))
 return {get pair(){return pair},get round(){return round},choose(i){
  if(round>=5) return
  if(i!==null) picks++
  if(i!==null) profile=profile.map((n,k)=>n+pair[i].v[k]+.25*(pair[i].v[k]-pair[1-i].v[k]))
  pair.forEach(s=>seen.add(s))
  round++
  const pool=ranked()
  if(round===5){
   const artists=new Set()
   const top=pool.filter(s=>!artists.has(s.artist)&&artists.add(s.artist)).slice(0,6)
   return {top,more:pool.filter(s=>!top.includes(s)),picks}
  }
  const available=candidates.filter(s=>!seen.has(s)).sort((a,b)=>score(b)-score(a))
  const first=sample(available,11-2*round), weight=.85-.13*round
  const utility=s=>score(s)-weight*cosine(first.v,s.v)
  const other=sample(available.filter(s=>s.artist!==first.artist&&s.genre!==first.genre).sort((a,b)=>utility(b)-utility(a)),7-round) || available.find(s=>s!==first)
  pair=Math.random()<.5?[other,first]:[first,other]
 }}
}
