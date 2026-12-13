const canvas = document.querySelector("#scene");
const ctx = canvas.getContext("2d", { alpha: false });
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
  lookingAt: "", subtitleTimer: 0, doorOpen: 0, startTime: performance.now()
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

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, matchMedia("(max-width: 700px)").matches ? 1.5 : 1.8);
  viewWidth = rect.width;
  viewHeight = rect.height;
  canvas.width = Math.round(viewWidth * dpr);
  canvas.height = Math.round(viewHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize);
resize();

function say(text, duration = 3600) {
  subtitle.textContent = text;
  subtitle.classList.add("visible");
  clearTimeout(state.subtitleTimer);
  state.subtitleTimer = window.setTimeout(() => subtitle.classList.remove("visible"), duration);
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
  const messages={
    fuse:state.fuse?"FUSIBLE RECOGIDO":"[ E ] RECOGER FUSIBLE",
    breaker:state.power?"CORRIENTE RESTAURADA":state.fuse?"[ E ] INSTALAR FUSIBLE":"FALTA UN FUSIBLE",
    radio:state.radio?"SEÑAL SINTONIZADA":state.power?"[ E ] SINTONIZAR RADIO":"SIN CORRIENTE",
    door:state.radio?"[ E ] ABRIR LA PUERTA":"LA PUERTA ESTÁ SELLADA"
  };
  hint.textContent=messages[state.lookingAt]||"";
}

function interact() {
  if(!state.active||state.finished) return;
  updateHint();
  const id=state.lookingAt;
  if(!id){say("No alcanzas a distinguir nada en la penumbra.",1800);return;}
  if(id==="fuse"){
    if(state.fuse)return say("La mesa está vacía.",1600);
    state.fuse=true;objective("Instala el fusible en el panel eléctrico.");
    say("Un fusible de cerámica. Alguien lo dejó aquí hace muy poco.");return;
  }
  if(id==="breaker"){
    if(!state.fuse)return say("El panel necesita un fusible. Busca en la mesa de mantenimiento.");
    state.power=true;objective("Busca una señal en la radio del taller.");
    say("La fábrica despierta. Desde el taller, una radio comienza a respirar.");return;
  }
  if(id==="radio"){
    if(!state.power)return say("La radio no tiene corriente.",1700);
    if(state.radio)return say("Entre la estática, la voz vuelve a decir tu nombre.",2100);
    state.frequency++;
    signalValue.textContent=String(Math.min(state.frequency,4)).padStart(2,"0");
    const lines=["…canal cuatro… ¿hay alguien ahí?","…no respondas si escuchas tu propia voz…","…Lía, el protocolo dice que estoy sola…"];
    if(state.frequency<4)return say(lines[state.frequency-1]||"La estática sube de tono.",2400);
    state.radio=true;objective("La señal viene de la puerta sellada.");
    say("La señal se fija. Al otro lado de la puerta, alguien golpea tres veces.");return;
  }
  if(id==="door"){
    if(!state.radio)return say("La puerta no cede. La señal parece venir de detrás.");
    state.finished=true;objective("La puerta está abierta. Algo ha respondido.");
    hint.textContent="";say("Tres golpes desde el otro lado. La puerta comienza a abrirse.",4100);
    window.setTimeout(()=>{endingScreen.classList.remove("hidden");},5400);
  }
}

function updateMovement(delta,time) {
  if(!state.active||state.finished)return;
  const forward=Number(keys.has("w")||keys.has("arrowup")||keys.has("touch-forward"))-
    Number(keys.has("s")||keys.has("arrowdown")||keys.has("touch-back"));
  const side=Number(keys.has("d")||keys.has("touch-right"))-
    Number(keys.has("a")||keys.has("touch-left"));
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

function render(time) {
  const delta=Math.min(.05,(time-lastFrame)/1000);
  lastFrame=time;
  updateMovement(delta,time);
  ctx.fillStyle="#080d12";
  ctx.fillRect(0,0,viewWidth,viewHeight);
  floorPlan();

  pipe(-3.28,4.48,9,-12,"#4b5657",3);
  pipe(3.27,4.54,9,-12,"#524a40",4);
  pipe(-2.8,4.83,8,7.7,"#655343",2);
  drawWorkshop();
  drawBreaker();
  drawRadio();
  drawDoor();
  drawFigure();
  drawAtmosphere(time);
  updateHint();
  requestAnimationFrame(render);
}

function enterIntro(){titleScreen.classList.add("hidden");introScreen.classList.remove("hidden");}
function beginExploration(){
  introScreen.classList.add("hidden");hud.classList.remove("hidden");state.active=true;
  state.startTime=performance.now();say("La entrada se cierra a tu espalda.",3000);
}
document.querySelector("#start-button").addEventListener("click",enterIntro);
document.querySelector("#enter-button").addEventListener("click",beginExploration);
document.querySelector("#restart-button").addEventListener("click",()=>window.location.reload());
document.querySelector("#touch-interact").addEventListener("click",interact);

window.addEventListener("keydown",event=>{
  const key=event.key.toLowerCase();
  if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," "].includes(key))event.preventDefault();
  if(!state.active)return;
  if(key==="e"||key===" ")interact();else keys.add(key);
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

for(const button of document.querySelectorAll("[data-move]")){
  const direction=button.dataset.move;
  const down=event=>{event.preventDefault();keys.add(`touch-${direction}`);};
  const up=event=>{event.preventDefault();keys.delete(`touch-${direction}`);};
  button.addEventListener("pointerdown",down);
  button.addEventListener("pointerup",up);
  button.addEventListener("pointercancel",up);
  button.addEventListener("pointerleave",up);
}

requestAnimationFrame(render);
