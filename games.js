(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const modal=$('gameModal'),stage=$('gameStage'),title=$('gameTitle'),progress=$('gameProgress'),scoreText=$('gameScore'),next=$('nextQuestion');
 if(!modal||!stage||!next)return;
 const praise=['Hebat sekali! Bu Guru bangga padamu!','Masya Allah, jawabanmu benar!','Wah, luar biasa! Terus semangat, ya!','Pintar sekali! Kamu hebat!','Alhamdulillah, tepat sekali!','Yeay! Jawabanmu benar!','Cerdas! Terus bersinar, ya!','Bagus sekali! Beri dirimu tepuk tangan!'];
 let lastPraiseIndex=-1;
 function randomPraise(){let n=Math.floor(Math.random()*praise.length);if(praise.length>1&&n===lastPraiseIndex)n=(n+1+Math.floor(Math.random()*(praise.length-1)))%praise.length;lastPraiseIndex=n;return praise[n];}
 let soundEnabled=true,audioContext=null,musicTimer=null,musicStep=0;
 // Suara Bu Guru digital: ringan, jelas, dan sedikit sintetis.
 // Memakai suara Bahasa Indonesia yang tersedia di perangkat, tanpa rekaman MP3 lama.
 let voiceRequestId=0;
 let selectedIndonesianVoice=null;
 const teacherSpeech=window.speechSynthesis||null;
 function chooseTeacherVoice(){
  if(!teacherSpeech)return;
  const voices=teacherSpeech.getVoices?teacherSpeech.getVoices():[];
  const indonesian=voices.filter(voice=>/^id(-|_)/i.test(voice.lang||''));
  selectedIndonesianVoice=
   indonesian.find(voice=>/female|wanita|perempuan|google bahasa indonesia/i.test(voice.name||''))||
   indonesian.find(voice=>/google/i.test(voice.name||''))||
   indonesian[0]||null;
 }
 if(teacherSpeech){chooseTeacherVoice();teacherSpeech.onvoiceschanged=chooseTeacherVoice;}
 function stopTeacherSegment(){
  voiceRequestId++;
  if(teacherSpeech)teacherSpeech.cancel();
 }
 function speakTeacher(message){
  if(!soundEnabled||!teacherSpeech||!message)return;
  const text=String(message).replace(/[★⭐✦→]/g,' ').replace(/\\s+/g,' ').trim();
  if(!text)return;
  stopTeacherSegment();
  const requestId=voiceRequestId;
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang=selectedIndonesianVoice?.lang||'id-ID';
  if(selectedIndonesianVoice)utterance.voice=selectedIndonesianVoice;
  utterance.rate=.94;
  utterance.pitch=1.08;
  utterance.volume=.92;
  utterance.onend=()=>{if(requestId===voiceRequestId){}};
  teacherSpeech.speak(utterance);
 }
 function playTeacherFeedback(kind,message){
  if(!soundEnabled)return;
  speakTeacher(message||(kind==='correct'?'Hebat sekali! Jawabanmu benar.':'Belum tepat. Tidak apa-apa, coba lagi, ya!'));
 }
 function playTeacherSegment(key,segmentIndex){
  // Pertanyaan dibacakan langsung dari teks setiap permainan.
  if(!soundEnabled)return;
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
  toggle.onclick=()=>{soundEnabled=!soundEnabled;bindSoundToggle();if(soundEnabled){playTone('start');startMusic()}else{stopMusic();stopTeacherSegment();if(audioContext&&audioContext.state==='running')audioContext.suspend();}};
 }
 const games={
  abc:{title:'Tebak Huruf ABC',kind:'abc',items:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')},
  count:{title:'Berhitung Ceria',kind:'quiz',items:[
   ['Ayo hitung bintang satu per satu. Ada berapa?','3',['2','3','4','5'],'⭐　⭐　⭐'],['Perhatikan gambar bola basket. Ada berapa bola basket?','4',['3','4','5','6'],'🏀　🏀　🏀　🏀'],['Ada dua bola. Angka berapakah yang menunjukkan jumlahnya?','2',['1','2','3','4'],'⚽　⚽'],['Hitung bunga dari kiri ke kanan. Ada berapa bunga?','5',['4','5','6','7'],'🌼　🌼　🌼　🌼　🌼'],['Di keranjang ada tiga apel. Berapa jumlah apel semuanya?','3',['2','3','4','5'],'🍎　🍎　🍎']]
  },
  animals:{title:'Tebak Hewan',kind:'quiz',items:[
   ['Kucing mengeong “meong”. Hewan manakah yang mengeong?','Kucing',['Kucing','Ayam','Sapi','Bebek'],'🐱'],['Hewan besar dengan belalai panjang adalah…','Gajah',['Kelinci','Gajah','Kuda','Kambing'],'🐘'],['Saat pagi terdengar “kukuruyuk”. Itu suara…','Ayam',['Bebek','Sapi','Ayam','Kucing'],'🐓'],['Hewan bertelinga panjang yang suka makan wortel adalah…','Kelinci',['Kelinci','Harimau','Ikan','Burung'],'🐰'],['Susu yang kita minum dapat berasal dari…','Sapi',['Kuda','Sapi','Ayam','Kucing'],'🐄']]
  },
  hijaiyah:{title:'Huruf Hijaiyah',kind:'hijaiyah',items:['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','و','ه','ء','ي']},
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
 let gameOpener=null,previousBodyOverflow='',inertPageElements=[];

 function lockGamePage(){
  if(!modal.hidden)return;
  gameOpener=document.activeElement;
  previousBodyOverflow=document.body.style.overflow;
  inertPageElements=[...document.querySelectorAll('body > header, body > main, body > footer')].map(element=>({element,wasInert:element.inert}));
  inertPageElements.forEach(item=>{item.element.inert=true;});
  document.body.style.overflow='hidden';
 }
 function unlockGamePage(){
  inertPageElements.forEach(item=>{item.element.inert=item.wasInert;});
  inertPageElements=[];
  document.body.style.overflow=previousBodyOverflow;
  if(gameOpener&&typeof gameOpener.focus==='function')gameOpener.focus();
  gameOpener=null;
 }
 function scheduleGame(fn,delay){const run=activeRun;const timer=window.setTimeout(()=>{gameTimers.delete(timer);if(run!==activeRun||!active)return;fn()},delay);gameTimers.add(timer);return timer;}
 function clearGameTimers(){gameTimers.forEach(timer=>window.clearTimeout(timer));gameTimers.clear();puzzleResetTimer=null;}
 function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el}
 function setCoach(message){let coach=$('gameCoach');if(coach)coach.textContent=message}
 function start(key){const game=games[key];if(!game)return;lockGamePage();clearGameTimers();activeRun++;activeKey=key;active=game;index=0;score=0;rounds=0;matches=0;selected=[];memoryFirst=null;memoryLock=false;answered=false;title.textContent=active.title;scoreText.textContent='Bintang: 0 ★';next.hidden=true;next.disabled=true;next.textContent='Berikutnya →';render();modal.hidden=false;modal.setAttribute('aria-hidden','false');bindSoundToggle();playTone('start');startMusic();const closeButton=$('gameClose');if(closeButton)closeButton.focus()}
 function baseStage(labelText,promptText){stage.replaceChildren();const label=node('div','question-label',labelText);const prompt=node('h3','question-prompt',promptText);stage.append(label,prompt);speakTeacher(promptText)}
 function updateProgress(done,total){progress.style.width=Math.round(done/total*100)+'%'}
 let abcSvgCount=0;
 function makePuzzleIllustration(word){
  const symbols={BUKU:'📚',BOLA:'⚽',SAPI:'🐄',IBU:'👩‍👧‍👦'};
  const visual=node('span','visual-token-emoji puzzle-token-emoji',symbols[word]||'⭐');
  visual.setAttribute('role','img');
  visual.setAttribute('aria-label','Ilustrasi '+word);
  return visual;
 }
 function makeTokenSvg(symbol){
  const visual=node('span','visual-token-emoji',symbol||'⭐');
  visual.setAttribute('role','img');
  visual.setAttribute('aria-label','Ilustrasi '+(symbol||'bintang'));
  return visual;
 }
 function makeABCLetterSvg(letter,small=false){
  const tile=node('span',small?'letter-tile letter-tile-small':'letter-tile',letter);
  tile.setAttribute('role','img');
  tile.setAttribute('aria-label','Huruf '+letter);
  return tile;
 }
 function renderABC(){
  const target=active.items[index];
  playTone('prompt');
  playTeacherSegment('abc',index);
  const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  const distractors=shuffle(letters.filter(letter=>letter!==target)).slice(0,3);
  const choices=node('div','answer-grid abc-answer-grid');
  baseStage('HURUF '+(index+1)+' DARI 26','Perhatikan huruf '+target+', lalu pilih huruf yang sama!');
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
  const tile=node('span','letter-tile letter-tile-small hijaiyah-letter-tile',letter);
  tile.setAttribute('role','img');
  tile.setAttribute('aria-label','Huruf hijaiyah '+letter);
  return tile;
 }
 const hijaiyahNames=['Alif','Ba','Ta','Tsa','Jim','Ha','Kha','Dal','Dzal','Ra','Zai','Sin','Syin','Shad','Dhad','Tha','Zha','Ain','Ghain','Fa','Qaf','Kaf','Lam','Mim','Nun','Wau','Ha','Hamzah','Ya'];
 function renderHijaiyah(){
  const target=active.items[index];
  const name=hijaiyahNames[index]||'huruf hijaiyah';
  playTone('prompt');
  // Audio rekaman yang tersedia hanya mencakup enam huruf pertama.
  if(index<6)playTeacherSegment('hijaiyah',index);
  const letters=active.items;
  const distractors=shuffle(letters.filter(letter=>letter!==target)).slice(0,3);
  const choices=node('div','answer-grid abc-answer-grid hijaiyah-answer-grid');
  baseStage('HURUF '+(index+1)+' DARI '+active.items.length,'Ini huruf '+name+'. Pilih huruf yang sama!');
  const visual=node('div','question-visual hijaiyah-question-visual');
  visual.append(makeHijaiyahLetterSvg(target));
  stage.append(visual);
  stage.setAttribute('aria-label','Huruf '+name+' yang harus dicocokkan: '+target);
  setCoach('Perhatikan, ini huruf '+name+'. Yuk, cari bentuk huruf yang sama!');
  shuffle([target,...distractors]).forEach(choice=>{
   const btn=node('button','answer-choice abc-answer-choice hijaiyah-answer-choice','');
   btn.type='button';
   const choiceName=hijaiyahNames[letters.indexOf(choice)]||'huruf hijaiyah';
   btn.setAttribute('aria-label','Pilih huruf '+choiceName);
   btn.append(makeHijaiyahLetterSvg(choice));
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
  answered=true;score++;playTone('correct');const finalQuestion=index===active.items.length-1;if(finalQuestion)setCoach('Selamat! Kamu menjawab semua soal dengan benar. Ayo pilih game lainnya!');
  container.querySelectorAll('button').forEach(b=>{b.disabled=true;if(b===button)b.classList.add('correct')});
  feedback.textContent=randomPraise();
  if(!finalQuestion)setCoach(randomPraise()+' Dengarkan Bu Guru, ya!');
  scoreText.textContent='Bintang: '+score+' ★';updateProgress(index+1,active.items.length);
  next.hidden=true;next.disabled=true;
  const advance=()=>{if(!active||!answered)return;if(index<active.items.length-1){index++;render()}else showResults()};
  if(finalQuestion){scheduleGame(()=>{if(answered&&active)showResults()},650)}else{
   // Lanjut otomatis setelah suara digital selesai dibacakan.
   scheduleGame(()=>{if(answered&&active)advance()},4200);
  }
 }
 function renderPuzzle(){const item=active.items[index];puzzleResetTimer=null;playTone('prompt');playTeacherSegment(activeKey,index);selected=[];baseStage('SUSUN HURUF '+(index+1)+' DARI '+active.items.length,'Susun huruf menjadi sebuah kata!');speakTeacher('Petunjuk: '+item.hint);if(item.visual){const visual=node('div','question-visual visual-puzzle');visual.classList.add('puzzle-illustration');visual.append(makePuzzleIllustration(item.word));stage.append(visual)}const hint=node('p','puzzle-hint','Petunjuk: '+item.hint);stage.append(hint);const slots=node('div','puzzle-slots');slots.id='puzzleSlots';for(let i=0;i<item.word.length;i++){const slot=node('div','puzzle-slot','?');slot.dataset.slot=String(i);slots.append(slot)}stage.append(slots);const bank=node('div','puzzle-bank');shuffle(item.scramble).forEach((letter,i)=>{const btn=node('button','puzzle-letter',letter);btn.type='button';btn.dataset.index=String(i);btn.addEventListener('click',()=>{if(btn.disabled||selected.length>=item.word.length)return;selected.push({letter,button:btn});btn.disabled=true;slots.children[selected.length-1].textContent=letter;slots.children[selected.length-1].classList.add('filled');if(selected.length===item.word.length)checkPuzzle(item,slots,bank)});bank.append(btn)});stage.append(bank);const reset=node('button','puzzle-reset','Ulangi susunan');reset.type='button';reset.addEventListener('click',()=>{if(slots.classList.contains('solved'))return;if(puzzleResetTimer){window.clearTimeout(puzzleResetTimer);gameTimers.delete(puzzleResetTimer);puzzleResetTimer=null;}selected=[];[...slots.children].forEach(s=>{s.textContent='?';s.classList.remove('filled')});bank.querySelectorAll('button').forEach(b=>b.disabled=false);$('puzzleFeedback').textContent='Susun lagi, ya!';});stage.append(reset);const feedback=node('p','feedback','');feedback.id='puzzleFeedback';stage.append(feedback);updateProgress(index,active.items.length);next.hidden=true;setCoach('Pilih huruf satu per satu untuk menyusun kata.');}
 function checkPuzzle(item,slots,bank){
  if(!active||active.kind!=='puzzle'||slots.classList.contains('solved'))return;
  const answer=selected.map(x=>x.letter).join('');const feedback=$('puzzleFeedback');
  if(answer===item.word){
   if(slots.classList.contains('solved'))return;
   stopTeacherSegment();score++;playTone('correct');const finalPuzzle=index===active.items.length-1;if(finalPuzzle)setCoach('Selamat! Semua susunan kata berhasil kamu selesaikan. Ayo pilih game lainnya!');
   feedback.textContent=randomPraise()+' Kata '+item.word+' benar!';playTeacherFeedback('correct',feedback.textContent);
   if(!finalPuzzle)setCoach(randomPraise()+' Kata berhasil disusun!');
   slots.classList.add('solved');bank.querySelectorAll('button').forEach(b=>b.disabled=true);const resetButton=stage.querySelector('.puzzle-reset');if(resetButton)resetButton.disabled=true;
   scoreText.textContent='Bintang: '+score+' ★';
   if(finalPuzzle)scheduleGame(()=>{if(active&&active.kind==='puzzle'&&slots.classList.contains('solved'))showResults()},650);
   else{scheduleGame(()=>{if(active&&active.kind==='puzzle'&&slots.classList.contains('solved'))advanceSpecial()},4200);}
  }else{
   playTone('wrong');playTeacherFeedback('wrong');
   feedback.textContent='Belum tepat. Hurufnya belum sesuai. Coba susun kembali, ya.';
   setCoach('Tidak apa-apa. Susun lagi sampai menjadi kata yang benar.');
   bank.querySelectorAll('button').forEach(b=>b.disabled=true);
   puzzleResetTimer=scheduleGame(()=>{if(!active||active.kind!=='puzzle'||slots.classList.contains('solved'))return;selected=[];[...slots.children].forEach(slot=>{slot.textContent='?';slot.classList.remove('filled')});bank.querySelectorAll('button').forEach(b=>b.disabled=false);puzzleResetTimer=null;},900);
  }
 }
 function renderMemory(){playTone('prompt');baseStage('LATIHAN INGATAN','Temukan semua pasangan kartu yang sama!');const tip=node('p','puzzle-hint','Ketuk dua kartu untuk membukanya.');stage.append(tip);const deck=shuffle(active.items.flatMap((item,i)=>[{symbol:item[0],name:item[1],pair:i},{symbol:item[0],name:item[1],pair:i}]));const grid=node('div','memory-grid');grid.id='memoryGrid';deck.forEach((card,i)=>{const btn=node('button','memory-card','?');btn.type='button';btn.dataset.pair=String(card.pair);btn.dataset.symbol=card.symbol;btn.dataset.name=card.name;btn.setAttribute('aria-label','Kartu tertutup '+(i+1));btn.addEventListener('click',()=>flipMemory(btn));grid.append(btn)});stage.append(grid);const feedback=node('p','feedback','');feedback.id='memoryFeedback';stage.append(feedback);next.hidden=true;updateProgress(0,active.items.length);setCoach('Ingat gambar yang kamu lihat, lalu cari pasangannya!');}
 function flipMemory(btn){
  if(memoryLock||btn.disabled||btn.classList.contains('revealed'))return;
  btn.classList.add('revealed');btn.replaceChildren(makeTokenSvg(btn.dataset.symbol));btn.setAttribute('aria-label',btn.dataset.name);
  if(!memoryFirst){memoryFirst=btn;playTeacherSegment('memory',Number(btn.dataset.pair));return}
  rounds++;
  if(memoryFirst.dataset.pair===btn.dataset.pair){
   stopTeacherSegment();playTone('match');memoryFirst.disabled=true;btn.disabled=true;memoryFirst.classList.add('matched');btn.classList.add('matched');
   matches++;score++;scoreText.textContent='Pasangan: '+matches+' / '+active.items.length+' • ★ '+score;
   const feedback=$('memoryFeedback');feedback.textContent=randomPraise()+' Pasangan '+btn.dataset.name+' cocok!';playTeacherFeedback('correct',feedback.textContent);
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
  clearGameTimers();stopTeacherSegment();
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
 function close(){clearGameTimers();activeRun++;stopMusic();stopTeacherSegment();if(audioContext&&audioContext.state==='running')audioContext.suspend();modal.hidden=true;modal.setAttribute('aria-hidden','true');active=null;activeKey=null;memoryLock=false;unlockGamePage()}
 document.querySelectorAll('.card-art img,.hero-art img,.teacher-note img,.game-coach img').forEach(img=>img.addEventListener('error',()=>img.remove(),{once:true}));
 document.querySelectorAll('[data-game]').forEach(card=>card.addEventListener('click',()=>start(card.dataset.game)));
  $('teacherWelcomeSpeak')?.addEventListener('click',()=>speakTeacher('Assalamu’alaikum, teman-teman! Selamat datang di ruang bermain dan belajar TK Islam Bina Taqwa. Yuk, kita belajar sambil bermain bersama Bu Guru!'));
 document.querySelectorAll('[data-close-game]').forEach(el=>el.addEventListener('click',close));
 next.addEventListener('click',()=>{if(!active||active.kind!=='quiz'||!answered)return;if(index<active.items.length-1){index++;render()}else showResults()});
 const dialog=$('gameDialog');
 if(dialog){
  dialog.addEventListener('click',e=>e.stopPropagation());
  dialog.addEventListener('keydown',event=>{
   if(event.key==='Escape'){event.preventDefault();close();return;}
   if(event.key!=='Tab')return;
   const focusable=[...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element=>!element.hidden&&element.getAttribute('aria-hidden')!=='true');
   if(!focusable.length)return;
   const first=focusable[0],last=focusable[focusable.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
 }
})();