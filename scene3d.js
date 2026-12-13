const vertexShader = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;
uniform mat4 uViewProjection;
uniform mat4 uModel;
uniform mat3 uNormalMatrix;
varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vec4 world = uModel * vec4(aPosition, 1.0);
  vWorldPosition = world.xyz;
  vNormal = normalize(uNormalMatrix * aNormal);
  vUv = aUv;
  gl_Position = uViewProjection * world;
}`;

const fragmentShader = `
precision mediump float;
uniform vec3 uColor;
uniform vec3 uCameraPosition;
uniform vec3 uLightPositions[5];
uniform vec3 uLightColors[5];
uniform float uLightStrengths[5];
uniform float uTime;
uniform float uUseGrime;
uniform sampler2D uGrime;
varying vec3 vWorldPosition;
varying vec3 vNormal;
varying vec2 vUv;
void main() {
  vec3 n = normalize(vNormal);
  vec3 viewDirection = normalize(uCameraPosition - vWorldPosition);
  float light = 0.22;
  vec3 specular = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    vec3 delta = uLightPositions[i] - vWorldPosition;
    float distanceToLight = length(delta);
    vec3 direction = normalize(delta);
    float attenuation = uLightStrengths[i] / (1.0 + distanceToLight * distanceToLight * 0.2);
    float diffuse = max(dot(n, direction), 0.0);
    light += diffuse * attenuation;
    vec3 halfDirection = normalize(direction + viewDirection);
    specular += uLightColors[i] * pow(max(dot(n, halfDirection), 0.0), 26.0) * attenuation * 0.17;
  }
  float grain = texture2D(uGrime, vUv * 2.0).r;
  vec3 albedo = uColor * mix(1.0, 0.72 + grain * 0.48, uUseGrime);
  vec3 rawLight = albedo * light + specular;
  vec3 lit = rawLight / (vec3(1.0) + rawLight);
  float distanceToCamera = length(uCameraPosition - vWorldPosition);
  float fog = smoothstep(24.0, 70.0, distanceToCamera);
  vec3 fogColor = vec3(0.045, 0.065, 0.082);
  float pulse = 0.5 + 0.5 * sin(uTime * 0.0007);
  fogColor += vec3(0.018, 0.014, 0.036) * pulse;
  vec3 outputColor = mix(lit, fogColor, fog);
  gl_FragColor = vec4(pow(max(outputColor, vec3(0.0)), vec3(1.0 / 2.2)), 1.0);
}`;

function shader(gl, type, source) {
  const result = gl.createShader(type);
  gl.shaderSource(result, source);
  gl.compileShader(result);
  if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(result);
    gl.deleteShader(result);
    throw new Error(`WebGL shader compilation failed: ${error}`);
  }
  return result;
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      out[column * 4 + row] =
        a[row] * b[column * 4] +
        a[4 + row] * b[column * 4 + 1] +
        a[8 + row] * b[column * 4 + 2] +
        a[12 + row] * b[column * 4 + 3];
    }
  }
  return out;
}

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0
  ]);
}

function lookAt(eye, target) {
  const z = normalize([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]]);
  const x = normalize(cross([0, 1, 0], z));
  const y = cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
  ]);
}

function normalize(v) {
  const length = Math.hypot(...v) || 1;
  return v.map(value => value / length);
}
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }

function makeCube() {
  const faces = [
    { n:[0,0,1], p:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]] },
    { n:[0,0,-1], p:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]] },
    { n:[1,0,0], p:[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]] },
    { n:[-1,0,0], p:[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]] },
    { n:[0,1,0], p:[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]] },
    { n:[0,-1,0], p:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]] }
  ];
  const positions = [], normals = [], uvs = [];
  for (const face of faces) {
    for (const index of [0,1,2,0,2,3]) {
      positions.push(...face.p[index]);
      normals.push(...face.n);
      uvs.push(index === 0 || index === 3 ? 0 : 1, index < 2 ? 0 : 1);
    }
  }
  return { positions: new Float32Array(positions), normals: new Float32Array(normals), uvs: new Float32Array(uvs) };
}

function createGrime(gl) {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const noise = Math.floor(105 + Math.random() * 120);
    pixels[i * 4] = noise;
    pixels[i * 4 + 1] = noise;
    pixels[i * 4 + 2] = noise;
    pixels[i * 4 + 3] = 255;
  }
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return texture;
}

export function createScene3D(canvas) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL is unavailable on this device.");
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, vertexShader));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, fragmentShader));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`WebGL program linking failed: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);

  const cube = makeCube();
  const buffers = {};
  for (const [name, values, size] of [["position",cube.positions,3],["normal",cube.normals,3],["uv",cube.uvs,2]]) {
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
    const location=gl.getAttribLocation(program,`a${name[0].toUpperCase()}${name.slice(1)}`);
    gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,size,gl.FLOAT,false,0,0);
    buffers[name]=buffer;
  }
  const u = Object.fromEntries([
    "uViewProjection","uModel","uNormalMatrix","uColor","uCameraPosition",
    "uLightPositions[0]","uLightColors[0]","uLightStrengths[0]","uTime","uUseGrime","uGrime"
  ].map(name=>[name,gl.getUniformLocation(program,name)]));
  const grime=createGrime(gl);
  gl.uniform1i(u.uGrime,0);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);

  const objects=[];
  const box=(x,y,z,w,h,d,color,options={})=>objects.push({
    x,y,z,w,h,d,color,rotation:options.rotation||0,grime:options.grime?1:0,
    emissive:options.emissive||false,visible:options.visible!==false
  });
  const wall="#38434a", wallDark="#1b2429", floor="#37342d", metal="#30383a", rust="#59483a";

  // Enclosed maintenance corridor, built from lit, perspective-correct 3D geometry.
  box(0,-.18,-.2,7,.36,26,floor,{grime:true});
  box(-3.62,2.4,-.2,.24,5.2,26,wall,{grime:true});
  box(3.62,2.4,-.2,.24,5.2,26,wall,{grime:true});
  box(0,5.04,-.2,7,.22,26,wallDark);
  box(0,2.4,-13.1,7,5.2,.3,wallDark);
  for(let z=8;z>-13;z-=3.2){
    box(-3.48,2.4,z,.05,4.7,.065,"#202a2e");
    box(3.48,2.4,z,.05,4.7,.065,"#202a2e");
    box(0,4.78,z,6.85,.13,.22,"#202628");
  }
  box(-3.25,4.5,-1, .14,.14,24,"#4b5657",{grime:true});
  box(3.25,4.52,-2,.2,.2,22,"#655343",{grime:true});
  box(-2.2,4.84,4.5,2.5,.07,.07,"#655343");
  const lampLocations=[4.5,0,-4.5,-9];
  for(const z of lampLocations){
    box(0,4.78,z,1.42,.12,.43,"#1a2021");
    box(0,4.69,z,1.07,.035,.23,"#b2c8c0",{emissive:true});
    box(0,2.5,z,1.07,4.35,.025,"#668d96",{emissive:true});
  }

  // Workshop table and ceramic fuse.
  box(-2.38,.95,3.2,1.65,.16,.92,rust,{grime:true});
  for(const x of [-3.06,-1.7])for(const z of [2.89,3.51])box(x,.45,z,.1,.9,.1,metal);
  box(-2.68,1.02,3.3,.52,.045,.4,"#9d8764");
  box(-2.12,1.2,3.08,.42,.13,.15,"#ded5b9",{visible:false,emissive:true});

  // Breaker on the right wall with an animated lever.
  box(3.43,2.08,-1.4,.16,1.36,.98,metal);
  box(3.31,2.08,-1.4,.08,1.1,.72,"#61746f");
  box(3.23,1.94,-1.4,.12,.44,.12,rust,{rotation:-.5});
  box(3.22,2.48,-1.4,.08,.1,.12,"#d17b55",{emissive:true});

  // Analog radio, tuner and aerial.
  box(-2.52,.88,-4.4,1.48,.16,.83,metal);
  box(-3.09,.45,-4.4,.1,.86,.1,rust);
  box(-1.95,.45,-4.4,.1,.86,.1,rust);
  box(-2.52,1.25,-4.4,.85,.52,.48,"#61746f",{grime:true});
  box(-2.73,1.25,-4.13,.33,.26,.035,"#1a2222");
  for(let i=0;i<5;i++)box(-2.85+i*.055,1.25,-4.105,.018,.2,.018,"#8a806b");
  box(-2.28,1.26,-4.12,.16,.16,.06,"#d09a61",{emissive:true});
  box(-2.22,1.74,-4.46,.035,.9,.035,"#86816f",{rotation:.18});

  // Original sealed door, lit by a cold rim and a warning lamp.
  box(-1.34,2.24,-12.79,.22,4.5,.42,metal);
  box(1.34,2.24,-12.79,.22,4.5,.42,metal);
  box(0,4.36,-12.79,2.78,.27,.42,metal);
  box(0,2.08,-12.66,2.44,4.16,.18,"#58645c",{grime:true});
  box(0,3.1,-12.54,.48,.86,.06,"#1c2426");
  box(0,3.1,-12.5,.3,.62,.025,"#9c5e48",{emissive:true});
  box(1.03,1.55,-12.52,.07,.42,.11,"#bb925e");
  box(-1.27,2.1,-12.53,.045,4.1,.05,"#bd5a91",{emissive:true});
  box(1.27,2.1,-12.53,.045,4.1,.05,"#5da3ce",{emissive:true});

  const creature=[];
  // A new silhouette: the Cable Warden, a long-limbed maintenance automaton.
  const addCreaturePart=(x,y,z,w,h,d,color,rotation=0)=>creature.push({x,y,z,w,h,d,color,rotation});
  addCreaturePart(.25,1.55,-10.65,.62,1.7,.42,"#29343b");
  addCreaturePart(.25,2.75,-10.65,.57,.62,.5,"#303a3d");
  addCreaturePart(.12,2.83,-10.37,.13,.075,.025,"#d6755c");
  addCreaturePart(.38,2.83,-10.37,.13,.075,.025,"#d6755c");
  addCreaturePart(-.36,1.72,-10.64,.18,2.05,.2,"#222d32",-.16);
  addCreaturePart(.86,1.72,-10.64,.18,2.05,.2,"#222d32",.16);
  addCreaturePart(.02,.38,-10.66,.22,.85,.24,"#242b2c",-.08);
  addCreaturePart(.48,.38,-10.66,.22,.85,.24,"#242b2c",.08);

  const lights=lampLocations.map((z,index)=>({
    position:[0,4.4,z],
    color:index===2?[.48,.24,.68]:[.52,.68,.72],
    strength:index===2?3.8:4.6,
    phase:index*2.7
  }));
  lights.push({position:[-2.2,2.6,-4.5],color:[.75,.43,.24],strength:4.2,phase:2});
  lights.push({position:[0,2.5,-11],color:[.58,.18,.18],strength:2.4,phase:4});

  function resize() {
    const rect=canvas.getBoundingClientRect();
    const pixelRatio=Math.min(window.devicePixelRatio||1,1.6);
    canvas.width=Math.max(1,Math.floor(rect.width*pixelRatio));
    canvas.height=Math.max(1,Math.floor(rect.height*pixelRatio));
    gl.viewport(0,0,canvas.width,canvas.height);
  }

  function modelMatrix(object) {
    const c=Math.cos(object.rotation||0),s=Math.sin(object.rotation||0);
    const [x,y,z]=[object.x,object.y,object.z];
    const [w,h,d]=[object.w/2,object.h/2,object.d/2];
    return new Float32Array([
      c*w,0,-s*w,0, 0,h,0,0, s*d,0,c*d,0, x,y,z,1
    ]);
  }

  function render(time,player,state) {
    const yaw=state.yaw;
    const pitch=state.pitch;
    const eye=[player.x,player.eye+player.bob*.004,player.z];
    const direction=[-Math.sin(yaw)*Math.cos(pitch),Math.sin(-pitch),-Math.cos(yaw)*Math.cos(pitch)];
    const target=[eye[0]+direction[0],eye[1]+direction[1],eye[2]+direction[2]];
    const view=lookAt(eye,target);
    const projection=perspective(76,canvas.width/canvas.height,.08,70);
    gl.clearColor(.025,.038,.05,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(u.uViewProjection,false,mat4Multiply(projection,view));
    gl.uniform3fv(u.uCameraPosition,eye);
    gl.uniform1f(u.uTime,time);
    const lightPositions=new Float32Array(15),lightColors=new Float32Array(15),lightStrengths=new Float32Array(5);
    for(let i=0;i<5;i++){
      const item=lights[i];
      lightPositions.set(item.position,i*3);
      const flicker=Math.sin(time*.009+item.phase)>0.985?.16:(state.power?1.18:.82);
      const pulseBoost=state.pulseUntil>time?2.8:1;
      lightStrengths[i]=item.strength*flicker*pulseBoost;
      lightColors.set(item.color,i*3);
    }
    gl.uniform3fv(u["uLightPositions[0]"],lightPositions);
    gl.uniform3fv(u["uLightColors[0]"],lightColors);
    gl.uniform1fv(u["uLightStrengths[0]"],lightStrengths);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,grime);
    const draw=(object)=>{
      if(object.visible===false)return;
      gl.uniformMatrix4fv(u.uModel,false,modelMatrix(object));
      const c=object.color;
      gl.uniform3f(u.uColor,parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255);
      gl.uniform1f(u.uUseGrime,object.grime||0);
      const angle=object.rotation||0;
      gl.uniformMatrix3fv(u.uNormalMatrix,false,new Float32Array([Math.cos(angle),0,-Math.sin(angle),0,1,0,Math.sin(angle),0,Math.cos(angle)]));
      gl.drawArrays(gl.TRIANGLES,0,36);
    };
    for(const object of objects)draw(object);
    if(!state.fuse)draw({x:-2.12,y:1.2,z:3.08,w:.42,h:.13,d:.15,color:"#ded5b9",emissive:true});
    if(state.radio)draw({x:0,y:2.08,z:-10.65,w:.62,h:1.7,d:.42,color:"#29343b",grime:true});
    if(state.finished){
      for(const part of creature)draw({...part,y:part.y+Math.min(.2,Math.max(0,(time-state.finishTime)*.00008))});
    }
  }
  resize();
  return {resize,render};
}
