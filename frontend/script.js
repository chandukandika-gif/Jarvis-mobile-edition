const chat = document.getElementById('chat');
const input = document.getElementById('msg');
const micBtn = document.getElementById('mic-btn');

// STEP 2 - API KEY SAFE METHOD
let API_KEY = localStorage.getItem('jarvis_api_key');
if(!API_KEY){
  API_KEY = prompt("Enter your Gemini API Key:");
  if(API_KEY) localStorage.setItem('jarvis_api_key', API_KEY);
}

function add(text, who){
  const d = document.createElement('div');
  d.className = 'msg ' + who;
  d.innerText = text;
  chat.appendChild(d);
  chat.scrollTop = chat.scrollHeight;
  return d;
}

// VOICE - MATLADINCHADAM
function speak(text){
  const clean = text.replace(/[*#_]/g, '');
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'en-IN';
  u.rate = 1;
  window.speechSynthesis.speak(u);
}

// BRAIN - GEMINI 3.5
async function askJarvis(question){
  const thinking = add('J.A.R.V.I.S: Thinking...', 'ai');
  try{
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + API_KEY,
      {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
          contents: [{ parts: [{ text: "You are J.A.R.V.I.S, a helpful AI assistant. Reply in short Telugu + English mix. Question: " + question }] }]
        })
      }
    );
    const data = await res.json();
    const reply = data.candidates[0].content.parts[0].text;
    thinking.innerText = 'J.A.R.V.I.S: ' + reply;
    speak(reply);
  }catch(e){
    thinking.innerText = 'J.A.R.V.I.S: Error - ' + e.message;
  }
}

// SEND BUTTON
document.getElementById('send').onclick = () => {
  const t = input.value.trim();
  if(!t) return;
  add('YOU: ' + t, 'user');
  input.value = '';
  askJarvis(t);
};

// MIC BUTTON - VINADAM
micBtn.onclick = () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SpeechRecognition){
    alert("Mic not supported in this browser. Use Chrome.");
    return;
  }
  const rec = new SpeechRecognition();
  rec.lang = 'en-IN';
  rec.onresult = (e) => {
    const text = e.results[0][0].transcript;
    add('YOU (Voice): ' + text, 'user');
    askJarvis(text);
  };
  rec.onerror = () => { alert("Mic error. Please allow mic permission."); };
  rec.start();
  add('J.A.R.V.I.S: Listening... 🎙', 'ai');
};
