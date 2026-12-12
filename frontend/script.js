// ================= PART 1 - CORE + VOICE + CAMERA =================
let API_KEY = localStorage.getItem('jarvis_key');
if(!API_KEY){ API_KEY = prompt('Enter Gemini API Key:'); if(API_KEY) localStorage.setItem('jarvis_key', API_KEY); }
const MODELS = ["gemini-3.5-flash-lite","gemini-3.5-flash"];
const chat = document.getElementById('chat');
const input = document.getElementById('msg');

function add(t){ var d=document.createElement('div'); d.className='msg'; d.innerText=t; chat.appendChild(d); chat.scrollTop=chat.scrollHeight; }
function speak(t){ var u=new SpeechSynthesisUtterance(t); u.lang='en-IN'; speechSynthesis.speak(u); }
function clearChat(){ chat.innerHTML=''; add('JARVIS: Chat cleared Boss!'); }
function openCam(){ document.getElementById('camInput').click(); }
function photoTaken(el){ if(el.files.length>0){ add('JARVIS CAMERA: Photo vachindhi Boss!'); speak('Photo received Boss'); } }
function startMic(){
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!Rec){ alert('Mic Chrome lo matrame'); return; }
  var rec = new Rec(); rec.lang='en-IN';
  rec.onresult=function(e){ input.value=e.results[0][0].transcript; sendMsg(); };
  rec.start(); add('JARVIS: Listening...');
}
async function callGemini(p){
  var contents=[{role:'user',parts:[{text:p}]}];
  for(var i=0;i<MODELS.length;i++){
    try{
      var res=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+MODELS[i]+":generateContent?key="+API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:contents})});
      var data=await res.json();
      if(data.error) continue;
      return data.candidates[0].content.parts[0].text;
    }catch(e){}
  }
  return 'Error';
}

// ================= PART 2 - 15 TOOLS =================
async function handleTools(text){
  var t=text.toLowerCase();
  if(t.indexOf('date')>-1 || t.indexOf('today')>-1) return 'Today date is '+new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',year:'numeric',month:'long',day:'numeric'})+', Boss.';
  if(t.indexOf('time')>-1) return 'Time is '+new Date().toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})+', Boss.';
  if(t.indexOf('weather')>-1){
    try{
      var r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=17.385&longitude=78.4867&current=temperature_2m,relative_humidity_2m,wind_speed_10m');
      var j=await r.json(); return 'Hyderabad lo ippudu '+j.current.temperature_2m+'C, Humidity '+j.current.relative_humidity_2m+'%, Wind '+j.current.wind_speed_10m+' km/h, Boss.';
    }catch(e){ return 'Weather error, Boss.'; }
  }
  if(t.indexOf('bitcoin')>-1 || t.indexOf('crypto')>-1){
    try{ var r2=await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,inr'); var j2=await r2.json(); return 'Bitcoin price: $'+j2.bitcoin.usd+' / Rs.'+j2.bitcoin.inr+', Boss.'; }catch(e){ return 'Crypto error, Boss.'; }
  }
  if(t.indexOf('coin')>-1 || t.indexOf('toss')>-1) return 'Coin: '+(Math.random()<0.5?'Heads':'Tails')+', Boss!';
  if(t.indexOf('dice')>-1) return 'Dice rolled: '+(Math.floor(Math.random()*6)+1)+', Boss!';
  if(t.indexOf('joke')>-1){ try{ var r3=await fetch('https://official-joke-api.appspot.com/random_joke'); var j3=await r3.json(); return j3.setup+' - '+j3.punchline; }catch(e){ return 'Why did developer go broke? Because he used up all his cache!'; } }
  if(t.indexOf('quote')>-1){ var q=['We dont watch future. We build it.','Dream big, build bigger.','Discipline beats motivation.']; return 'Quote: '+q[Math.floor(Math.random()*q.length)]; }
  if(t.indexOf('news')>-1){ try{ var r4=await fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=3'); var j4=await r4.json(); return 'Top News: 1) '+j4.hits[0].title+' 2) '+j4.hits[1].title+' 3) '+j4.hits[2].title; }catch(e){ return 'News error, Boss.'; } }
  if(t.indexOf('dollar')>-1 || t.indexOf('currency')>-1 || t.indexOf('usd to inr')>-1){ try{ var r5=await fetch('https://open.er-api.com/v6/latest/USD'); var j5=await r5.json(); return '1 USD = '+j5.rates.INR+' INR, Boss.'; }catch(e){ return 'Currency error, Boss.'; } }
  if(t.indexOf('password')>-1){ var chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%'; var p=''; for(var k=0;k<12;k++) p+=chars[Math.floor(Math.random()*chars.length)]; return 'Your password: '+p; }
  if(t.indexOf('translate')>-1){ var q2=text.replace(/translate/i,'').trim()||'hello'; try{ var r6=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(q2)+'&langpair=en|te'); var d6=await r6.json(); return 'In Telugu: '+d6.responseData.translatedText; }catch(e){ return 'Translate error, Boss.'; } }
  if(t.indexOf('meaning')>-1){ var w=text.split(' ').pop()||'hello'; try{ var r7=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+w); var j7=await r7.json(); return w+' meaning: '+j7[0].meanings[0].definitions[0].definition; }catch(e){ return 'Meaning not found, Boss.'; } }
  if(t.indexOf('open youtube')>-1){ window.open('https://www.youtube.com'); return 'Opening YouTube, Boss.'; }
  if(t.indexOf('open google')>-1){ window.open('https://www.google.com'); return 'Opening Google, Boss.'; }
  if(t.indexOf('play ')===0){ var q3=text.replace(/play /i,'').trim(); if(q3){ window.open('https://www.youtube.com/results?search_query='+encodeURIComponent(q3)); return 'Searching YouTube for '+q3+', Boss.'; } }
  return null;
}

// ================= PART 3 - AGENT MODE + SEND =================
function isAgentMode(text){
  var t=text.toLowerCase();
  return t.indexOf('briefing')>-1 || t.indexOf('plan')>-1 || t.indexOf('research')>-1 || t.indexOf('analyze')>-1 || t.indexOf('brief')>-1;
}
async function runAgent(goal){
  add('JARVIS AGENT: Agent Mode ACTIVATED!');
  add('JARVIS: Fetching Date and Time...');
  var dateRes = await handleTools('what is date');
  var timeRes = await handleTools('what is time');
  add('JARVIS: Fetching Weather...');
  var weatherRes = await handleTools('what is weather');
  add('JARVIS: Fetching News...');
  var newsRes = await handleTools('news');
  add('JARVIS: Fetching Crypto...');
  var cryptoRes = await handleTools('bitcoin price');
  var summary = 'Morning Briefing Boss! ' + dateRes + ' ' + timeRes + ' ' + weatherRes + ' ' + newsRes + ' ' + cryptoRes;
  add('JARVIS AGENT: ' + summary);
  speak(summary);
}
async function sendMsg(){
  var t=input.value.trim(); if(!t) return;
  add('YOU: '+t); input.value='';
  if(isAgentMode(t)){ await runAgent(t); return; }
  var toolAns=await handleTools(t);
  if(toolAns){ add('JARVIS TOOL: '+toolAns); speak(toolAns); return; }
  add('JARVIS: Thinking...');
  var reply=await callGemini(t);
  chat.lastChild.innerText='JARVIS: '+reply; speak(reply);
}
add('JARVIS: Hello Boss! Episode 7 Ready! 15 Tools + Agent Mode ready! Try - give me my morning briefing');
