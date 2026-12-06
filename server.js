
const express = require("express");
const app = express();

app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;
const FAL_KEY = process.env.FAL_KEY;
const jobs = new Map();

const html = String.raw`<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#09090f">
<title>AI Song Studio</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#09090f;color:#fff;font:16px Arial,sans-serif}
main{max-width:760px;margin:auto;padding:22px 15px 50px}
header{text-align:center;padding:20px 0}
.logo{font-size:48px;color:#a78bfa}
h1{font-size:29px;margin:8px}
header p,.hint{color:#999}
.card{background:#171724;border:1px solid #343047;border-radius:18px;padding:19px;margin:15px 0}
h2{font-size:19px;margin:0 0 15px}
label{display:block;color:#c9c4dc;font-size:14px;margin:13px 0 7px}
input,textarea,select{width:100%;padding:13px;border:1px solid #39344e;border-radius:11px;background:#0e0e18;color:white;font:inherit}
textarea{min-height:130px;resize:vertical}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
button{border:0;border-radius:12px;padding:14px;background:linear-gradient(110deg,#713bea,#a855f7);color:white;font-weight:bold;font-size:15px;cursor:pointer;width:100%;margin-top:13px}
button:disabled{opacity:.5}
.secondary{background:#343047}
.option{display:inline-block;width:auto;padding:10px 13px;margin:4px;background:#10101a;border:1px solid #39344e;font-size:13px}
.option.active{background:#482b70;border-color:#b28aff}
.check{display:flex;align-items:center;gap:10px}
.check input{width:auto}
audio{width:100%;margin-top:15px}
#status{white-space:pre-wrap;color:#c4a8ff;margin-top:14px;font-size:14px}
.song{padding:13px 0;border-bottom:1px solid #39344e;overflow-wrap:anywhere}
a{color:#c4a8ff}
.hint{font-size:12px}
footer{text-align:center;color:#777;font-size:12px;padding:20px}
@media(max-width:500px){.grid{grid-template-columns:1fr}h1{font-size:25px}}
</style>
</head>
<body>
<main>
<header>
<div class="logo">♫</div>
<h1>AI SONG STUDIO</h1>
<p>Створи власну пісню за допомогою штучного інтелекту</p>
</header>

<section class="card">
<h2>01 · Ідея пісні</h2>
<label>Опиши свою ідею</label>
<textarea id="idea" placeholder="Наприклад: ніжна пісня про осінь, кохання, жіночий голос, піаніно..."></textarea>
<label>Хто напише текст?</label>
<select id="writer">
<option value="manual">Я напишу сам</option>
<option value="openai">OpenAI</option>
<option value="gemini">Gemini</option>
</select>
<div id="aiKeys" hidden>
<label>API-ключ OpenAI або Gemini</label>
<input id="writerKey" type="password" autocomplete="off" placeholder="Введи ключ">
</div>
<button id="writeBtn" onclick="writeLyrics()">✨ Скласти текст та налаштувати музику</button>
</section>

<section class="card">
<h2>02 · Налаштування музики</h2>
<label>Голос</label>
<div id="voices">
<button class="option active" data-value="Жіночий">Жіночий</button>
<button class="option" data-value="Чоловічий">Чоловічий</button>
<button class="option" data-value="Дитячий">Дитячий</button>
<button class="option" data-value="Дует">Дует</button>
<button class="option" data-value="Хор">Хор</button>
<button class="option" data-value="Інструментал">Інструментал</button>
</div>

<label>Темп</label>
<div id="tempos">
<button class="option" data-value="70">Повільний · 70 BPM</button>
<button class="option active" data-value="110">Середній · 110 BPM</button>
<button class="option" data-value="130">Швидкий · 130 BPM</button>
<button class="option" data-value="150">Дуже швидкий · 150 BPM</button>
</div>

<label>Жанр</label>
<select id="genre">
<option>Поп</option>
<option>Рок</option>
<option>Хіп-хоп</option>
<option>Лірика</option>
<option>Танцювальна</option>
<option>Фолк</option>
</select>

<label>Настрій</label>
<input id="mood" value="Емоційний" placeholder="Радісний, сумний, романтичний">

<label>Інструменти (можна кілька)</label>
<div id="instruments">
<button class="option active" data-value="Акустична гітара">Акустична гітара</button>
<button class="option" data-value="Електрогітара">Електрогітара</button>
<button class="option active" data-value="Фортепіано">Фортепіано</button>
<button class="option" data-value="Синтезатор">Синтезатор</button>
<button class="option" data-value="Барабани та бас">Барабани та бас</button>
<button class="option" data-value="Скрипка">Скрипка</button>
<button class="option" data-value="Саксофон">Саксофон</button>
</div>

<label>Модель генерації</label>
<select id="model">
<option value="fal-ai/minimax-music/v2.6">MiniMax Music 2.6</option>
<option value="fal-ai/ace-step">ACE-Step</option>
</select>

<label>Текст пісні</label>
<textarea id="lyrics" style="min-height:230px" placeholder="[Verse 1]

Тут перший куплет...

[Chorus]

Тут приспів..."></textarea>

<button id="generateBtn" onclick="generateMusic()">🎵 Згенерувати пісню</button>
<div id="status" role="status" aria-live="polite"></div>
</section>

<section class="card">
<h2>03 · Аудіоплеєр</h2>
<div id="player">Тут з'явиться твоя пісня.</div>
</section>

<section class="card">
<h2>04 · Історія пісень</h2>
<div id="history">Поки що пісень немає.</div>
<button class="secondary" onclick="clearHistory()">Очистити історію</button>
</section>

<footer>AI Song Studio · Створюй власну музику</footer>
</main>

<script>
const $ = id => document.getElementById(id);

function status(t){$("status").textContent=t}

function selected(id){
return Array.from($(id).querySelectorAll(".option.active"))
.map(x=>x.dataset.value);
}

function chooseSingle(id){
$(id).querySelectorAll(".option").forEach(b=>{
b.onclick=()=>{
$(id).querySelectorAll(".option").forEach(x=>x.classList.remove("active"));
b.classList.add("active");
};
});
}

function chooseMultiple(id){
$(id).querySelectorAll(".option").forEach(b=>{
b.onclick=()=>b.classList.toggle("active");
});
}

chooseSingle("voices");
chooseSingle("tempos");
chooseMultiple("instruments");

$("writer").onchange=()=>{
$("aiKeys").hidden=$("writer").value==="manual";
};

async function writeLyrics(){
const idea=$("idea").value.trim();
const provider=$("writer").value;

if(!idea)return alert("Спочатку опиши ідею пісні.");

if(provider==="manual"){
$("lyrics").focus();
return alert("Напиши текст пісні в полі нижче.");
}

const key=$("writerKey").value.trim();
if(!key)return alert("Введи API-ключ.");

$("writeBtn").disabled=true;
status("ШІ пише текст пісні...");

try{
const r=await fetch("/api/lyrics",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({idea,provider,key})
});

const d=await r.json();
if(!r.ok)throw Error(d.error||"Помилка написання тексту");

$("lyrics").value=d.lyrics||"";
$("mood").value=d.mood||"Емоційний";
$("genre").value=d.genre||"Поп";

const voiceMap={
Male:"Чоловічий",
Female:"Жіночий",
Instrumental:"Інструментал"
};

const voice=voiceMap[d.voice]||d.voice;
const voiceButton=Array.from($("voices").querySelectorAll("button"))
.find(b=>b.dataset.value===voice);

if(voiceButton){
$("voices").querySelectorAll("button").forEach(b=>b.classList.remove("active"));
voiceButton.classList.add("active");
}

const tempoButton=Array.from($("tempos").querySelectorAll("button"))
.find(b=>Number(b.dataset.value)===Number(d.bpm));

if(tempoButton){
$("tempos").querySelectorAll("button").forEach(b=>b.classList.remove("active"));
tempoButton.classList.add("active");
}

if(d.instruments){
$("instruments").querySelectorAll("button").forEach(b=>{
b.classList.toggle("active",d.instruments.includes(b.dataset.value));
});
}

status("Текст готовий! Можеш редагувати його.");
}catch(e){
status("Помилка: "+e.message);
}finally{
$("writeBtn").disabled=false;
}
}

async function generateMusic(){
const falKey="SERVER_ONLY";
const lyrics=$("lyrics").value.trim();
const voice=selected("voices")[0];
const instrumental=voice==="Інструментал";

if(!instrumental&&!lyrics){
return alert("Спочатку додай текст пісні.");
}

const style=[
$("genre").value,
$("mood").value,
selected("tempos")[0]+" BPM",
voice,
selected("instruments").join(", ")
].join(", ");

$("generateBtn").disabled=true;
$("player").textContent="Створюється музика...";
status("Надсилаю запит до Fal.ai...");

try{
const r=await fetch("/api/generate",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
model:$("model").value,
style,
lyrics,
instrumental
})
});

const d=await r.json();
if(!r.ok)throw Error(d.error||"Помилка генерації");

status("Запит прийнято. Створюю музику...");

for(let i=0;i<180;i++){
await new Promise(resolve=>setTimeout(resolve,5000));

const sr=await fetch("/api/status/"+encodeURIComponent(d.requestId));
const sd=await sr.json();

if(!sr.ok)throw Error(sd.error||"Помилка перевірки статусу");

if(sd.status==="COMPLETED"){
if(!sd.audioUrl)throw Error("Аудіо не знайдено");

const audio=document.createElement("audio");
audio.controls=true;
audio.src=sd.audioUrl;

const link=document.createElement("a");
link.href=sd.audioUrl;
link.target="_blank";
link.rel="noopener";
link.download="my-song.mp3";
link.textContent="Завантажити аудіо";

$("player").replaceChildren(audio,document.createElement("br"),link);

saveSong(sd.audioUrl);
status("Готово! Твоя пісня створена.");
return;
}

if(sd.status==="FAILED")throw Error(sd.error||"Генерація не вдалася");

status("Музика створюється... "+sd.status);
}

throw Error("Очікування перевищило час. Перевір завдання пізніше.");

}catch(e){
$("player").textContent="Поки немає готового аудіо.";
status("Помилка: "+e.message);
}finally{
$("generateBtn").disabled=false;
}
}

function saveSong(url){
const songs=JSON.parse(localStorage.getItem("musicHistory")||"[]");
songs.unshift({
url:url,
idea:$("idea").value.trim()||"Нова пісня",
date:new Date().toLocaleString("uk-UA")
});
localStorage.setItem("musicHistory",JSON.stringify(songs.slice(0,20)));
showHistory();
}

function showHistory(){
const songs=JSON.parse(localStorage.getItem("musicHistory")||"[]");
const root=$("history");
root.replaceChildren();

if(!songs.length){
root.textContent="Поки що пісень немає.";
return;
}

songs.forEach(song=>{
const div=document.createElement("div");
div.className="song";

const title=document.createElement("p");
title.textContent=song.idea;

const date=document.createElement("small");
date.textContent=song.date;

const link=document.createElement("a");
link.href=song.url;
link.target="_blank";
link.rel="noopener";
link.textContent="Відкрити аудіо";

div.append(title,date,document.createElement("br"),link);
root.append(div);
});
}

function clearHistory(){
if(confirm("Очистити історію?")){
localStorage.removeItem("musicHistory");
showHistory();
}
}

showHistory();
</script>
</body>
</html>`;

app.get("/", (req, res) => {
  res.type("html").send(html);
});

app.post("/api/lyrics", async (req, res) => {
  try {
    const { provider, key, idea } = req.body || {};

    if (!idea || typeof idea !== "string" || idea.length > 2500) {
      return res.status(400).json({ error: "Опиши ідею (до 2500 символів)." });
    }

    if (!key || typeof key !== "string") {
      return res.status(400).json({ error: "Не вказано API-ключ." });
    }

    const prompt = `Створи оригінальну українську пісню за описом: ${idea}.

Поверни тільки JSON без Markdown:
{
"lyrics":"[Verse 1]\\nКуплет...\\n[Chorus]\\nПриспів...",
"genre":"Поп",
"mood":"Емоційний",
"bpm":110,
"voice":"Female",
"instruments":["Фортепіано","Акустична гітара"]
}

Використовуй рими, природну українську мову та структуру куплетів і приспіву.
Не копіюй існуючі пісні.
voice: Male, Female або Instrumental.
bpm: 70, 110, 130 або 150.
genre: Поп, Рок, Хіп-хоп, Лірика, Танцювальна або Фолк.
instruments: тільки Акустична гітара, Електрогітара, Фортепіано, Синтезатор, Барабани та бас, Скрипка, Саксофон.`;

    let raw = "";

    if (provider === "openai") {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" }
        })
      });

      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || "Помилка OpenAI.");
      raw = d.choices?.[0]?.message?.content || "";

    } else if (provider === "gemini") {
      const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(key);

      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || "Помилка Gemini.");
      raw = d.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "";

    } else {
      return res.status(400).json({ error: "Невідомий сервіс." });
    }

    const clean = raw.replace(/^```json\s*/i, "").replace(/\s*```$/, "").trim();
    const result = JSON.parse(clean);

    if (!result.lyrics) throw new Error("Текст не отримано.");

    res.json(result);

  } catch (e) {
    res.status(500).json({ error: e.message || "Помилка написання тексту." });
  }
});

app.post("/api/generate", async (req, res) => {
  try {
    if (!FAL_KEY) {
      return res.status(503).json({
        error: "На сервері не налаштовано FAL_KEY."
      });
    }

    const { model, style, lyrics, instrumental } = req.body || {};

    const allowed = [
      "fal-ai/minimax-music/v2.6",
      "fal-ai/ace-step"
    ];

    if (!allowed.includes(model)) {
      return res.status(400).json({ error: "Невідома модель." });
    }

    if (!instrumental && (!lyrics || typeof lyrics !== "string" || lyrics.length > 3500)) {
      return res.status(400).json({ error: "Текст має бути до 3500 символів." });
    }

    let input;

    if (model === "fal-ai/minimax-music/v2.6") {
      const prompt = String(style || "Original pop music").slice(0, 2000);

      if (prompt.length < 10) {
        return res.status(400).json({ error: "Опис музики занадто короткий." });
      }

      input = {
        prompt,
        lyrics: instrumental ? "" : lyrics,
        is_instrumental: Boolean(instrumental),
        audio_setting: {
          format: "mp3",
          sample_rate: 44100,
          bitrate: 256000
        }
      };

    } else {
      input = {
        tags: String(style || "pop").slice(0, 1000),
        lyrics: instrumental ? "[inst]" : lyrics,
        duration: 60,
        enable_safety_checker: true,
        number_of_steps: 27
      };
    }

    const response = await fetch("https://queue.fal.run/" + model, {
      method: "POST",
      headers: {
        Authorization: "Key " + FAL_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(input)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail?.[0]?.msg || data.detail || data.message || "Fal.ai не прийняв запит.");
    }

    if (!data.request_id || !data.status_url || !data.response_url) {
      throw new Error("Fal.ai не повернув дані черги.");
    }

    jobs.set(data.request_id, {
      statusUrl: data.status_url,
      responseUrl: data.response_url,
      created: Date.now()
    });

    res.json({ requestId: data.request_id });

  } catch (e) {
    res.status(500).json({ error: e.message || "Помилка генерації." });
  }
});

app.get("/api/status/:id", async (req, res) => {
  try {
    const job = jobs.get(req.params.id);

    if (!job) {
      return res.status(404).json({
        error: "Завдання не знайдено. Можливо, сервер перезапустився."
      });
    }

    if (Date.now() - job.created > 1800000) {
      jobs.delete(req.params.id);
      return res.status(410).json({ error: "Час очікування минув." });
    }

    const statusResponse = await fetch(job.statusUrl, {
      headers: { Authorization: "Key " + FAL_KEY }
    });

    const statusData = await statusResponse.json();

    if (!statusResponse.ok) {
      throw new Error(statusData.detail || "Помилка статусу.");
    }

    if (statusData.status !== "COMPLETED") {
      return res.json({ status: statusData.status || "IN_PROGRESS" });
    }

    const resultResponse = await fetch(job.responseUrl, {
      headers: { Authorization: "Key " + FAL_KEY }
    });

    const result = await resultResponse.json();

    if (!resultResponse.ok) {
      jobs.delete(req.params.id);
      return res.json({
        status: "FAILED",
        error: result.detail || "Генерація не вдалася."
      });
    }

    const audioUrl =
      result.audio?.url ||
      result.audio_url ||
      result.output?.audio?.url;

    jobs.delete(req.params.id);

    if (!audioUrl) {
      return res.json({
        status: "FAILED",
        error: "Модель не повернула посилання на аудіо."
      });
    }

    res.json({
      status: "COMPLETED",
      audioUrl
    });

  } catch (e) {
    res.status(500).json({ error: e.message || "Помилка отримання результату." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("AI Song Studio працює на порту " + PORT);
});
