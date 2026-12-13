import { createScene3D } from "./scene3d.js?v=6";

const canvas = document.querySelector("#scene");
const titleScreen = document.querySelector("#title-screen");
const introScreen = document.querySelector("#intro-screen");
const endingScreen = document.querySelector("#ending-screen");
const hud = document.querySelector("#hud");
const objectiveText = document.querySelector("#objective-text");
const hint = document.querySelector("#interaction-hint");
const subtitle = document.querySelector("#subtitle");
const signalValue = document.querySelector("#signal-value");

const state = {
  active: false, fuse: false, power: false, radio: false, frequency: 0,
  finished: false, yaw: 0, pitch: 0, dragging: false, lastX: 0, lastY: 0,
  lookingAt: "", subtitleTimer: 0, doorOpen: 0, startTime: performance.now(),
  language: "es", voice: true, subtitles: true, cutsceneTimer: null, finishTime: 0,
  deviceMode: "pc", landscape: true, joystickX: 0, joystickY: 0, pulseUntil: 0
};
const translations = {
  es: {
    locale:"es-ES", language:"IDIOMA", deviceSettings:"MODO DE JUEGO", devicePc:"PC", deviceMobile:"MÓVIL",
    landscape:"Jugar en horizontal", rotateTitle:"GIRA TU TELÉFONO",
    rotateCopy:"Para una mejor experiencia, mantén el móvil en horizontal.",
    continuePortrait:"CONTINUAR EN VERTICAL", notePc:"Teclado y ratón.", noteMobile:"Controles táctiles; horizontal recomendado.",
    pulse:"PULSO", transmission:"TRANSMISIÓN RECIBIDA · 02:17 AM",
    titleCopy:"Algunas voces tardan años en encontrar el camino de vuelta.", start:"INICIAR TRANSMISIÓN",
    titleFooter:"UNA HISTORIA DE NIMBO WORKS", introEyebrow:"REGISTRO DE ENTRADA · ARCHIVO 01",
    introDate:"18 DE OCTUBRE · 02:17 AM", intro1:"La vieja fábrica llevaba nueve años sin electricidad.",
    intro2:"Anoche, la radio de emergencias pronunció tu nombre.", intro3:"La señal viene del interior. Y alguien sigue esperando.",
    enter:"ENTRAR EN NIMBO WORKS", skip:"OMITIR", location:"02:17 AM · AUTOPISTA 41",
    voiceOn:"VOZ ACTIVADA", voiceOff:"VOZ DESACTIVADA", subtitles:"SUBTÍTULOS",
    objective:"Encuentra un fusible para reactivar la corriente.",
    restore:"Instala el fusible en el panel eléctrico.", radioObjective:"Busca una señal en la radio del taller.",
    doorObjective:"La señal viene de la puerta sellada.", complete:"La puerta está abierta. Algo ha respondido.",
    endingEyebrow:"TRANSMISIÓN INTERRUMPIDA", endingLabel:"CAPÍTULO 01 · FIN",
    endingTitle:"¿Quién está al otro lado?", endingCopy:"La puerta se abre. Desde la oscuridad, la radio repite tu voz:",
    endingQuote:"«No entres, Lía. Todavía estoy aquí».", endingSmall:"La transmisión continúa…", restart:"VOLVER AL INICIO",
    cutscene:[["RADIO","Lía, si puedes escuchar esto... no te acerques a la fábrica."],["LÍA","Ya no queda nadie que pueda decirme qué ocurrió."],["RADIO","Eso no es verdad. Tú estabas aquí antes que nosotros."],["LÍA","¿Quién eres?"],["DESCONOCIDO","Soy quien dejó encendida tu radio nueve años después."]],
    hintFuse:"[ E ] RECOGER FUSIBLE", hintBreakerOff:"FALTA UN FUSIBLE", hintBreakerOn:"[ E ] INSTALAR FUSIBLE",
    hintRadioOff:"SIN CORRIENTE", hintRadioOn:"[ E ] SINTONIZAR RADIO", hintDoorOn:"[ E ] ABRIR LA PUERTA",
    hintDoorOff:"LA PUERTA ESTÁ SELLADA"
  },
  en: {
    locale:"en-US", language:"LANGUAGE", deviceSettings:"PLAY MODE", devicePc:"PC", deviceMobile:"MOBILE",
    landscape:"Play in landscape", rotateTitle:"ROTATE YOUR PHONE",
    rotateCopy:"For the best experience, turn your phone sideways.",
    continuePortrait:"CONTINUE IN PORTRAIT", notePc:"Keyboard and mouse.", noteMobile:"Touch controls; landscape recommended.",
    pulse:"PULSE", transmission:"SIGNAL RECEIVED · 02:17 AM",
    titleCopy:"Some voices take years to find their way back.", start:"START TRANSMISSION",
    titleFooter:"A NIMBO WORKS STORY", introEyebrow:"ENTRY RECORD · ARCHIVE 01",
    introDate:"OCTOBER 18 · 02:17 AM", intro1:"The old factory had been without power for nine years.",
    intro2:"Last night, the emergency radio spoke your name.", intro3:"The signal comes from inside. Someone is still waiting.",
    enter:"ENTER NIMBO WORKS", skip:"SKIP", location:"02:17 AM · HIGHWAY 41",
    voiceOn:"VOICE ON", voiceOff:"VOICE OFF", subtitles:"SUBTITLES",
    objective:"Find a fuse to restore power.", restore:"Install the fuse in the electrical panel.",
    radioObjective:"Search for a signal on the workshop radio.", doorObjective:"The signal is coming from the sealed door.",
    complete:"The door is open. Something answered.", endingEyebrow:"TRANSMISSION INTERRUPTED",
    endingLabel:"CHAPTER 01 · END", endingTitle:"Who is on the other side?",
    endingCopy:"The door opens. From the darkness, the radio repeats your voice:",
    endingQuote:"“Don't enter, Lia. I'm still here.”", endingSmall:"The transmission continues…", restart:"RETURN TO TITLE",
    cutscene:[["RADIO","Lia, if you can hear this... do not enter the factory."],["LIA","No one is left who can tell me what happened."],["RADIO","That isn't true. You were here before we were."],["LIA","Who are you?"],["UNKNOWN","I am the one who kept your radio on nine years later."]],
    hintFuse:"[ E ] TAKE FUSE", hintBreakerOff:"A FUSE IS MISSING", hintBreakerOn:"[ E ] INSTALL FUSE",
    hintRadioOff:"NO POWER", hintRadioOn:"[ E ] TUNE RADIO", hintDoorOn:"[ E ] OPEN DOOR", hintDoorOff:"THE DOOR IS SEALED"
  },
  it: {
    locale:"it-IT", language:"LINGUA", deviceSettings:"MODALITÀ DI GIOCO", devicePc:"PC", deviceMobile:"CELLULARE",
    landscape:"Gioca in orizzontale", rotateTitle:"RUOTA IL TELEFONO",
    rotateCopy:"Per un'esperienza migliore, ruota il telefono.",
    continuePortrait:"CONTINUA IN VERTICALE", notePc:"Tastiera e mouse.", noteMobile:"Comandi touch; orizzontale consigliato.",
    pulse:"IMPULSO", transmission:"TRASMISSIONE RICEVUTA · 02:17",
    titleCopy:"Alcune voci impiegano anni per trovare la strada.", start:"AVVIA TRASMISSIONE",
    titleFooter:"UNA STORIA DI NIMBO WORKS", introEyebrow:"REGISTRO INGRESSO · ARCHIVIO 01",
    introDate:"18 OTTOBRE · 02:17", intro1:"La vecchia fabbrica era senza elettricità da nove anni.",
    intro2:"Ieri notte, la radio d'emergenza ha pronunciato il tuo nome.", intro3:"Il segnale arriva dall'interno. Qualcuno ti sta ancora aspettando.",
    enter:"ENTRA NEI NIMBO WORKS", skip:"SALTA", location:"02:17 · AUTOSTRADA 41",
    voiceOn:"VOCE ATTIVA", voiceOff:"VOCE DISATTIVATA", subtitles:"SOTTOTITOLI",
    objective:"Trova un fusibile per ripristinare la corrente.", restore:"Installa il fusibile nel quadro elettrico.",
    radioObjective:"Cerca un segnale sulla radio del laboratorio.", doorObjective:"Il segnale viene dalla porta sigillata.",
    complete:"La porta è aperta. Qualcosa ha risposto.", endingEyebrow:"TRASMISSIONE INTERRROTA",
    endingLabel:"CAPITOLO 01 · FINE", endingTitle:"Chi c'è dall'altra parte?",
    endingCopy:"La porta si apre. Dal buio, la radio ripete la tua voce:", endingQuote:"«Non entrare, Lia. Sono ancora qui».",
    endingSmall:"La trasmissione continua…", restart:"TORNA ALL'INIZIO",
    cutscene:[["RADIO","Lia, se puoi sentirmi... non entrare in fabbrica."],["LIA","Non è rimasto nessuno che possa dirmi cos'è successo."],["RADIO","Non è vero. Tu eri qui prima di noi."],["LIA","Chi sei?"],["SCONOSCIUTO","Sono quello che ha lasciato accesa la tua radio nove anni dopo."]],
    hintFuse:"[ E ] PRENDI FUSIBILE", hintBreakerOff:"MANCA UN FUSIBILE", hintBreakerOn:"[ E ] INSTALLA FUSIBILE",
    hintRadioOff:"SENZA CORRENTE", hintRadioOn:"[ E ] SINTONIZZA RADIO", hintDoorOn:"[ E ] APRI PORTA", hintDoorOff:"PORTA SIGILLATA"
  },
  fr: {
    locale:"fr-FR", language:"LANGUE", deviceSettings:"MODE DE JEU", devicePc:"PC", deviceMobile:"MOBILE",
    landscape:"Jouer en paysage", rotateTitle:"TOURNE TON TÉLÉPHONE",
    rotateCopy:"Pour une meilleure expérience, tourne ton téléphone.",
    continuePortrait:"CONTINUER EN PORTRAIT", notePc:"Clavier et souris.", noteMobile:"Commandes tactiles ; paysage conseillé.",
    pulse:"IMPULSION", transmission:"SIGNAL REÇU · 02:17",
    titleCopy:"Certaines voix mettent des années à retrouver leur chemin.", start:"DÉMARRER LA TRANSMISSION",
    titleFooter:"UNE HISTOIRE NIMBO WORKS", introEyebrow:"REGISTRE D'ENTRÉE · ARCHIVE 01",
    introDate:"18 OCTOBRE · 02:17", intro1:"L'usine était privée d'électricité depuis neuf ans.",
    intro2:"Cette nuit, la radio d'urgence a prononcé ton nom.", intro3:"Le signal vient de l'intérieur. Quelqu'un attend encore.",
    enter:"ENTRER CHEZ NIMBO WORKS", skip:"PASSER", location:"02:17 · AUTOROUTE 41",
    voiceOn:"VOIX ACTIVÉE", voiceOff:"VOIX DÉSACTIVÉE", subtitles:"SOUS-TITRES",
    objective:"Trouve un fusible pour rétablir le courant.", restore:"Installe le fusible dans le tableau.",
    radioObjective:"Cherche un signal sur la radio.", doorObjective:"Le signal vient de la porte scellée.",
    complete:"La porte est ouverte. Quelque chose a répondu.", endingEyebrow:"TRANSMISSION INTERROMPUE",
    endingLabel:"CHAPITRE 01 · FIN", endingTitle:"Qui est derrière la porte?",
    endingCopy:"La porte s'ouvre. Dans les ténèbres, la radio répète ta voix:",
    endingQuote:"« N'entre pas, Lia. Je suis encore là ».", endingSmall:"La transmission continue…", restart:"RETOUR À L'ACCUEIL",
    cutscene:[["RADIO","Lia, si tu m'entends... n'entre pas dans l'usine."],["LIA","Il ne reste personne pour me dire ce qui s'est passé."],["RADIO","Ce n'est pas vrai. Tu étais là avant nous."],["LIA","Qui es-tu ?"],["INCONNU","Je suis celui qui a gardé ta radio allumée neuf ans plus tard."]],
    hintFuse:"[ E ] PRENDRE LE FUSIBLE", hintBreakerOff:"IL MANQUE UN FUSIBLE", hintBreakerOn:"[ E ] INSTALLER LE FUSIBLE",
    hintRadioOff:"SANS COURANT", hintRadioOn:"[ E ] SYNCHRONISER", hintDoorOn:"[ E ] OUVRIR LA PORTE", hintDoorOff:"PORTE SCELLÉE"
  },
  pt: {
    locale:"pt-BR", language:"IDIOMA", deviceSettings:"MODO DE JOGO", devicePc:"PC", deviceMobile:"CELULAR",
    landscape:"Jogar na horizontal", rotateTitle:"GIRE O CELULAR",
    rotateCopy:"Para uma experiência melhor, vire o celular de lado.",
    continuePortrait:"CONTINUAR NA VERTICAL", notePc:"Teclado e mouse.", noteMobile:"Controles touch; horizontal recomendado.",
    pulse:"PULSO", transmission:"SINAL RECEBIDO · 02:17",
    titleCopy:"Algumas vozes levam anos para encontrar o caminho de volta.", start:"INICIAR TRANSMISSÃO",
    titleFooter:"UMA HISTÓRIA DA NIMBO WORKS", introEyebrow:"REGISTRO DE ENTRADA · ARQUIVO 01",
    introDate:"18 DE OUTUBRO · 02:17", intro1:"A velha fábrica estava sem eletricidade havia nove anos.",
    intro2:"Na noite passada, o rádio de emergência disse seu nome.", intro3:"O sinal vem de dentro. Alguém ainda está esperando.",
    enter:"ENTRAR NA NIMBO WORKS", skip:"PULAR", location:"02:17 · AUTOESTRADA 41",
    voiceOn:"VOZ ATIVADA", voiceOff:"VOZ DESATIVADA", subtitles:"LEGENDAS",
    objective:"Encontre um fusível para restaurar a energia.", restore:"Instale o fusível no painel elétrico.",
    radioObjective:"Procure um sinal no rádio da oficina.", doorObjective:"O sinal vem da porta selada.",
    complete:"A porta está aberta. Algo respondeu.", endingEyebrow:"TRANSMISSÃO INTERROMPIDA",
    endingLabel:"CAPÍTULO 01 · FIM", endingTitle:"Quem está do outro lado?",
    endingCopy:"A porta se abre. Nas sombras, o rádio repete sua voz:", endingQuote:"«Não entre, Lia. Ainda estou aqui».",
    endingSmall:"A transmissão continua…", restart:"VOLTAR AO INÍCIO",
    cutscene:[["RÁDIO","Lia, se você consegue ouvir... não entre na fábrica."],["LIA","Não resta ninguém que possa dizer o que aconteceu."],["RÁDIO","Isso não é verdade. Você estava aqui antes de nós."],["LIA","Quem é você?"],["DESCONHECIDO","Sou quem deixou seu rádio ligado nove anos depois."]],
    hintFuse:"[ E ] PEGAR FUSÍVEL", hintBreakerOff:"FALTA UM FUSÍVEL", hintBreakerOn:"[ E ] INSTALAR FUSÍVEL",
    hintRadioOff:"SEM ENERGIA", hintRadioOn:"[ E ] SINTONIZAR", hintDoorOn:"[ E ] ABRIR PORTA", hintDoorOff:"PORTA SELADA"
  },
  de: {
    locale:"de-DE", language:"SPRACHE", deviceSettings:"SPIELMODUS", devicePc:"PC", deviceMobile:"HANDY",
    landscape:"Im Querformat spielen", rotateTitle:"DREHE DEIN HANDY",
    rotateCopy:"Für das beste Erlebnis drehe dein Handy ins Querformat.",
    continuePortrait:"IM HOCHFORMAT FORTFAHREN", notePc:"Tastatur und Maus.", noteMobile:"Touch-Steuerung; Querformat empfohlen.",
    pulse:"IMPULS", transmission:"SIGNAL EMPFANGEN · 02:17",
    titleCopy:"Manche Stimmen brauchen Jahre, um den Weg zurückzufinden.", start:"ÜBERTRAGUNG STARTEN",
    titleFooter:"EINE NIMBO-WORKS-GESCHICHTE", introEyebrow:"ZUGANGSPROTOKOLL · ARCHIV 01",
    introDate:"18. OKTOBER · 02:17", intro1:"Die alte Fabrik war seit neun Jahren ohne Strom.",
    intro2:"Gestern Nacht sprach das Notfallradio deinen Namen.", intro3:"Das Signal kommt aus dem Inneren. Jemand wartet noch.",
    enter:"NIMBO WORKS BETRETEN", skip:"ÜBERSPRINGEN", location:"02:17 · AUTOBAHN 41",
    voiceOn:"SPRACHE AN", voiceOff:"SPRACHE AUS", subtitles:"UNtertitel",
    objective:"Finde eine Sicherung, um Strom wiederherzustellen.", restore:"Setze die Sicherung in den Schaltschrank.",
    radioObjective:"Suche auf dem Werkfunkgerät nach einem Signal.", doorObjective:"Das Signal kommt von der versiegelten Tür.",
    complete:"Die Tür ist offen. Etwas hat geantwortet.", endingEyebrow:"ÜBERTRAGUNG UNTERBROCHEN",
    endingLabel:"KAPITEL 01 · ENDE", endingTitle:"Wer ist auf der anderen Seite?",
    endingCopy:"Die Tür öffnet sich. Aus der Dunkelheit wiederholt das Radio deine Stimme:",
    endingQuote:"„Geh nicht hinein, Lia. Ich bin noch hier.“", endingSmall:"Die Übertragung geht weiter…", restart:"ZURÜCK ZUM TITEL",
    cutscene:[["RADIO","Lia, wenn du das hörst... betritt die Fabrik nicht."],["LIA","Niemand lebt mehr, der mir sagen kann, was passiert ist."],["RADIO","Das stimmt nicht. Du warst schon hier, bevor wir da waren."],["LIA","Wer bist du?"],["UNBEKANNT","Ich bin derjenige, der dein Radio neun Jahre später eingeschaltet hat."]],
    hintFuse:"[ E ] SICHERUNG NEHMEN", hintBreakerOff:"SICHERUNG FEHLT", hintBreakerOn:"[ E ] SICHERUNG EINSETZEN",
    hintRadioOff:"KEIN STROM", hintRadioOn:"[ E ] RADIO EINSTELLEN", hintDoorOn:"[ E ] TÜRE ÖFFNEN", hintDoorOff:"TÜR IST VERSIEGELT"
  },
  ja: {
    locale:"ja-JP", language:"言語", deviceSettings:"プレイモード", devicePc:"PC", deviceMobile:"モバイル",
    landscape:"横向きでプレイ", rotateTitle:"スマートフォンを回転",
    rotateCopy:"快適に遊ぶには、端末を横向きにしてください。",
    continuePortrait:"縦向きで続ける", notePc:"キーボードとマウス。", noteMobile:"タッチ操作。横向き推奨。",
    pulse:"パルス", transmission:"信号受信 · 午前2:17",
    titleCopy:"声が帰ってくるまで、何年もかかることがある。", start:"通信を開始",
    titleFooter:"ニンボ・ワークスの物語", introEyebrow:"入場記録 · アーカイブ01",
    introDate:"10月18日 · 午前2:17", intro1:"古い工場は9年間、電気が止まったままだった。",
    intro2:"昨夜、緊急ラジオがあなたの名前を呼んだ。", intro3:"信号は内部から来ている。誰かが今も待っている。",
    enter:"ニンボ・ワークスへ入る", skip:"スキップ", location:"午前2:17 · ハイウェイ41",
    voiceOn:"音声オン", voiceOff:"音声オフ", subtitles:"字幕",
    objective:"ヒューズを見つけて電力を復旧する。", restore:"ヒューズを電気盤に取り付ける。",
    radioObjective:"作業場のラジオから信号を探す。", doorObjective:"封印された扉から信号が来ている。",
    complete:"扉が開いた。何かが応えた。", endingEyebrow:"通信が遮断された",
    endingLabel:"第1章 · 終", endingTitle:"向こう側には誰がいる？",
    endingCopy:"扉が開く。暗闇からラジオがあなたの声を繰り返す。",
    endingQuote:"「入ってはいけない、リア。私はいまだここにいる。」", endingSmall:"通信は続いている…", restart:"タイトルへ戻る",
    cutscene:[["ラジオ","リア、聞こえたら……工場には近づかないで。"],["リア","何が起きたのか教えてくれる人はもういない。"],["ラジオ","違うよ。私たちより先に、あなたはここにいた。"],["リア","あなたは誰？"],["正体不明","9年後の今も君のラジオをつけ続けている者だ。"]],
    hintFuse:"[ E ] ヒューズを取る", hintBreakerOff:"ヒューズが足りない", hintBreakerOn:"[ E ] ヒューズを取り付ける",
    hintRadioOff:"電力なし", hintRadioOn:"[ E ] ラジオを調整", hintDoorOn:"[ E ] ドアを開ける", hintDoorOff:"ドアは封印されている"
  }
};
const keys = new Set();
const roomLights = [4.5, 0, -4.5, -9];
const interactables = [
  { id: "fuse", x: -2.35, z: 3.2, y: 1.18 },
  { id: "breaker", x: 3.13, z: -1.4, y: 2.1 },
  { id: "radio", x: -2.5, z: -4.35, y: 1.43 },
  { id: "door", x: 0, z: -12, y: 2 }
];
let viewWidth = 0;
let viewHeight = 0;
let dpr = 1;
let lastFrame = performance.now();
let scene3d;

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, matchMedia("(max-width: 700px)").matches ? 1.5 : 1.8);
  viewWidth = rect.width;
  viewHeight = rect.height;
  canvas.width = Math.round(viewWidth * dpr);
  canvas.height = Math.round(viewHeight * dpr);
  scene3d?.resize();
}
window.addEventListener("resize", resize);
resize();
scene3d = createScene3D(canvas);
scene3d.resize();

function say(text, duration = 3600, speaker = "RADIO") {
  subtitle.textContent = text;
  subtitle.classList.toggle("visible", state.subtitles);
  clearTimeout(state.subtitleTimer);
  state.subtitleTimer = window.setTimeout(() => subtitle.classList.remove("visible"), duration);
  if (state.voice && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = translations[state.language].locale;
    const profile = {
      LIA: { pitch: 1.18, rate: 0.94 },
      LÍA: { pitch: 1.18, rate: 0.94 },
      RADIO: { pitch: 0.68, rate: 0.82 },
      UNKNOWN: { pitch: 0.48, rate: 0.72 },
      DESCONOCIDO: { pitch: 0.48, rate: 0.72 },
      INCONNU: { pitch: 0.48, rate: 0.72 },
      SCONOSCIUTO: { pitch: 0.48, rate: 0.72 },
      DESCONHECIDO: { pitch: 0.48, rate: 0.72 },
      UNBEKANNT: { pitch: 0.48, rate: 0.72 },
      正体不明: { pitch: 0.48, rate: 0.72 }
    }[speaker] || { pitch: 0.82, rate: 0.88 };
    const langRoot = translations[state.language].locale.toLowerCase().slice(0, 2);
    const voices = window.speechSynthesis.getVoices();
    const languageVoices = voices.filter(v => v.lang.toLowerCase().startsWith(langRoot));
    const voiceIndex = profile.pitch > 1 ? 0 : profile.pitch < 0.55 ? Math.min(2, languageVoices.length - 1) : Math.min(1, languageVoices.length - 1);
    utterance.rate = state.language === "ja" ? profile.rate * 0.98 : profile.rate;
    utterance.pitch = profile.pitch;
    utterance.volume = 0.82;
    if (languageVoices.length && voiceIndex >= 0) utterance.voice = languageVoices[voiceIndex];
    window.speechSynthesis.speak(utterance);
  }
}

function setLanguage(code) {
  if (!translations[code]) code = "es";
  state.language = code;
  const t = translations[code];
  document.documentElement.lang = code;
  document.querySelector("#language-label").textContent = t.language;
  document.querySelector("#device-label").textContent = t.deviceSettings;
  document.querySelector('#device-mode option[value="pc"]').textContent = t.devicePc;
  document.querySelector('#device-mode option[value="mobile"]').textContent = t.deviceMobile;
  document.querySelector("#landscape-label").textContent = t.landscape;
  document.querySelector("#rotate-title").textContent = t.rotateTitle;
  document.querySelector("#rotate-copy").textContent = t.rotateCopy;
  document.querySelector("#continue-portrait").textContent = t.continuePortrait;
  document.querySelector("#device-note").textContent = state.deviceMode === "mobile" ? t.noteMobile : t.notePc;
  document.querySelector("#touch-pulse").textContent = t.pulse;
  document.querySelector("#title-transmission").innerHTML = `<span class="signal-dot"></span> ${t.transmission}`;
  document.querySelector("#title-copy").textContent = t.titleCopy;
  document.querySelector("#start-label").textContent = t.start;
  document.querySelector("#title-footer").innerHTML = `${t.titleFooter} <span>·</span> CAPÍTULO 01`;
  document.querySelector("#intro-eyebrow").textContent = t.introEyebrow;
  document.querySelector("#intro-date").textContent = t.introDate;
  document.querySelector("#intro-line-1").textContent = t.intro1;
  document.querySelector("#intro-line-2").textContent = t.intro2;
  document.querySelector("#intro-line-3").textContent = t.intro3;
  document.querySelector("#enter-label").textContent = t.enter;
  document.querySelector("#skip-cutscene").textContent = t.skip;
  document.querySelector("#cutscene-location").textContent = t.location;
  document.querySelector("#voice-label").textContent = state.voice ? t.voiceOn : t.voiceOff;
  document.querySelector("#subtitles-label").textContent = t.subtitles;
  document.querySelector("#objective-text").textContent = state.fuse
    ? (state.power ? (state.radio ? t.doorObjective : t.radioObjective) : t.restore)
    : t.objective;
  document.querySelector("#ending-eyebrow").innerHTML = `<span class="signal-dot"></span> ${t.endingEyebrow}`;
  document.querySelector("#ending-label").textContent = t.endingLabel;
  document.querySelector("#ending-title").textContent = t.endingTitle;
  document.querySelector("#ending-copy").textContent = t.endingCopy;
  document.querySelector("#ending-quote").textContent = t.endingQuote;
  document.querySelector("#ending-small").textContent = t.endingSmall;
  document.querySelector("#restart-label").textContent = t.restart;
  try { localStorage.setItem("nimbo-language", code); } catch (_) {}
}

function setDeviceMode(mode, persist = true) {
  state.deviceMode = mode === "mobile" ? "mobile" : "pc";
  const game = document.querySelector("#game");
  const settings = document.querySelector(".device-settings");
  game.dataset.deviceMode = state.deviceMode;
  settings.classList.toggle("pc-mode", state.deviceMode === "pc");
  document.querySelector("#device-mode").value = state.deviceMode;
  document.querySelector("#landscape-setting").hidden = state.deviceMode !== "mobile";
  document.querySelector("#device-note").textContent =
    state.deviceMode === "mobile" ? translations[state.language].noteMobile : translations[state.language].notePc;
  if (persist) {
    try { localStorage.setItem("nimbo-device-mode", state.deviceMode); } catch (_) {}
  }
}

function updateOrientationPreference() {
  state.landscape = document.querySelector("#landscape-mode").checked;
  try { localStorage.setItem("nimbo-landscape", String(state.landscape)); } catch (_) {}
}

function objective(text) {
  objectiveText.textContent = text;
}

function cameraPoint(x, z) {
  const dx = x - player.x;
  const dz = z - player.z;
  const sin = Math.sin(state.yaw);
  const cos = Math.cos(state.yaw);
  return { lateral: dx * cos - dz * sin, depth: -dx * sin - dz * cos };
}

function project(x, y, z) {
  const point = cameraPoint(x, z);
  const depth = point.depth;
  const focal = Math.min(viewWidth, viewHeight) * 0.9;
  return {
    x: viewWidth / 2 + state.pitch * 55 + point.lateral * focal / Math.max(0.12, depth),
    y: viewHeight * 0.47 + player.bob + (player.eye - y) * focal / Math.max(0.12, depth),
    depth
  };
}

function polygon(points, color, stroke = null, lineWidth = 1) {
  if (points.some(point => point.depth <= 0.08)) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function line(points, color, width = 1) {
  if (points.some(point => point.depth <= 0.08)) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function textAt(text, x, y, z, color, size, align = "center", font = "monospace") {
  const point = project(x, y, z);
  if (point.depth <= 0.2 || point.x < -viewWidth || point.x > viewWidth * 2) return;
  const scale = Math.min(1.7, Math.max(0.5, 6 / point.depth));
  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0, 1 - point.depth / 22));
  ctx.font = `${size * scale}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, point.x, point.y);
  ctx.restore();
}

function cuboid(x, y, z, w, h, d, colors) {
  const x0 = x - w / 2, x1 = x + w / 2;
  const y0 = y, y1 = y + h;
  const z0 = z - d / 2, z1 = z + d / 2;
  const vertices = [
    [x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],
    [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]
  ].map(p => project(...p));
  const faces = [
    { idx:[0,1,2,3], color:colors[0], depth:cameraPoint(x,y,z0).depth },
    { idx:[4,5,6,7], color:colors[1] || colors[0], depth:cameraPoint(x,y,z1).depth },
    { idx:[0,4,7,3], color:colors[2] || colors[0], depth:cameraPoint(x0,y,z).depth },
    { idx:[1,5,6,2], color:colors[3] || colors[0], depth:cameraPoint(x1,y,z).depth },
    { idx:[3,2,6,7], color:colors[4] || colors[0], depth:cameraPoint(x,y1,z).depth }
  ];
  faces.sort((a,b) => b.depth - a.depth);
  for (const face of faces) polygon(face.idx.map(index => vertices[index]), face.color);
}

function floorPlan() {
  const near = 8.7, far = -13;
  const horizon = viewHeight * 0.47 + player.bob;
  const center = viewWidth / 2 + state.pitch * 55;
  const f = Math.min(viewWidth, viewHeight) * 0.9;
  const leftNear = project(-3.5, 0, near);
  const rightNear = project(3.5, 0, near);
  const leftFar = project(-3.5, 0, far);
  const rightFar = project(3.5, 0, far);
  const ceil = ctx.createLinearGradient(0, 0, 0, horizon);
  ceil.addColorStop(0, "#05090e");
  ceil.addColorStop(1, "#1a2228");
  ctx.fillStyle = ceil;
  ctx.fillRect(0, 0, viewWidth, horizon + 2);
  const floor = ctx.createLinearGradient(0, horizon, 0, viewHeight);
  floor.addColorStop(0, "#34332d");
  floor.addColorStop(.38, "#262722");
  floor.addColorStop(1, "#101415");
  polygon([{x:0,y:horizon,depth:1},{x:viewWidth,y:horizon,depth:1},rightNear,leftNear], "#292923");
  polygon([leftNear,rightNear,rightFar,leftFar], floor);
  polygon([{x:0,y:horizon,depth:1},leftNear,leftFar,{x:0,y:horizon + 1,depth:1}], "#20282d");
  polygon([rightNear,{x:viewWidth,y:horizon,depth:1},{x:viewWidth,y:horizon + 1,depth:1},rightFar], "#20282d");

  // Perspective floor joints and scuffed wall panel seams.
  for (let z = Math.floor(player.z / 1.65) * 1.65 - 1.65; z > far; z -= 1.65) {
    if (z > player.z + .2) continue;
    line([project(-3.5, .012, z), project(3.5, .012, z)], "rgba(10,12,12,.34)", 1);
  }
  for (const side of [-3.48, 3.48]) {
    for (let z = 8.5; z > -12.5; z -= 4.25) {
      const cableA = project(side - (side > 0 ? -.03 : .03), 3.62, z);
      const cableB = project(side - (side > 0 ? -.03 : .03), 3.62, z - 3.1);
      line([cableA, cableB], "rgba(8, 12, 16, .95)", 5);
    }
    const stripNear = project(side, 2.48, 7);
    const stripFar = project(side, 2.48, -12);
    line([stripNear, stripFar], side > 0 ? "rgba(86, 145, 183, .26)" : "rgba(162, 91, 152, .28)", 3);
    for (let z = Math.floor(player.z / 3.2) * 3.2 - 3.2; z > far; z -= 3.2) {
      if (z > player.z + .2) continue;
      line([project(side, .45, z),project(side,4.6,z)], "rgba(5,9,12,.45)", 1);
    }
    line([project(side, .72, near), project(side, .72, far)], "rgba(168,153,126,.19)", 3);
    line([project(side, 3.1, near), project(side, 3.1, far)], "rgba(6,10,12,.55)", 3);
  }

  // Ceiling beams, conduits, and hanging lamps add depth to the corridor.
  for (let z = Math.floor(player.z / 4.1) * 4.1; z > far; z -= 4.1) {
    if (z > player.z - .5) continue;
    line([project(-3.45,4.78,z),project(3.45,4.78,z)], "rgba(7,11,14,.86)", Math.max(2, 17 / Math.max(1, player.z-z)));
    const lamp = project(0, 4.83, z);
    const lampWidth = Math.max(3, 34 / Math.max(1, player.z-z));
    const flicker = state.power ? .84 + Math.sin(performance.now()/70 + z) * .16 : .35 + Math.sin(performance.now()/160 + z) * .22;
    const glow = ctx.createRadialGradient(lamp.x,lamp.y,0,lamp.x,lamp.y,lampWidth*5);
    glow.addColorStop(0, `rgba(186,202,182,${flicker*.18})`);
    glow.addColorStop(1, "rgba(120,145,140,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lamp.x-lampWidth*5,lamp.y-lampWidth*5,lampWidth*10,lampWidth*10);
    ctx.fillStyle = `rgba(195,211,194,${flicker})`;
    ctx.fillRect(lamp.x-lampWidth/2,lamp.y-lampWidth*.1,lampWidth,lampWidth*.2);
  }
  void center; void f;
}

function pipe(x, y, z1, z2, color, thickness = 3) {
  const a = project(x,y,z1), b = project(x,y,z2);
  line([a,b], color, Math.max(1, thickness / Math.max(1, (a.depth+b.depth)/2) * 6));
}

function drawSign(label, x, y, z, width) {
  const p = project(x,y,z);
  if (p.depth < .1) return;
  const w = Math.min(viewWidth*.6, width * Math.min(1.5, 6/p.depth));
  const h = w * .23;
  ctx.fillStyle = "rgba(17,24,26,.88)";
  ctx.fillRect(p.x-w/2,p.y-h/2,w,h);
  ctx.strokeStyle = "rgba(190,148,94,.7)";
  ctx.lineWidth = 1;
  ctx.strokeRect(p.x-w/2,p.y-h/2,w,h);
  ctx.fillStyle = "#d5c19d";
  ctx.font = `${Math.max(7,Math.min(15,18/p.depth*5))}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label,p.x,p.y);
}

function drawFuse() {
  if (state.fuse) return;
  const a = project(-2.15,1.2,3.05);
  if (a.depth < .2) return;
  const size = Math.max(3, 13/a.depth);
  ctx.save();
  ctx.translate(a.x,a.y);
  ctx.rotate(-.16);
  ctx.fillStyle = "rgba(5,5,4,.45)";
  ctx.fillRect(-size*1.6,size*.7,size*3.2,size*.5);
  ctx.fillStyle = "#d9d2bc";
  ctx.fillRect(-size*1.3,-size*.34,size*2.6,size*.68);
  ctx.fillStyle = "#b8834e";
  ctx.fillRect(size*.8,-size*.4,size*.48,size*.8);
  ctx.restore();
}

function drawRadio() {
  const x=-2.5,z=-4.35;
  cuboid(x,.92,z,1.4,.15,.78,["#3b3730","#272a28","#181c1d","#4b4438","#655740"]);
  for (const lx of [x-.52,x+.52]) cuboid(lx,.12,z,.1,.8,.1,["#303331","#202525","#191d1e"]);
  cuboid(x,1.08,z,.84,.48,.48,["#61716c","#45534f","#313b3a","#74827b","#818a7d"]);
  const p=project(x-.19,1.34,z+.25);
  const s=Math.max(2,10/p.depth);
  ctx.fillStyle="#1a2222";ctx.fillRect(p.x-s,p.y-s,s*1.6,s*1.4);
  ctx.strokeStyle="#998669";ctx.lineWidth=1;
  for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(p.x-s*.8+i*s*.35,p.y-s*.8);ctx.lineTo(p.x-s*.8+i*s*.35,p.y+s*.5);ctx.stroke();}
  const dial=project(x+.23,1.25,z+.26);
  ctx.beginPath();ctx.arc(dial.x,dial.y,Math.max(2,5/dial.depth),0,Math.PI*2);ctx.fillStyle=state.radio?"#d39b62":"#967d5f";ctx.fill();
  line([project(x+.34,1.56,z-.08),project(x+.54,2.1,z-.08)],"#86816f",2);
}

function drawBreaker() {
  cuboid(3.36,1.55,-1.4,.15,1.25,.84,["#262d2d","#1d2426","#354341","#222829"]);
  cuboid(3.25,1.69,-1.4,.05,.92,.62,["#53645f","#46534e","#67746c","#4e5952"]);
  const p=project(3.2,2.15,-1.4);
  const s=Math.max(2,9/p.depth);
  ctx.fillStyle=state.power?"#e1a266":"#784d36";ctx.fillRect(p.x-s,p.y-s,s*2,s*2);
  const lever=project(3.13,1.96,-1.4);
  ctx.save();ctx.translate(lever.x,lever.y);ctx.rotate(state.power?-.45:.2);
  ctx.fillStyle="#2a2a27";ctx.fillRect(-s*.45,-s*2,s*.9,s*4);
  ctx.fillStyle="#b08b61";ctx.fillRect(-s*.8,-s*2.2,s*1.6,s*.8);ctx.restore();
}

function drawDoor() {
  const z=-12.5;
  const panelX=state.doorOpen ? 1.2+state.doorOpen*1.6 : 0;
  const left=project(-1.27+panelX,0,z), right=project(1.27+panelX,0,z);
  const topRight=project(1.27+panelX,4.2,z), topLeft=project(-1.27+panelX,4.2,z);
  polygon([left,right,topRight,topLeft],"#52615b","#7c8174",2);
  const windowPoints=[project(panelX-.2,2.8,z-.03),project(panelX+.2,2.8,z-.03),project(panelX+.2,3.5,z-.03),project(panelX-.2,3.5,z-.03)];
  polygon(windowPoints,state.radio?"rgba(199,109,66,.85)":"#242a28");
  for (const side of [-1, 1]) {
    const stripTop = project(side * 1.48, 4.18, z - .02);
    const stripBottom = project(side * 1.48, .18, z - .02);
    line([stripTop, stripBottom], side > 0 ? "rgba(84, 164, 210, .62)" : "rgba(201, 82, 139, .58)", 2);
  }
  const handle=project(panelX+.8,1.55,z-.05);
  ctx.fillStyle="#b38a58";ctx.fillRect(handle.x-2,handle.y-10,4,20);
  drawSign("NIMBO WORKS",0,3.95,-12.29,2.4);
}

function drawWorkshop() {
  cuboid(-2.38,.91,3.2,1.65,.16,.92,["#594b3d","#413c34","#463e33","#5b5141"]);
  for(const x of [-3.06,-1.7]) for(const z of [2.89,3.51]) cuboid(x,.12,z,.1,.83,.1,["#383a36","#292d2c"]);
  cuboid(-2.68,.99,3.3,.52,.045,.4,["#9d8764","#74674f","#a18d6a"]);
  drawFuse();
  drawSign("MANTENIMIENTO",-3.43,3.2,2.7,.1);
}

function drawFigure() {
  if (!state.finished) return;
  const z=-10.55;
  const p=project(.1,2.3,z);
  if(p.depth<=0) return;
  const size=Math.max(2,74/p.depth);
  const fade=Math.min(.92,Math.max(0,(performance.now()-state.startTime-15000)/2500));
  ctx.save();ctx.globalAlpha=fade;
  const gradient=ctx.createRadialGradient(p.x,p.y-size*.5,size*.08,p.x,p.y,size*1.4);
  gradient.addColorStop(0,"rgba(4,5,7,.98)");gradient.addColorStop(.7,"rgba(4,5,7,.93)");gradient.addColorStop(1,"rgba(4,5,7,0)");
  ctx.fillStyle=gradient;
  ctx.beginPath();ctx.ellipse(p.x,p.y,size*.48,size*1.2,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#060708";
  ctx.beginPath();ctx.ellipse(p.x,p.y-size*.88,size*.25,size*.3,0,0,Math.PI*2);ctx.fill();
  for(const side of [-1,1]){
    ctx.beginPath();ctx.moveTo(p.x+side*size*.24,p.y-size*.45);ctx.lineTo(p.x+side*size*.8,p.y+size*.28);ctx.lineTo(p.x+side*size*.58,p.y+size*.36);ctx.lineTo(p.x+side*size*.13,p.y-size*.05);ctx.fill();
  }
  ctx.restore();
}

function drawAtmosphere(time) {
  const flicker = state.power ? .06 + Math.max(0,Math.sin(time*.021))*.025 : .1 + Math.max(0,Math.sin(time*.009))*.07;
  const fog=ctx.createLinearGradient(0,viewHeight*.25,0,viewHeight);
  fog.addColorStop(0,"rgba(7,11,15,0)");
  fog.addColorStop(.52,`rgba(15,21,24,${flicker})`);
  fog.addColorStop(1,"rgba(7,9,11,.48)");
  ctx.fillStyle=fog;ctx.fillRect(0,0,viewWidth,viewHeight);
  const vignette=ctx.createRadialGradient(viewWidth/2,viewHeight*.48,viewHeight*.12,viewWidth/2,viewHeight*.48,viewWidth*.75);
  vignette.addColorStop(.3,"rgba(0,0,0,0)");
  vignette.addColorStop(1,"rgba(0,0,0,.62)");
  ctx.fillStyle=vignette;ctx.fillRect(0,0,viewWidth,viewHeight);
  const chromaticPulse = .035 + Math.max(0, Math.sin(time * .0013)) * .038;
  const blueGlow = ctx.createLinearGradient(viewWidth * .7, 0, viewWidth, viewHeight);
  blueGlow.addColorStop(0, "rgba(45, 94, 142, 0)");
  blueGlow.addColorStop(.72, `rgba(55, 112, 164, ${chromaticPulse})`);
  blueGlow.addColorStop(1, "rgba(25, 53, 86, 0)");
  ctx.fillStyle = blueGlow;
  ctx.fillRect(viewWidth * .55, 0, viewWidth * .45, viewHeight);
  const violetGlow = ctx.createLinearGradient(0, 0, viewWidth * .32, viewHeight);
  violetGlow.addColorStop(0, `rgba(151, 57, 124, ${chromaticPulse * .85})`);
  violetGlow.addColorStop(.7, "rgba(90, 38, 93, 0)");
  ctx.fillStyle = violetGlow;
  ctx.fillRect(0, 0, viewWidth * .4, viewHeight);
  if (state.radio) {
    const redBand = viewHeight * (.18 + ((time * .00008) % .6));
    ctx.fillStyle = "rgba(255, 78, 92, .018)";
    ctx.fillRect(0, redBand, viewWidth, viewHeight * .055);
  }
  if(Math.sin(time*.002)<-.997){
    ctx.fillStyle="rgba(213,190,152,.06)";ctx.fillRect(0,0,viewWidth,viewHeight);
  }
}

const player={x:0,z:7.4,eye:1.67,bob:0};

function nearestTarget() {
  let nearest=null;
  let best=Infinity;
  for(const target of interactables){
    const p=cameraPoint(target.x,target.z);
    const distance=Math.hypot(target.x-player.x,target.z-player.z);
    if(p.depth<=0||distance>5.5) continue;
    const angle=Math.abs(Math.atan2(p.lateral,p.depth));
    if(angle<.19&&angle<best){nearest=target;best=angle;}
  }
  return nearest;
}

function updateHint() {
  const target=nearestTarget();
  state.lookingAt=target?.id||"";
  const t=translations[state.language];
  const messages={
    fuse:state.fuse?"":t.hintFuse,
    breaker:state.power?(t.hintBreakerOn): (state.fuse?t.hintBreakerOn:t.hintBreakerOff),
    radio:state.radio?t.hintRadioOn:(state.power?t.hintRadioOn:t.hintRadioOff),
    door:state.radio?t.hintDoorOn:t.hintDoorOff
  };
  hint.textContent=messages[state.lookingAt]||"";
}

function interact() {
  if(!state.active||state.finished) return;
  updateHint();
  const id=state.lookingAt;
  const g={
    es:["No alcanzas a distinguir nada en la penumbra.","La mesa está vacía.","Un fusible de cerámica. Alguien lo dejó aquí hace muy poco.","El panel necesita un fusible. Busca en la mesa de mantenimiento.","La fábrica despierta. Desde el taller, una radio comienza a respirar.","La radio no tiene corriente.","Entre la estática, la voz vuelve a decir tu nombre.","La señal se fija. Al otro lado de la puerta, alguien golpea tres veces.","La puerta no cede. La señal parece venir de detrás.","Tres golpes desde el otro lado. La puerta comienza a abrirse."],
    en:["You cannot make out anything in the gloom.","The table is empty.","A ceramic fuse. Someone left it here very recently.","The panel needs a fuse. Search the maintenance table.","The factory wakes up. A radio starts breathing in the workshop.","The radio has no power.","Through the static, the voice says your name again.","The signal is locked. Someone knocks three times behind the door.","The door will not move. The signal seems to come from behind it.","Three knocks from the other side. The door begins to open."],
    it:["Non distingui nulla nella penombra.","Il tavolo è vuoto.","Un fusibile in ceramica. Qualcuno lo ha lasciato qui di recente.","Il quadro ha bisogno di un fusibile. Cerca sul tavolo.","La fabbrica si sveglia. Una radio respira nel laboratorio.","La radio non ha corrente.","Tra la statica, la voce ripete di nuovo il tuo nome.","Il segnale è stabile. Qualcuno bussa tre volte oltre la porta.","La porta non cede. Il segnale sembra venire da dietro.","Tre colpi dall'altra parte. La porta comincia ad aprirsi."],
    fr:["Tu ne distingues rien dans la pénombre.","La table est vide.","Un fusible en céramique. Quelqu'un l'a laissé ici récemment.","Le tableau a besoin d'un fusible. Cherche sur la table.","L'usine se réveille. Une radio respire dans l'atelier.","La radio n'a pas de courant.","Dans la statique, la voix prononce encore ton nom.","Le signal est capté. Quelqu'un frappe trois fois derrière la porte.","La porte ne bouge pas. Le signal semble venir de derrière.","Trois coups de l'autre côté. La porte commence à s'ouvrir."],
    pt:["Você não consegue distinguir nada na penumbra.","A mesa está vazia.","Um fusível de cerâmica. Alguém deixou isso aqui recentemente.","O painel precisa de um fusível. Procure na mesa de manutenção.","A fábrica acorda. Um rádio começa a respirar na oficina.","O rádio não tem energia.","Entre os ruídos, a voz diz seu nome novamente.","O sinal está fixo. Alguém bate três vezes atrás da porta.","A porta não cede. O sinal parece vir de trás dela.","Três batidas do outro lado. A porta começa a se abrir."],
    de:["Du kannst in der Dunkelheit nichts erkennen.","Der Tisch ist leer.","Eine Keramik-Sicherung. Jemand hat sie kürzlich hiergelassen.","Der Schaltschrank braucht eine Sicherung. Suche am Arbeitstisch.","Die Fabrik erwacht. Ein Funkgerät beginnt in der Werkstatt zu atmen.","Das Funkgerät hat keinen Strom.","Zwischen dem Rauschen sagt die Stimme erneut deinen Namen.","Das Signal steht fest. Jemand klopft dreimal hinter der Tür.","Die Tür bewegt sich nicht. Das Signal scheint von hinten zu kommen.","Drei Schläge von der anderen Seite. Die Tür beginnt sich zu öffnen."],
    ja:["暗闇では何も識別できない。","机の上は空だ。","セラミック製のヒューズだ。誰かが最近ここに置いた。","操作盤にはヒューズが必要だ。作業机を探して。","工場が目を覚ます。作業場のラジオが息をする。","ラジオに電力がない。","雑音の中で、声が再びあなたの名前を呼ぶ。","信号が固定された。扉の向こうで誰かが三回たたく。","扉は動かない。信号は裏側から来ているようだ。","向こう側から三回のノック。扉が開き始める。"]
  }[state.language];
  if(!id){say(g[0],1800,"RADIO");return;}
  if(id==="fuse"){
    if(state.fuse)return say(g[1],1600,"RADIO");
    state.fuse=true;objective(translations[state.language].restore);
    say(g[2],3600,"RADIO");return;
  }
  if(id==="breaker"){
    if(!state.fuse)return say(g[3],3600,"RADIO");
    state.power=true;objective(translations[state.language].radioObjective);
    say(g[4],3600,"RADIO");return;
  }
  if(id==="radio"){
    if(!state.power)return say(g[5],1700,"RADIO");
    if(state.radio)return say(g[6],2100,"RADIO");
    state.frequency++;
    signalValue.textContent=String(Math.min(state.frequency,4)).padStart(2,"0");
    const radioLines={
      es:["…canal cuatro… ¿hay alguien ahí?","…no respondas si escuchas tu propia voz…","…Lía, el protocolo dice que estoy sola…"],
      en:["…channel four… is anyone there?","…do not answer if you hear your own voice…","…Lia, the protocol says I am alone…"],
      it:["…canale quattro… c'è qualcuno?","…non rispondere se senti la tua voce…","…Lia, il protocollo dice che sono sola…"],
      fr:["…canal quatre… quelqu'un est là ?","…ne réponds pas si tu entends ta propre voix…","…Lia, le protocole dit que je suis seule…"],
      pt:["…canal quatro… tem alguém aí?","…não responda se ouvir sua própria voz…","…Lia, o protocolo diz que estou sozinha…"],
      de:["…Kanal vier… ist dort jemand?","…antworte nicht, wenn du deine eigene Stimme hörst…","…Lia, das Protokoll sagt, ich sei allein…"],
      ja:["…チャンネル4…誰かいますか？","…自分の声が聞こえたら返事をしないで…","…リア、プロトコルは私が一人だと言っている…"]
    };
    const lines=radioLines[state.language];
    if(state.frequency<4)return say(lines[state.frequency-1],2400,"RADIO");
    state.radio=true;objective(translations[state.language].doorObjective);
    say(g[7],3600,"RADIO");return;
  }
  if(id==="door"){
    if(!state.radio)return say(g[8],3600,"RADIO");
    state.finished=true;state.finishTime=performance.now();objective(translations[state.language].complete);
    hint.textContent="";say(g[9],4100,"UNKNOWN");
    window.setTimeout(()=>say(translations[state.language].endingQuote,3600,"UNKNOWN"),1800);
    window.setTimeout(()=>{endingScreen.classList.remove("hidden");},5400);
  }
}

function updateMovement(delta,time) {
  if(!state.active||state.finished)return;
  const forward=Number(keys.has("w")||keys.has("arrowup"))-
    Number(keys.has("s")||keys.has("arrowdown"))-state.joystickY;
  const side=Number(keys.has("d"))-Number(keys.has("a"))+state.joystickX;
  const length=Math.hypot(forward,side)||1;
  if(forward||side){
    const speed=3.15*delta/length;
    const sin=Math.sin(state.yaw),cos=Math.cos(state.yaw);
    player.x+=(side*cos-forward*sin)*speed;
    player.z+=(side*sin+forward*cos)*speed;
    player.x=Math.max(-2.92,Math.min(2.92,player.x));
    player.z=Math.max(-11.8,Math.min(9,player.z));
    player.bob=Math.sin(time*.012)*1.8;
  }else player.bob*=.84;
}

function activatePulse() {
  if(!state.active||state.finished||performance.now()<state.pulseUntil)return;
  state.pulseUntil=performance.now()+900;
  const next=Number(signalValue.textContent||0);
  signalValue.textContent=String((next+1)%100).padStart(2,"0");
  if(state.radio)say(translations[state.language].pulse+"… algo respondió.",1800,"UNKNOWN");
}

function render(time) {
  const delta=Math.min(.05,(time-lastFrame)/1000);
  lastFrame=time;
  updateMovement(delta,time);
  scene3d.render(time,player,state);
  updateHint();
  requestAnimationFrame(render);
}

function showIntro() {
  document.querySelector("#rotate-screen").classList.add("hidden");
  titleScreen.classList.add("hidden");
  introScreen.classList.remove("hidden");
}

async function enterIntro() {
  if (state.deviceMode !== "mobile" || !state.landscape || window.innerWidth > window.innerHeight) {
    showIntro();
    return;
  }

  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    }
  } catch {
    // Some mobile browsers do not support fullscreen orientation locking.
  }
  try {
    await screen.orientation?.lock("landscape");
  } catch {
    // Fall back to the rotate-phone prompt if the browser blocks orientation locking.
  }

  if (window.innerWidth > window.innerHeight) showIntro();
  else document.querySelector("#rotate-screen").classList.remove("hidden");
}

function beginExploration(){
  document.querySelector("#arrival-cutscene").classList.add("hidden");
  introScreen.classList.add("hidden");hud.classList.remove("hidden");state.active=true;
  state.startTime=performance.now();
  const t=translations[state.language];
  const beginnings={
    es:"La entrada se cierra a tu espalda.", en:"The entrance closes behind you.",
    it:"L'ingresso si chiude alle tue spalle.", fr:"L'entrée se referme derrière toi.",
    pt:"A entrada se fecha às suas costas.", de:"Der Eingang schließt sich hinter dir.",
    ja:"入口が背後で閉まる。"
  };
  say(beginnings[state.language]||beginnings.es,3000,"LIA");
}

function playArrivalCutscene(){
  introScreen.classList.add("hidden");
  const cutscene=document.querySelector("#arrival-cutscene");
  cutscene.classList.remove("hidden");
  const sequence=translations[state.language].cutscene;
  let index=0;
  const speaker=document.querySelector("#cutscene-speaker");
  const line=document.querySelector("#cutscene-line");
  const showLine=()=>{
    if(index>=sequence.length){beginExploration();return;}
    speaker.textContent=sequence[index][0];
    line.textContent=sequence[index][1];
    say(sequence[index][1],3000,sequence[index][0]);
    index++;
    state.cutsceneTimer=window.setTimeout(showLine,3400);
  };
  showLine();
}
document.querySelector("#start-button").addEventListener("click",enterIntro);
document.querySelector("#continue-portrait").addEventListener("click",()=>{
  state.landscape=false;
  document.querySelector("#landscape-mode").checked=false;
  updateOrientationPreference();
  showIntro();
});
window.addEventListener("orientationchange",()=>{
  if(window.innerWidth>window.innerHeight&&!document.querySelector("#rotate-screen").classList.contains("hidden"))showIntro();
});
window.addEventListener("resize",()=>{
  if(window.innerWidth>window.innerHeight&&!document.querySelector("#rotate-screen").classList.contains("hidden"))showIntro();
});
document.querySelector("#enter-button").addEventListener("click",playArrivalCutscene);
document.querySelector("#skip-cutscene").addEventListener("click",()=>{
  clearTimeout(state.cutsceneTimer);
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
  beginExploration();
});
document.querySelector("#restart-button").addEventListener("click",()=>window.location.reload());
document.querySelector("#touch-interact").addEventListener("click",interact);
document.querySelector("#language-select").addEventListener("change",(event)=>setLanguage(event.target.value));
document.querySelector("#device-mode").addEventListener("change",(event)=>setDeviceMode(event.target.value));
document.querySelector("#landscape-mode").addEventListener("change",updateOrientationPreference);
document.querySelector("#touch-pulse").addEventListener("click",activatePulse);
document.querySelector("#voice-toggle").addEventListener("click",(event)=>{
  state.voice=!state.voice;
  event.currentTarget.setAttribute("aria-pressed",String(state.voice));
  if(!state.voice&&"speechSynthesis" in window)window.speechSynthesis.cancel();
  const t=translations[state.language];
  document.querySelector("#voice-label").textContent=state.voice?t.voiceOn:t.voiceOff;
});
document.querySelector("#subtitles-toggle").addEventListener("click",(event)=>{
  state.subtitles=!state.subtitles;
  event.currentTarget.setAttribute("aria-pressed",String(state.subtitles));
  if(!state.subtitles)subtitle.classList.remove("visible");
  else if(subtitle.textContent)subtitle.classList.add("visible");
});

let savedLanguage="es";
let savedDevice="";
let savedLandscape="true";
try{
  savedLanguage=localStorage.getItem("nimbo-language")||"es";
  savedDevice=localStorage.getItem("nimbo-device-mode")||"";
  savedLandscape=localStorage.getItem("nimbo-landscape")||"true";
}catch(_){}
if(translations[savedLanguage])document.querySelector("#language-select").value=savedLanguage;
const defaultDevice=savedDevice||(matchMedia("(pointer: coarse)").matches?"mobile":"pc");
document.querySelector("#landscape-mode").checked=savedLandscape!=="false";
setDeviceMode(defaultDevice,false);
state.landscape=document.querySelector("#landscape-mode").checked;
setLanguage(savedLanguage);

window.addEventListener("keydown",event=>{
  const key=event.key.toLowerCase();
  if(!state.active)return;
  if(["w","a","s","d","f","arrowup","arrowdown","arrowleft","arrowright"," "].includes(key))event.preventDefault();
  if(key==="e"||key===" ")interact();
  else if(key==="f")activatePulse();
  else keys.add(key);
});
window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));
window.addEventListener("blur",()=>keys.clear());

canvas.addEventListener("pointerdown",event=>{
  if(!state.active||event.target!==canvas)return;
  state.dragging=true;state.lastX=event.clientX;state.lastY=event.clientY;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove",event=>{
  if(!state.active||!state.dragging)return;
  const dx=event.clientX-state.lastX,dy=event.clientY-state.lastY;
  state.lastX=event.clientX;state.lastY=event.clientY;
  state.yaw-=dx*.0032;state.pitch=Math.max(-.55,Math.min(.55,state.pitch-dy*.0025));
});
canvas.addEventListener("pointerup",()=>state.dragging=false);
canvas.addEventListener("pointercancel",()=>state.dragging=false);

const joystickBase=document.querySelector("#joystick-base");
const joystickThumb=document.querySelector("#joystick-thumb");
let joystickPointer=null;
function moveJoystick(event) {
  const rect=joystickBase.getBoundingClientRect();
  const maxRadius=rect.width*.31;
  const dx=event.clientX-(rect.left+rect.width/2);
  const dy=event.clientY-(rect.top+rect.height/2);
  const length=Math.hypot(dx,dy);
  const scale=length>maxRadius?maxRadius/length:1;
  const x=dx*scale,y=dy*scale;
  state.joystickX=x/maxRadius;
  state.joystickY=y/maxRadius;
  joystickThumb.style.transform=`translate(${x}px, ${y}px)`;
}
function releaseJoystick(event) {
  if(event.pointerId!==joystickPointer)return;
  joystickPointer=null;
  state.joystickX=0;
  state.joystickY=0;
  joystickThumb.style.transform="";
}
joystickBase.addEventListener("pointerdown",event=>{
  event.preventDefault();
  joystickPointer=event.pointerId;
  joystickBase.setPointerCapture(event.pointerId);
  moveJoystick(event);
});
joystickBase.addEventListener("pointermove",event=>{
  if(event.pointerId===joystickPointer)moveJoystick(event);
});
joystickBase.addEventListener("pointerup",releaseJoystick);
joystickBase.addEventListener("pointercancel",releaseJoystick);

requestAnimationFrame(render);
