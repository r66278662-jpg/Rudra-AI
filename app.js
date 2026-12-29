const $ = id => document.getElementById(id);
let cameraStream = null;
let model = null;
let lastAnswer = "Hello. I am Rudra. What would you like to do?";

function reply(text) {
  lastAnswer = text;
  $("answer").textContent = text;
}
function speak(text) {
  if (!("speechSynthesis" in window)) { reply(text + "\n\nSpeech output is not supported in this browser."); return; }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.96;
  utterance.lang = "en-IN";
  window.speechSynthesis.speak(utterance);
}
function handleQuestion(raw) {
  const q = raw.trim();
  if (!q) return reply("Please type or speak a question first.");
  const s = q.toLowerCase();
  if (s.includes("search") || s.includes("google") || s.includes("find on internet")) {
    const term = q.replace(/^(rudra[, ]*)?(please )?(search|google|find on internet)( for)?/i,"").trim() || "Class 8 NCERT";
    window.open("https://www.google.com/search?q=" + encodeURIComponent(term), "_blank", "noopener");
    return reply("I opened a Google search for: " + term);
  }
  if (s.includes("who are you") || s.includes("your name")) return reply("I am Rudra, a professional personal-assistant prototype. I can scan objects, open Google searches and respond to basic built-in questions.");
  if (s.includes("resistor")) return reply("A resistor is an electronic component that opposes the flow of electric current. Its resistance is measured in ohms (Ω). The colour bands can indicate its resistance value.");
  if (s.includes("capacitor")) return reply("A capacitor is an electronic component that stores electrical energy in an electric field and releases it when needed. Its capacitance is measured in farads (F).");
  if (s.includes("arduino")) return reply("Arduino is an open-source electronics platform. Its board can read sensors and control outputs such as LEDs and motors through a program.");
  if (s.includes("class 8") || s.includes("class eighth") || s.includes("homework")) {
    window.open("https://www.google.com/search?q="+encodeURIComponent(q+" NCERT Class 8"),"_blank","noopener");
    return reply("I opened Google with your question and added NCERT Class 8 to the search.");
  }
  if (s.includes("time") || s.includes("date")) return reply("Your device shows the current date and time as " + new Date().toLocaleString("en-IN") + ".");
  return reply("I can handle basic built-in topics in this first version. For a wider answer, tap Google Search and look up: " + q + "\n\nA connected conversational AI brain is planned for a later version.");
}
$("askBtn").addEventListener("click", () => handleQuestion($("question").value));
$("question").addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") handleQuestion($("question").value); });
$("speakBtn").addEventListener("click", () => speak(lastAnswer));
$("searchBtn").addEventListener("click", () => {
  const q = $("searchText").value.trim();
  if (!q) return;
  window.open("https://www.google.com/search?q="+encodeURIComponent(q),"_blank","noopener");
});
$("searchText").addEventListener("keydown", e => { if(e.key==="Enter") $("searchBtn").click(); });

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN"; recognition.interimResults = false; recognition.maxAlternatives = 1;
  $("micBtn").addEventListener("click", () => {
    try { recognition.start(); $("micBtn").textContent = "🎙 Listening…"; } catch (_) {}
  });
  recognition.onresult = e => {
    const transcript = e.results[0][0].transcript;
    $("question").value = transcript;
    handleQuestion(transcript);
  };
  recognition.onend = () => $("micBtn").textContent = "🎙 Speak";
  recognition.onerror = () => { $("micBtn").textContent = "🎙 Speak"; reply("Voice recognition could not start. Check microphone permission and internet, or type your question."); };
} else {
  $("micBtn").disabled = true;
  $("micBtn").textContent = "Voice unavailable";
}

$("startCamera").addEventListener("click", async () => {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});
    $("camera").srcObject = cameraStream;
    $("captureBtn").disabled = false;
    $("visionResult").textContent = "Camera ready. Place one item in good light, then capture it.";
  } catch (err) {
    $("visionResult").textContent = "Camera access failed. Open this app over HTTPS and allow camera permission. Details: " + err.message;
  }
});
$("captureBtn").addEventListener("click", async () => {
  const video = $("camera");
  if (!video.videoWidth) return $("visionResult").textContent = "Wait for the camera preview, then try again.";
  const canvas = $("canvas");
  canvas.width = video.videoWidth; canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video,0,0);
  $("snapshot").src = canvas.toDataURL("image/jpeg",0.86);
  $("snapshot").hidden = false;
  $("visionResult").textContent = "Loading image-recognition model… The first download may take a little time.";
  try {
    if (!model) model = await mobilenet.load({version:2,alpha:0.5});
    const predictions = await model.classify(canvas,5);
    const lines = predictions.map((p,i)=>`${i+1}. ${p.className} (${(p.probability*100).toFixed(1)}%)`);
    $("visionResult").textContent = "Possible matches (not guaranteed identification):\n" + lines.join("\n") +
      "\n\nNote: general image models may not recognize exact electronic component values or model numbers.";
  } catch (err) {
    $("visionResult").textContent = "Recognition did not work. Check your internet connection and try again. " + err.message;
  }
});
window.addEventListener("beforeunload", () => { if(cameraStream) cameraStream.getTracks().forEach(t=>t.stop()); });
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
$("status").textContent = navigator.onLine ? "Ready" : "Offline";
window.addEventListener("online",()=> $("status").textContent="Online");
window.addEventListener("offline",()=> $("status").textContent="Offline");
