(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const modal=$('gameModal'),stage=$('gameStage'),title=$('gameTitle'),progress=$('gameProgress'),scoreText=$('gameScore'),next=$('nextQuestion');
 if(!modal||!stage||!next)return;
 const praise=['Hebat sekali! Bu Guru bangga padamu!','Masya Allah, jawabanmu benar!','Wah, luar biasa! Terus semangat, ya!','Pintar sekali! Kamu hebat!','Alhamdulillah, tepat sekali!','Yeay! Jawabanmu benar!','Cerdas! Terus bersinar, ya!','Bagus sekali! Beri dirimu tepuk tangan!'];
 let lastPraiseIndex=-1;
 function randomPraise(){let n=Math.floor(Math.random()*praise.length);if(praise.length>1&&n===lastPraiseIndex)n=(n+1+Math.floor(Math.random()*(praise.length-1)))%praise.length;lastPraiseIndex=n;return praise[n];}
 let soundEnabled=true,audioContext=null,musicTimer=null,musicStep=0;
 const teacherVoices={
  abc:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/b534416f-e6cd-4631-9739-c83a22f5e68d.mp3',segments:[[2.64,3.94],[6.16,7.34],[9.92,11.14],[12.56,13.78],[15.52,16.70],[17.78,18.94],[20.16,21.50]]},
  count:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/1af00b1b-7060-4cba-a933-8fb959b49a90.mp3',segments:[[2.16,3.50],[3.68,5.14],[5.28,6.66],[6.80,8.34],[8.80,10.02]]},
  animals:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/b7c7a27e-a4ce-4d94-a6c5-ee08e9cd3348.mp3',segments:[[1.44,3.54],[3.68,6.02],[6.16,8.62],[8.72,10.90],[11.04,13.34]]},
  hijaiyah:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/8dda80da-69e7-4047-b31e-8630e8401224.mp3',segments:[[3.04,4.70],[4.88,6.86],[7.04,8.70],[8.88,10.30],[10.48,12.30],[12.32,14.22]]},
  shapes:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/6c529644-daf7-4de5-9ea2-582cc1ca6a56.mp3',segments:[[2.56,5.30],[5.44,7.90],[8.08,9.98],[9.96,12.70],[12.72,14.62]]},
  habits:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/70ffdd8d-65d4-43cf-ac9d-d137ef670ae5.mp3',segments:[[2.00,4.42],[4.56,6.58],[6.72,10.18],[10.32,13.38],[13.52,17.18]]},
  puzzle:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/4bc9d353-f49a-4d3a-a2f9-4f9a2413adab.mp3',segments:[[5.04,8.50],[10.48,13.85],[15.92,19.25],[21.12,24.55]]},
  memory:{url:'https://cdn.creativeclaw.co/u/b058891e/audio/eca1d612-4364-4455-8b7f-a07a97588fde.mp3',segments:[[2.00,3.66],[3.84,6.06],[6.04,8.06],[8.08,9.98],[9.96,12.00],[12.02,14.70]]}
 };
 const teacherQuestionAudio=new Audio();
 teacherQuestionAudio.preload='auto';
 const teacherFeedbackAudio=new Audio();
 teacherFeedbackAudio.preload='auto';
 teacherFeedbackAudio.volume=.98;
 const teacherFeedbackVoices={
  correct:'https://cdn.creativeclaw.co/u/b058891e/audio/394ccecc-32e0-4955-a5ba-363a4b219a95.mp3',
  wrong:'https://cdn.creativeclaw.co/u/b058891e/audio/ba6ab111-e602-420d-8f3c-9dc98ec14306.mp3'
 };
 function playTeacherFeedback(kind){
  if(!soundEnabled)return;
  stopTeacherSegment();
  teacherFeedbackAudio.pause();
  teacherFeedbackAudio.currentTime=0;
  teacherFeedbackAudio.src=teacherFeedbackVoices[kind];
  const result=teacherFeedbackAudio.play();
  if(result&&result.catch)result.catch(()=>{});
 }
 let voiceRequestId=0,voiceCutTimer=null;
 teacherQuestionAudio.playbackRate=.68;
 teacherQuestionAudio.preservesPitch=true;
 teacherQuestionAudio.volume=.9;
 function stopTeacherSegment(){
  voiceRequestId++;
  teacherQuestionAudio.onloadedmetadata=null;
  teacherQuestionAudio.ontimeupdate=null;
  if(voiceCutTimer){clearInterval(voiceCutTimer);voiceCutTimer=null;}
  teacherQuestionAudio.pause();
 }
 function playTeacherSegment(key,segmentIndex){
  teacherFeedbackAudio.pause();
  const voice=teacherVoices[key],range=voice&&voice.segments[segmentIndex];
  if(!soundEnabled||!range)return;
  stopTeacherSegment();
  const requestId=voiceRequestId;
  if(teacherQuestionAudio.dataset.voiceKey!==key){
   teacherQuestionAudio.src=voice.url;
   teacherQuestionAudio.dataset.voiceKey=key;
   teacherQuestionAudio.load();
  }
  const play=()=>{
   if(requestId!==voiceRequestId||!soundEnabled)return;
   teacherQuestionAudio.onloadedmetadata=null;
   teacherQuestionAudio.playbackRate=.68;
   teacherQuestionAudio.currentTime=range[0];
   const safeEnd=Math.max(range[0]+.35,range[1]-.48);
   voiceCutTimer=setInterval(()=>{
    if(requestId!==voiceRequestId){clearInterval(voiceCutTimer);voiceCutTimer=null;return;}
    if(teacherQuestionAudio.currentTime>=safeEnd){
     teacherQuestionAudio.pause();
     teacherQuestionAudio.ontimeupdate=null;
     clearInterval(voiceCutTimer);voiceCutTimer=null;
    }
   },35);
   const result=teacherQuestionAudio.play();
   if(result&&result.catch)result.catch(()=>{});
  };
  if(teacherQuestionAudio.readyState>=1)play();
  else teacherQuestionAudio.onloadedmetadata=play;
 }
 function playTone(type='correct'){
  if(!soundEnabled)return;
  try{
   const AudioCtx=window.AudioContext||window.webkitAudioContext;
   if(!AudioCtx)return;
   audioContext=audioContext||new AudioCtx();
   if(audioContext.state==='suspended')audioContext.resume();
   const now=audioContext.currentTime;
   const notes=type==='correct'?[660,880]:type==='wrong'?[260,190]:type==='match'?[740,990,1180]:type==='prompt'?[880]:[520,660];
   notes.forEach((hz,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='sine';osc.frequency.setValueAtTime(hz,now+i*.09);gain.gain.setValueAtTime(.0001,now+i*.09);gain.gain.exponentialRampToValueAtTime(.075,now+i*.09+.018);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.09+.16);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now+i*.09);osc.stop(now+i*.09+.18)});
  }catch(_){}
 }
 function startMusic(){
  if(!soundEnabled||musicTimer)return;
  const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
  audioContext=audioContext||new AudioCtx();if(audioContext.state==='suspended')audioContext.resume();
  const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33];
  musicStep=0;
  musicTimer=window.setInterval(()=>{
   if(!soundEnabled||!audioContext||audioContext.state!=='running')return;
   const now=audioContext.currentTime,osc=audioContext.createOscillator(),gain=audioContext.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(melody[musicStep%melody.length],now);
   gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.018,now+.035);gain.gain.exponentialRampToValueAtTime(.0001,now+.30);
   osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+.32);musicStep++;
  },360);
 }
 function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null}}
 function bindSoundToggle(){
  const toggle=$('gameSoundToggle');if(!toggle)return;
  toggle.textContent=soundEnabled?'♫ Suara aktif':'♫ Suara mati';
  toggle.setAttribute('aria-pressed',String(soundEnabled));
  toggle.setAttribute('aria-label',soundEnabled?'Matikan efek suara':'Aktifkan efek suara');
  toggle.onclick=()=>{soundEnabled=!soundEnabled;bindSoundToggle();if(soundEnabled){playTone('start');startMusic()}else{stopMusic();stopTeacherSegment();teacherFeedbackAudio.pause();if(audioContext&&audioContext.state==='running')audioContext.suspend();}};
 }
 const games={
  abc:{title:'Tebak Huruf ABC',kind:'abc',items:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')},
  count:{title:'Berhitung Ceria',kind:'quiz',items:[
   ['Ayo hitung bintang satu per satu. Ada berapa?','3',['2','3','4','5'],'⭐　⭐　⭐'],['Perhatikan gambar bola basket. Ada berapa bola basket?','4',['3','4','5','6'],'🏀　🏀　🏀　🏀'],['Ada dua bola. Angka berapakah yang menunjukkan jumlahnya?','2',['1','2','3','4'],'⚽　⚽'],['Hitung bunga dari kiri ke kanan. Ada berapa bunga?','5',['4','5','6','7'],'🌼　🌼　🌼　🌼　🌼'],['Di keranjang ada tiga apel. Berapa jumlah apel semuanya?','3',['2','3','4','5'],'🍎　🍎　🍎']]
  },
  animals:{title:'Tebak Hewan',kind:'quiz',items:[
   ['Kucing mengeong “meong”. Hewan manakah yang mengeong?','Kucing',['Kucing','Ayam','Sapi','Bebek'],'🐱'],['Hewan besar dengan belalai panjang adalah…','Gajah',['Kelinci','Gajah','Kuda','Kambing'],'🐘'],['Saat pagi terdengar “kukuruyuk”. Itu suara…','Ayam',['Bebek','Sapi','Ayam','Kucing'],'🐓'],['Hewan bertelinga panjang yang suka makan wortel adalah…','Kelinci',['Kelinci','Harimau','Ikan','Burung'],'🐰'],['Susu yang kita minum dapat berasal dari…','Sapi',['Kuda','Sapi','Ayam','Kucing'],'🐄']]
  },
  hijaiyah:{title:'Huruf Hijaiyah',kind:'hijaiyah',items:['ا','ب','ت','ث','ج','ح']},
  shapes:{title:'Bentuk & Warna',kind:'quiz',items:[
   ['Daun yang sehat biasanya berwarna…','Hijau',['Merah','Biru','Hijau','Ungu'],'🌿'],['Bangun datar dengan tiga sisi disebut…','Segitiga',['Lingkaran','Persegi','Segitiga','Bintang'],'🔺'],['Pisang yang sudah matang biasanya berwarna…','Kuning',['Ungu','Kuning','Biru','Hijau'],'🍌'],['Bentuk roda dan jam dinding umumnya…','Lingkaran',['Persegi','Segitiga','Lingkaran','Persegi panjang'],'🛞'],['Langit cerah pada siang hari tampak berwarna…','Biru',['Merah','Biru','Cokelat','Hitam'],'🌤️']]
  },
  habits:{title:'Kebiasaan Baik',kind:'quiz',items:[
   ['Saat bertemu guru atau teman Muslim, salam yang baik adalah…','Assalamu’alaikum',['Selamat tidur','Assalamu’alaikum','Sampai jumpa','Diam saja'],'👋'],['Sebelum mulai makan, kebiasaan baik yang kita lakukan adalah…','Berdoa',['Berlari','Berdoa','Bermain','Tidur'],'🤲'],['Teman kesulitan membawa buku. Sikap baik kita adalah…','Menolong',['Mengejek','Mengabaikan','Menolong','Marah'],'🤝'],['Selesai bermain, kita mengembalikan mainan ke tempatnya. Itu berarti…','Dirapikan',['Ditinggalkan','Dirapikan','Disembunyikan','Dilempar'],'🧸'],['Tidak sengaja menyenggol teman. Apa yang sebaiknya kita ucapkan?','Meminta maaf',['Menyalahkan teman','Marah','Meminta maaf','Pergi'],'🙏']]
  },
  puzzle:{title:'Puzzle Susun Kata',kind:'puzzle',items:[
   {word:'BUKU',scramble:['U','B','U','K'],hint:'Benda untuk membaca dan belajar.',visual:'📚'},
   {word:'BOLA',scramble:['A','B','O','L'],hint:'Benda bulat untuk bermain.',visual:'⚽'},
   {word:'SAPI',scramble:['I','S','A','P'],hint:'Hewan yang menghasilkan susu.',visual:'🐄'},
   {word:'IBU',scramble:['U','I','B'],hint:'Panggilan sayang untuk orang tua perempuan.',visual:'👩‍👧'}
  ]},
  memory:{title:'Kartu Ingatan',kind:'memory',items:[['⭐','Bintang'],['❤️','Hati'],['🌼','Bunga'],['☀️','Matahari'],['⚽','Bola'],['🌙','Bulan']]}
 };
 let activeKey=null,active=null,index=0,score=0,answered=false,selected=[],memoryFirst=null,memoryLock=false,matches=0,rounds=0;
 let activeRun=0,gameTimers=new Set(),puzzleResetTimer=null;
 function scheduleGame(fn,delay){const run=activeRun;const timer=window.setTimeout(()=>{gameTimers.delete(timer);if(run!==activeRun||!active)return;fn()},delay);gameTimers.add(timer);return timer;}
 function clearGameTimers(){gameTimers.forEach(timer=>window.clearTimeout(timer));gameTimers.clear();puzzleResetTimer=null;}
 function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el}
 function setCoach(message){let coach=$('gameCoach');if(coach)coach.textContent=message}
 function start(key){const game=games[key];if(!game)return;clearGameTimers();activeRun++;activeKey=key;active=game;index=0;score=0;rounds=0;matches=0;selected=[];memoryFirst=null;memoryLock=false;answered=false;title.textContent=active.title;scoreText.textContent='Bintang: 0 ★';next.hidden=true;next.disabled=true;next.textContent='Berikutnya →';render();modal.hidden=false;document.body.style.overflow='hidden';bindSoundToggle();playTone('start');startMusic();const closeButton=$('gameClose');if(closeButton)closeButton.focus()}
 function baseStage(labelText,promptText){stage.replaceChildren();const label=node('div','question-label',labelText);const prompt=node('h3','question-prompt',promptText);stage.append(label,prompt)}
 function updateProgress(done,total){progress.style.width=Math.round(done/total*100)+'%'}
 let abcSvgCount=0;
 function makePuzzleIllustration(word){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 180 130');svg.setAttribute('role','img');
  const config={
   BUKU:{label:'Ilustrasi buku',draw(g){shape(g,'rect',{x:35,y:25,width:52,height:78,rx:8,fill:'#ffca58',stroke:'#d99736','stroke-width':3});shape(g,'rect',{x:91,y:25,width:52,height:78,rx:8,fill:'#73c99a',stroke:'#42966a','stroke-width':3});shape(g,'path',{d:'M89 30 Q90 22 90 20 L90 106 Q90 98 89 98',stroke:'#fff', 'stroke-width':5,fill:'none'});[43,51,59].forEach(y=>shape(g,'path',{d:'M45 '+y+' H77',stroke:'#fff','stroke-width':3,'stroke-linecap':'round'}));[43,51,59].forEach(y=>shape(g,'path',{d:'M101 '+y+' H133',stroke:'#fff','stroke-width':3,'stroke-linecap':'round'}));}},
   BOLA:{label:'Ilustrasi bola',draw(g){shape(g,'circle',{cx:90,cy:65,r:48,fill:'#ff8a55',stroke:'#d95d43','stroke-width':4});shape(g,'path',{d:'M90 17 Q55 38 55 65 Q55 91 90 113 M90 17 Q125 38 125 65 Q125 91 90 113 M43 42 Q90 57 137 42 M43 88 Q90 73 137 88',fill:'none',stroke:'#fff','stroke-width':4,'stroke-linecap':'round'});}},
   SAPI:{label:'Ilustrasi sapi',draw(g){shape(g,'path',{d:'M48 42 Q35 23 24 34 L34 59 M132 42 Q145 23 156 34 L146 59',fill:'#f5d7b0',stroke:'#9b7654','stroke-width':4});shape(g,'rect',{x:40,y:39,width:100,height:64,rx:25,fill:'#fff',stroke:'#9b7654','stroke-width':4});shape(g,'path',{d:'M52 47 Q72 37 80 55 Q70 72 50 69 Z M105 77 Q126 62 135 80 Q126 96 108 94 Z',fill:'#444'});shape(g,'ellipse',{cx:90,cy:83,rx:28,ry:18,fill:'#f2a7a0'});shape(g,'circle',{cx:72,cy:65,r:4,fill:'#333'});shape(g,'circle',{cx:108,cy:65,r:4,fill:'#333'});shape(g,'path',{d:'M81 84 Q90 91 99 84',stroke:'#a65b60','stroke-width':3,fill:'none','stroke-linecap':'round'});}},
   IBU:{label:'Ilustrasi ibu dan anak',draw(g){shape(g,'circle',{cx:70,cy:38,r:20,fill:'#f0bd91'});shape(g,'path',{d:'M49 38 Q48 12 72 13 Q94 15 91 43 Q80 25 58 30 Z',fill:'#6a493d'});shape(g,'path',{d:'M40 112 Q39 63 70 62 Q101 63 101 112 Z',fill:'#67b98b'});shape(g,'circle',{cx:119,cy:62,r:15,fill:'#f2c49e'});shape(g,'path',{d:'M104 62 Q105 42 121 44 Q139 45 137 66 Q124 52 110 56 Z',fill:'#79523f'});shape(g,'path',{d:'M101 112 Q101 78 120 78 Q143 78 145 112 Z',fill:'#f2a65e'});shape(g,'path',{d:'M86 77 Q101 72 109 84',stroke:'#f0bd91','stroke-width':8,fill:'none','stroke-linecap':'round'});}}
  };
  function shape(parent,tag,attrs){const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));parent.append(el);return el}
  const bg=shape(svg,'circle',{cx:90,cy:65,r:59,fill:'#f1f8ed'});const art=shape(svg,'g',{});
  const item=config[word];if(item){svg.setAttribute('aria-label',item.label);item.draw(art)}else svg.setAttribute('aria-label','Ilustrasi '+word);
  return svg;
 }
 function makeTokenSvg(symbol){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('role','img');
  const labels={'⭐':'bintang','🏀':'bola basket','⚽':'bola','🌼':'bunga','🍎':'apel','🐱':'kucing','🐘':'gajah','🐓':'ayam','🐰':'kelinci','🐄':'sapi','🌿':'daun','🔺':'segitiga','🍌':'pisang','🛞':'roda','🌤️':'matahari berawan','👋':'melambaikan tangan','🤲':'tangan terbuka','🤝':'saling membantu','🧸':'boneka beruang','🙏':'tangan memohon','❤️':'hati','☀️':'matahari','🌙':'bulan'};
  svg.setAttribute('aria-label','Ilustrasi '+(labels[symbol]||'gambar'));svg.classList.add('visual-token-svg');
  const el=(tag,attrs)=>{const n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));svg.append(n);return n};
  const p=(d,fill,stroke='#765b43',w=3)=>el('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'});
  const c=(x,y,r,fill,stroke='#765b43',w=3)=>el('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':w});
  const e=(x,y,rx,ry,fill,stroke='#765b43',w=3)=>el('ellipse',{cx:x,cy:y,rx,ry,fill,stroke,'stroke-width':w});
  switch(symbol){
   case '⭐':p('M50 8 61 36 91 38 68 57 75 87 50 71 25 87 32 57 9 38 39 36Z','#ffd45e','#d99c36',4);break;
   case '🏀':c(50,50,38,'#f28a35','#a95122',4);p('M13 50H87 M50 12V88 M25 19Q50 50 25 81 M75 19Q50 50 75 81','none','#713e2c',3);break;
   case '⚽':c(50,50,38,'#fff','#64736a',3);p('M50 31 65 42 59 60 41 60 35 42Z','#34443e','#34443e',2);p('M50 31 50 13 M65 42 84 36 M59 60 70 80 M41 60 30 80 M35 42 16 36','none','#64736a',3);break;
   case '🌼':c(50,25,13,'#ffd85d','#e4ae3b',2);c(72,38,13,'#ffd85d','#e4ae3b',2);c(72,62,13,'#ffd85d','#e4ae3b',2);c(50,75,13,'#ffd85d','#e4ae3b',2);c(28,62,13,'#ffd85d','#e4ae3b',2);c(28,38,13,'#ffd85d','#e4ae3b',2);c(50,50,14,'#f39b45','#c8782e',2);break;
   case '🍎':p('M50 31Q25 12 18 42Q12 76 42 88Q50 92 58 88Q88 76 82 42Q75 12 50 31Z','#ed6460','#b84646',3);p('M50 31Q49 17 58 10','none','#765b43',5);p('M55 19Q72 5 79 19Q69 30 55 19Z','#65b878','#388858',2);break;
   case '🐱':p('M22 43 20 17 42 31Q50 27 58 31L80 17 78 43Q87 58 78 75Q65 91 50 88Q35 91 22 75Q13 58 22 43Z','#f4bd83','#a8784f',3);c(38,56,3,'#34443e','none',0);c(62,56,3,'#34443e','none',0);p('M45 67 50 72 55 67 M50 72Q44 82 39 77 M50 72Q56 82 61 77','none','#80564a',2);break;
   case '🐘':e(48,61,34,25,'#91b9d1','#527d99',3);c(54,39,26,'#a8c9dc','#527d99',3);e(26,42,17,22,'#78a9c5','#527d99',3);p('M69 48Q88 54 82 77Q78 91 66 83','none','#527d99',10);c(62,35,3,'#34443e','none',0);break;
   case '🐓':e(49,60,31,24,'#fff0d6','#b48b63',3);c(68,35,19,'#fff0d6','#b48b63',3);p('M57 18Q54 4 64 12Q70 0 76 13Q88 4 84 22Z','#e66b62','#b94a48',2);p('M85 34 99 40 85 46Z','#f2b84e','#b9822c',2);c(73,32,3,'#34443e','none',0);p('M42 81 39 94 M57 81 60 94','none','#b9822c',3);break;
   case '🐰':e(37,25,11,25,'#f4c9cf','#b77e88',3);e(63,25,11,25,'#f4c9cf','#b77e88',3);c(50,57,34,'#fff0e9','#bd9b91',3);c(39,54,3,'#34443e','none',0);c(61,54,3,'#34443e','none',0);c(50,65,4,'#e78d9c','none',0);p('M50 69Q43 78 38 72 M50 69Q57 78 62 72','none','#80564a',2);break;
   case '🐄':e(48,62,37,24,'#fff','#8b8b83',3);p('M23 49Q30 34 43 46Q39 60 23 60ZM59 65Q75 51 84 67Q76 82 61 80Z','#454d4b','#454d4b',1);c(72,35,23,'#fff','#8b8b83',3);p('M56 19 50 8 64 16 M83 18 91 7 89 24','none','#9c805f',4);e(72,46,15,10,'#f1a8a4','#c77b7a',2);c(66,33,2.5,'#34443e','none',0);c(79,33,2.5,'#34443e','none',0);break;
   case '🌿':p('M50 88Q46 51 51 15','none','#478b58',5);p('M49 66Q15 65 18 35Q45 32 49 66Z','#75c77d','#428c59',2);p('M51 48Q83 49 84 19Q57 17 51 48Z','#8bd28b','#428c59',2);break;
   case '🔺':p('M50 12 91 84H9Z','#f27b68','#c45d4e',4);break;
   case '🍌':p('M15 31Q43 82 84 28Q88 22 91 29Q81 78 41 86Q20 78 10 39Q8 30 15 31Z','#ffd34f','#d6a52e',4);break;
   case '🛞':c(50,50,39,'#414e4b','#26332f',4);c(50,50,23,'#d7e4dc','#657a6e',3);c(50,50,9,'#7c9586','#52675a',2);p('M50 11V27 M50 73V89 M11 50H27 M73 50H89 M23 23 35 35 M65 65 77 77 M77 23 65 35 M35 65 23 77','none','#687c70',3);break;
   case '🌤️':c(40,38,21,'#ffd45d','#e2a83c',3);e(57,66,29,17,'#fff','#c8d8d0',2);c(39,63,16,'#fff','#c8d8d0',2);break;
   case '👋':p('M34 91Q26 82 29 69L32 44Q33 36 39 39Q43 40 42 47L43 25Q44 17 50 19Q56 20 55 27L55 43 59 21Q61 14 67 17Q73 19 70 27L66 46 73 32Q77 26 82 31Q87 36 82 44L71 73Q65 91 50 94Z','#f1c49f','#b98565',3);break;
   case '🤲':p('M14 56Q24 47 35 58L48 68Q55 74 50 80Q45 85 38 80L20 69Q11 64 14 56ZM86 56Q76 47 65 58L52 68Q45 74 50 80Q55 85 62 80L80 69Q89 64 86 56Z','#f1c49f','#b98565',3);break;
   case '🤝':p('M7 39 26 25 45 42 34 57 20 50 7 61Z','#6daedb','#467da5',2);p('M93 39 74 25 55 42 66 57 80 50 93 61Z','#f1c49f','#b98565',2);p('M35 46 47 37 55 43 64 51 55 63 48 57 42 63 34 55Z','#eab98f','#b98565',2);break;
   case '🧸':e(50,64,28,29,'#c99160','#93633f',3);c(50,38,25,'#d8a675','#93633f',3);c(31,20,11,'#d8a675','#93633f',3);c(69,20,11,'#d8a675','#93633f',3);c(41,36,3,'#3f3934','none',0);c(59,36,3,'#3f3934','none',0);e(50,48,10,7,'#f3d9b7','#93633f',2);break;
   case '🙏':p('M23 81Q20 67 29 55L40 39Q45 33 50 39Q55 33 60 39L71 55Q80 67 77 81L64 88 50 70 36 88Z','#f1c49f','#b98565',3);p('M50 39 50 70 M38 52 50 64 62 52','none','#b98565',3);break;
   case '❤️':p('M50 85 15 52Q2 35 17 22Q33 9 50 29Q67 9 83 22Q98 35 85 52Z','#ef6c78','#c34d5d',3);break;
   case '☀️':c(50,50,25,'#ffd45d','#e2a83c',3);p('M50 7V18 M50 82V93 M7 50H18 M82 50H93 M20 20 28 28 M72 72 80 80 M80 20 72 28 M28 72 20 80','none','#e2a83c',4);break;
   case '🌙':p('M69 13Q36 23 37 52Q38 81 70 87Q42 99 22 75Q2 50 22 26Q42 5 69 13Z','#f5cb59','#d6a23c',3);break;
   default:c(50,50,34,'#8dc99a','#4e9364',3);p('M50 26 57 44 76 45 61 57 66 76 50 65 34 76 39 57 24 45 43 44Z','#fff','#fff',1);
  }
  return svg;
 }
 function makeABCLetterSvg(letter,small=false){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  const id='abc-letter-gradient-'+(++abcSvgCount);
  svg.setAttribute('viewBox','0 0 180 160');svg.setAttribute('role','img');svg.setAttribute('aria-label','Huruf '+letter);
  svg.classList.add('abc-letter-art');if(small)svg.classList.add('abc-letter-art-small');
  const defs=document.createElementNS(ns,'defs'),grad=document.createElementNS(ns,'linearGradient');
  grad.setAttribute('id',id);grad.setAttribute('x1','0');grad.setAttribute('y1','0');grad.setAttribute('x2','1');grad.setAttribute('y2','1');
  [['0%','#ffcf58'],['52%','#ff8b69'],['100%','#ee6694']].forEach(([offset,color])=>{const stop=document.createElementNS(ns,'stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color',color);grad.append(stop)});
  defs.append(grad);svg.append(defs);
  const shadow=document.createElementNS(ns,'rect');shadow.setAttribute('x','25');shadow.setAttribute('y','22');shadow.setAttribute('width','130');shadow.setAttribute('height','118');shadow.setAttribute('rx','27');shadow.setAttribute('fill','#174d38');shadow.setAttribute('opacity','.12');shadow.setAttribute('transform','translate(0 5)');svg.append(shadow);
  const tile=document.createElementNS(ns,'rect');tile.setAttribute('x','23');tile.setAttribute('y','17');tile.setAttribute('width','130');tile.setAttribute('height','118');tile.setAttribute('rx','27');tile.setAttribute('fill','url(#'+id+')');svg.append(tile);
  const shine=document.createElementNS(ns,'path');shine.setAttribute('d','M43 31 Q55 20 76 28');shine.setAttribute('fill','none');shine.setAttribute('stroke','#fff');shine.setAttribute('stroke-width','7');shine.setAttribute('stroke-linecap','round');shine.setAttribute('opacity','.55');svg.append(shine);
  const letterNode=document.createElementNS(ns,'text');letterNode.setAttribute('x','88');letterNode.setAttribute('y','108');letterNode.setAttribute('text-anchor','middle');letterNode.setAttribute('font-family','Baloo 2, Nunito, sans-serif');letterNode.setAttribute('font-size','91');letterNode.setAttribute('font-weight','900');letterNode.setAttribute('fill','#fff');letterNode.setAttribute('stroke','#d95d6e');letterNode.setAttribute('stroke-width','2');letterNode.setAttribute('paint-order','stroke');letterNode.textContent=letter;svg.append(letterNode);
  [['★','151','24','#f5c84d','17'],['●','17','125','#65c9a1','12'],['✦','151','132','#7bb8ed','16']].forEach(([shape,x,y,color,size])=>{const deco=document.createElementNS(ns,'text');deco.setAttribute('x',x);deco.setAttribute('y',y);deco.setAttribute('fill',color);deco.setAttribute('font-size',size);deco.setAttribute('font-weight','900');deco.textContent=shape;svg.append(deco)});
  return svg;
 }
 function renderABC(){
  const target=active.items[index];
  playTone('prompt');
  stopTeacherSegment();
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const distractors=shuffle(letters.filter(letter=>letter!==target)).slice(0,3);
  const choices=node('div','answer-grid abc-answer-grid');
  baseStage('HURUF '+(index+1)+' DARI 26','Perhatikan huruf berikut, lalu pilih huruf yang sama!');
  stage.setAttribute('aria-label','Huruf yang harus dicocokkan: '+target);
  const visual=node('div','question-visual abc-question-visual');
  visual.append(makeABCLetterSvg(target));
  stage.append(visual);
  setCoach('Ayo, perhatikan huruf besar ini. Pilih huruf yang sama di bawah, ya!');
  shuffle([target,...distractors]).forEach(choice=>{
   const btn=node('button','answer-choice abc-answer-choice','');
   btn.type='button';
   btn.setAttribute('aria-label','Pilih huruf '+choice);
   btn.append(makeABCLetterSvg(choice,true));
   btn.addEventListener('click',()=>chooseQuiz(btn,choice,target,choices));
   choices.append(btn);
  });
  stage.append(choices);
  const feedback=node('p','feedback','');
  feedback.id='gameFeedback';
  feedback.setAttribute('aria-live','polite');
  stage.append(feedback);
  updateProgress(index,active.items.length);
  next.hidden=true;
  next.disabled=true;
 }
 function makeHijaiyahLetterSvg(letter){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  const id='hijaiyah-letter-gradient-'+(++abcSvgCount);
  svg.setAttribute('viewBox','0 0 180 160');svg.setAttribute('role','img');svg.setAttribute('aria-label','Huruf hijaiyah '+letter);
  svg.classList.add('abc-letter-art','abc-letter-art-small');
  const defs=document.createElementNS(ns,'defs'),grad=document.createElementNS(ns,'linearGradient');
  grad.setAttribute('id',id);grad.setAttribute('x1','0');grad.setAttribute('y1','0');grad.setAttribute('x2','1');grad.setAttribute('y2','1');
  [['0%','#72cfa2'],['52%','#56b9c8'],['100%','#638de0']].forEach(([offset,color])=>{const stop=document.createElementNS(ns,'stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color',color);grad.append(stop)});
  defs.append(grad);svg.append(defs);
  const shadow=document.createElementNS(ns,'rect');shadow.setAttribute('x','25');shadow.setAttribute('y','22');shadow.setAttribute('width','130');shadow.setAttribute('height','118');shadow.setAttribute('rx','27');shadow.setAttribute('fill','#174d38');shadow.setAttribute('opacity','.12');shadow.setAttribute('transform','translate(0 5)');svg.append(shadow);
  const tile=document.createElementNS(ns,'rect');tile.setAttribute('x','23');tile.setAttribute('y','17');tile.setAttribute('width','130');tile.setAttribute('height','118');tile.setAttribute('rx','27');tile.setAttribute('fill','url(#'+id+')');svg.append(tile);
  const shine=document.createElementNS(ns,'path');shine.setAttribute('d','M43 31 Q55 20 76 28');shine.setAttribute('fill','none');shine.setAttribute('stroke','#fff');shine.setAttribute('stroke-width','7');shine.setAttribute('stroke-linecap','round');shine.setAttribute('opacity','.55');svg.append(shine);
  const glyph=document.createElementNS(ns,'text');glyph.setAttribute('x','88');glyph.setAttribute('y','108');glyph.setAttribute('text-anchor','middle');glyph.setAttribute('font-family','Amiri, Noto Naskh Arabic, serif');glyph.setAttribute('font-size','91');glyph.setAttribute('font-weight','700');glyph.setAttribute('fill','#fff');glyph.setAttribute('stroke','#397c91');glyph.setAttribute('stroke-width','1.5');glyph.setAttribute('paint-order','stroke');glyph.setAttribute('direction','rtl');glyph.textContent=letter;svg.append(glyph);
  [['★','151','24','#f5c84d','17'],['●','17','125','#65c9a1','12'],['✦','151','132','#f6d16c','16']].forEach(([shape,x,y,color,size])=>{const deco=document.createElementNS(ns,'text');deco.setAttribute('x',x);deco.setAttribute('y',y);deco.setAttribute('fill',color);deco.setAttribute('font-size',size);deco.setAttribute('font-weight','900');deco.textContent=shape;svg.append(deco)});
  return svg;
 }
 function renderHijaiyah(){
  const target=active.items[index];
  playTone('prompt');
  playTeacherSegment('hijaiyah',index);
  const letters=['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','و','ه','ء','ي'];
  const distractors=shuffle(letters.filter(letter=>letter!==target)).slice(0,3);
  const choices=node('div','answer-grid abc-answer-grid hijaiyah-answer-grid');
  stage.replaceChildren();
  stage.setAttribute('aria-label','Pilihan huruf hijaiyah');
  setCoach('Dengarkan Bu Guru, lalu pilih huruf hijaiyah yang disebutkan.');
  shuffle([target,...distractors]).forEach(choice=>{
   const btn=node('button','answer-choice abc-answer-choice hijaiyah-answer-choice','');
   btn.type='button';btn.setAttribute('aria-label','Pilih huruf '+choice);
   btn.append(makeHijaiyahLetterSvg(choice));
   btn.addEventListener('click',()=>chooseQuiz(btn,choice,target,choices));
   choices.append(btn);
  });
  stage.append(choices);
  const feedback=node('p','feedback','');feedback.id='gameFeedback';feedback.setAttribute('aria-live','polite');stage.append(feedback);
  updateProgress(index,active.items.length);next.hidden=true;next.disabled=true;
 }
 function renderQuiz(){
  const item=active.items[index];playTone('prompt');playTeacherSegment(activeKey,index);
  baseStage('PERTANYAAN '+(index+1)+' DARI '+active.items.length,item[0]);
  if(item[3]){
   const visual=node('div','question-visual visual-'+activeKey);
   if(activeKey==='abc'){visual.classList.add('abc-question-visual');visual.append(makeABCLetterSvg(item[3]));}
   else{
    const tokens=activeKey==='count'?item[3].trim().split(/\s+/u):[item[3]];
    tokens.forEach(value=>visual.append(makeTokenSvg(value)));
    visual.setAttribute('aria-label',activeKey==='count'?'Gambar untuk dihitung: '+tokens.length+' benda':'Ilustrasi soal');
   }
   stage.append(visual);
  }
  const choices=node('div','answer-grid');
  if(activeKey==='abc')choices.classList.add('abc-answer-grid');
  shuffle(item[2]).forEach(choice=>{
   const btn=node('button',activeKey==='abc'?'answer-choice abc-answer-choice':'answer-choice',activeKey==='abc'?'':choice);
   btn.type='button';
   if(activeKey==='abc')btn.append(makeABCLetterSvg(choice,true));
   btn.addEventListener('click',()=>chooseQuiz(btn,choice,item[1],choices));choices.append(btn)
  });
  stage.append(choices);
  const feedback=node('p','feedback','');feedback.id='gameFeedback';feedback.setAttribute('aria-live','polite');stage.append(feedback);
  updateProgress(index,active.items.length);next.hidden=true;next.disabled=true;
 }
 function chooseQuiz(button,choice,correct,container){
  if(answered||button.disabled)return;
  stopTeacherSegment();
  const feedback=$('gameFeedback');
  if(choice!==correct){
   button.disabled=true;button.classList.add('wrong');playTone('wrong');
   playTeacherFeedback('wrong');
   feedback.textContent='Belum tepat. Coba pilihan yang lain, ya!';
   setCoach('Tidak apa-apa. Cari jawaban yang benar. Bu Guru yakin kamu bisa!');
   return;
  }
  answered=true;score++;playTone('correct');const finalQuestion=index===active.items.length-1;if(!finalQuestion)playTeacherFeedback('correct');else setCoach('Selamat! Kamu menjawab semua soal dengan benar. Ayo pilih game lainnya!');
  container.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b===button)b.classList.add('correct')});
  feedback.textContent=randomPraise();
  if(!finalQuestion)setCoach(randomPraise()+' Dengarkan Bu Guru, ya!');
  scoreText.textContent='Bintang: '+score+' ★';updateProgress(index+1,active.items.length);
  next.hidden=true;next.disabled=true;
  const advance=()=>{if(!active||!answered)return;if(index<active.items.length-1){index++;render()}else showResults()};
  if(finalQuestion){scheduleGame(()=>{if(answered&&active)showResults()},650)}else{
   teacherFeedbackAudio.onended=advance;
   scheduleGame(()=>{if(answered&&active)advance()},8000);
  }
 }
 function renderPuzzle(){const item=active.items[index];puzzleResetTimer=null;playTone('prompt');playTeacherSegment(activeKey,index);selected=[];baseStage('SUSUN HURUF '+(index+1)+' DARI '+active.items.length,'Susun huruf menjadi sebuah kata!');if(item.visual){const visual=node('div','question-visual visual-puzzle');visual.classList.add('puzzle-illustration');visual.append(makePuzzleIllustration(item.word));stage.append(visual)}const hint=node('p','puzzle-hint','Petunjuk: '+item.hint);stage.append(hint);const slots=node('div','puzzle-slots');slots.id='puzzleSlots';for(let i=0;i<item.word.length;i++){const slot=node('div','puzzle-slot','?');slot.dataset.slot=String(i);slots.append(slot)}stage.append(slots);const bank=node('div','puzzle-bank');shuffle(item.scramble).forEach((letter,i)=>{const btn=node('button','puzzle-letter',letter);btn.type='button';btn.dataset.index=String(i);btn.addEventListener('click',()=>{if(btn.disabled||selected.length>=item.word.length)return;selected.push({letter,button:btn});btn.disabled=true;slots.children[selected.length-1].textContent=letter;slots.children[selected.length-1].classList.add('filled');if(selected.length===item.word.length)checkPuzzle(item,slots,bank)});bank.append(btn)});stage.append(bank);const reset=node('button','puzzle-reset','Ulangi susunan');reset.type='button';reset.addEventListener('click',()=>{if(slots.classList.contains('solved'))return;if(puzzleResetTimer){window.clearTimeout(puzzleResetTimer);gameTimers.delete(puzzleResetTimer);puzzleResetTimer=null;}selected=[];[...slots.children].forEach(s=>{s.textContent='?';s.classList.remove('filled')});bank.querySelectorAll('button').forEach(b=>b.disabled=false);$('puzzleFeedback').textContent='Susun lagi, ya!';});stage.append(reset);const feedback=node('p','feedback','');feedback.id='puzzleFeedback';stage.append(feedback);updateProgress(index,active.items.length);next.hidden=true;setCoach('Pilih huruf satu per satu untuk menyusun kata.');}
 function checkPuzzle(item,slots,bank){
  if(!active||active.kind!=='puzzle'||slots.classList.contains('solved'))return;
  const answer=selected.map(x=>x.letter).join('');const feedback=$('puzzleFeedback');
  if(answer===item.word){
   if(slots.classList.contains('solved'))return;
   stopTeacherSegment();score++;playTone('correct');const finalPuzzle=index===active.items.length-1;if(!finalPuzzle)playTeacherFeedback('correct');else setCoach('Selamat! Semua susunan kata berhasil kamu selesaikan. Ayo pilih game lainnya!');
   feedback.textContent=randomPraise()+' Kata '+item.word+' benar!';
   if(!finalPuzzle)setCoach(randomPraise()+' Kata berhasil disusun!');
   slots.classList.add('solved');bank.querySelectorAll('button').forEach(b=>b.disabled=true);const resetButton=stage.querySelector('.puzzle-reset');if(resetButton)resetButton.disabled=true;
   scoreText.textContent='Bintang: '+score+' ★';
   if(finalPuzzle)scheduleGame(()=>{if(active&&active.kind==='puzzle'&&slots.classList.contains('solved'))showResults()},650);
   else{teacherFeedbackAudio.onended=()=>advanceSpecial();scheduleGame(()=>{if(active&&active.kind==='puzzle'&&slots.classList.contains('solved'))advanceSpecial()},8000);}
  }else{
   playTone('wrong');playTeacherFeedback('wrong');
   feedback.textContent='Belum tepat. Hurufnya belum sesuai. Coba susun kembali, ya.';
   setCoach('Tidak apa-apa. Susun lagi sampai menjadi kata yang benar.');
   bank.querySelectorAll('button').forEach(b=>b.disabled=true);
   puzzleResetTimer=scheduleGame(()=>{if(!active||active.kind!=='puzzle'||slots.classList.contains('solved'))return;selected=[];[...slots.children].forEach(slot=>{slot.textContent='?';slot.classList.remove('filled')});bank.querySelectorAll('button').forEach(b=>b.disabled=false);puzzleResetTimer=null;},900);
  }
 }
 function renderMemory(){playTone('prompt');setCoach('Ingat gambar yang kamu lihat, lalu cari pasangannya!');baseStage('LATIHAN INGATAN','Temukan semua pasangan kartu yang sama!');const tip=node('p','puzzle-hint','Ketuk dua kartu untuk membukanya.');stage.append(tip);const deck=shuffle(active.items.flatMap((item,i)=>[{symbol:item[0],name:item[1],pair:i},{symbol:item[0],name:item[1],pair:i}]));const grid=node('div','memory-grid');grid.id='memoryGrid';deck.forEach((card,i)=>{const btn=node('button','memory-card','?');btn.type='button';btn.dataset.pair=String(card.pair);btn.dataset.symbol=card.symbol;btn.dataset.name=card.name;btn.setAttribute('aria-label','Kartu tertutup '+(i+1));btn.addEventListener('click',()=>flipMemory(btn));grid.append(btn)});stage.append(grid);const feedback=node('p','feedback','');feedback.id='memoryFeedback';stage.append(feedback);next.hidden=true;updateProgress(0,active.items.length);setCoach('Ingat gambar yang kamu lihat, lalu cari pasangannya!');}
 function flipMemory(btn){
  if(memoryLock||btn.disabled||btn.classList.contains('revealed'))return;
  btn.classList.add('revealed');btn.replaceChildren(makeTokenSvg(btn.dataset.symbol));btn.setAttribute('aria-label',btn.dataset.name);
  if(!memoryFirst){memoryFirst=btn;playTeacherSegment('memory',Number(btn.dataset.pair));return}
  rounds++;
  if(memoryFirst.dataset.pair===btn.dataset.pair){
   stopTeacherSegment();playTone('match');memoryFirst.disabled=true;btn.disabled=true;memoryFirst.classList.add('matched');btn.classList.add('matched');
   matches++;score++;scoreText.textContent='Pasangan: '+matches+' / '+active.items.length+' • ★ '+score;
   const feedback=$('memoryFeedback');feedback.textContent=randomPraise()+' Pasangan '+btn.dataset.name+' cocok!';
   setCoach(randomPraise()+' Terus cari pasangan berikutnya!');
   memoryFirst=null;updateProgress(matches,active.items.length);
   if(matches===active.items.length){feedback.textContent='Selamat! Semua pasangan berhasil kamu temukan. Ayo pilih game lainnya!';const other=node('button','puzzle-next','Pilih game lainnya');other.type='button';other.addEventListener('click',()=>{close();const list=document.querySelector('.game-section');if(list)list.scrollIntoView({behavior:'smooth',block:'start'})});const again=node('button','puzzle-reset','Main lagi');again.type='button';again.addEventListener('click',()=>start('memory'));stage.append(other,again);setCoach('Selamat! Semua kartu cocok. Ayo pilih permainan lainnya!')}
   return;
  }
  playTone('wrong');memoryLock=true;const first=memoryFirst;memoryFirst=null;
  setCoach('Belum cocok. Ingat letak gambar dan coba lagi, ya.');
  scheduleGame(()=>{[first,btn].forEach(card=>{card.classList.remove('revealed');card.textContent='?';card.setAttribute('aria-label','Kartu tertutup')});memoryLock=false;},1100);
 }
 function render(){answered=false;if(active.kind==='abc')renderABC();else if(active.kind==='hijaiyah')renderHijaiyah();else if(active.kind==='quiz')renderQuiz();else if(active.kind==='puzzle')renderPuzzle();else renderMemory();scoreText.textContent=active.kind==='memory'?'Pasangan: '+matches+' / '+active.items.length+' • ★ '+score:'Bintang: '+score+' ★';}
 function advanceSpecial(){if(index<active.items.length-1){index++;render()}else showResults()}
 function showResults(){
  clearGameTimers();stopTeacherSegment();teacherFeedbackAudio.pause();teacherFeedbackAudio.onended=null;
  updateProgress(1,1);stage.replaceChildren();
  const perfect=score===active.items.length;
  const label=node('div','question-label','PERMAINAN SELESAI');
  const prompt=node('h3','question-prompt',perfect?'Selamat! Kamu berhasil menjawab semua soal dengan benar!':'Selamat! Kamu sudah menyelesaikan permainan!');
  const stars=node('div','result-stars',score+' ★');
  const detail=node('p','feedback','Kamu mendapat '+score+' dari '+active.items.length+' bintang. '+(perfect?'Masya Allah, hebat sekali! Ayo pilih game lainnya!':'Terus berlatih, ya. Ayo coba game lainnya!'));
  const other=node('button','puzzle-next','Pilih game lainnya');
  other.type='button';other.addEventListener('click',()=>{close();const list=document.querySelector('.game-section');if(list)list.scrollIntoView({behavior:'smooth',block:'start'})});
  const replay=node('button','puzzle-reset','Main lagi');replay.type='button';replay.addEventListener('click',()=>start(activeKey));
  stage.append(label,prompt,stars,detail,other,replay);next.hidden=true;next.disabled=true;
  setCoach(perfect?'Selamat, kamu berhasil menjawab semuanya! Ayo pilih permainan lainnya bersama Bu Guru!':'Permainan selesai! Terima kasih sudah berusaha. Ayo pilih permainan lainnya!');
 }
 function close(){clearGameTimers();activeRun++;stopMusic();stopTeacherSegment();teacherFeedbackAudio.pause();teacherFeedbackAudio.onended=null;if(audioContext&&audioContext.state==='running')audioContext.suspend();modal.hidden=true;document.body.style.overflow='';active=null;activeKey=null;memoryLock=false}
 document.querySelectorAll('.card-art img,.hero-art img,.teacher-note img,.game-coach img').forEach(img=>img.addEventListener('error',()=>img.remove(),{once:true}));
 document.querySelectorAll('[data-game]').forEach(card=>card.addEventListener('click',()=>start(card.dataset.game)));
 document.querySelectorAll('[data-close-game]').forEach(el=>el.addEventListener('click',close));
 next.addEventListener('click',()=>{if(!active||active.kind!=='quiz'||!answered)return;if(index<active.items.length-1){index++;render()}else showResults()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
 const dialog=$('gameDialog');if(dialog){dialog.addEventListener('click',e=>e.stopPropagation())}
})();