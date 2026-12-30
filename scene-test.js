// 3D-сцена «Как ложится покрытие». Тестовая версия: тележка и струя крошки по фото, крупнее к натуре.
// T — положение истории: 0 первый экран, 1 основание, 2 грунтовка, 3 укладка, 4 горячий вал, 5 разрез, 6 цвет.
import * as T3 from './three.lib.js';

const L = 6, W = 2.4;                       // половина длины и ширины полосы
const K = 7.14;                             // единиц сцены в метре
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
// дорожка ключей [[T, значение], …]
const track = (t, keys) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [a, x] = keys[i - 1], [b, y] = keys[i];
    return mix(x, y, ss(a, b, t));
  }
  return keys[keys.length - 1][1];
};

export function createScene(canvas, { logo, calm, onFrame }) {
  const phone = () => innerWidth < 760;
  const small = phone();
  const renderer = new T3.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75));
  renderer.toneMapping = T3.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T3.PCFShadowMap;
  renderer.toneMappingExposure = 0.98;
  const scene = new T3.Scene();
  const camera = new T3.PerspectiveCamera(35, 1, 0.1, 120);
  const pm = new T3.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T3.RoomEnvironment(), 0.04).texture;
  pm.dispose();

  const key = new T3.DirectionalLight('#fff0de', 2.6);
  key.position.set(-5, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 26 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025; key.shadow.radius = 4;
  const hemi = new T3.HemisphereLight('#e8f1f5', '#5a4a40', 0.9);
  const rim = new T3.DirectionalLight('#e4ecf6', 0.35);
  rim.position.set(6, 4, -8);
  const fill = new T3.DirectionalLight('#ffe6cf', 0.8);      // подсветка стороны, где сыплется
  fill.position.set(-9, 2.4, 3);
  scene.add(key, hemi, rim, fill);

  const std = (color, o = {}) => new T3.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
  const mesh = (g, m, x = 0, y = 0, z = 0, shadow = true) => {
    const o = new T3.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; return o;
  };
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  // стержень между двумя точками
  const rod = (a, b, r, m) => {
    const A = new T3.Vector3(...a), B = new T3.Vector3(...b), d = B.clone().sub(A);
    const o = mesh(new T3.CylinderGeometry(r, r, d.length(), 10), m);
    o.position.copy(A).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), d.normalize());
    return o;
  };

  // ---------- крошка: каждая гранула считается на видеокарте ----------
  const U = {
    uFront: { value: -8 }, uRoll: { value: -8 }, uPaint: { value: -8 }, uSize: { value: small ? 0.05 : 0.036 }, uCart: { value: new T3.Vector2(99, 0) },
    uPress: { value: new T3.Vector3(0, 0, 0) }, uRing: { value: new T3.Vector3(0, 0, 9) },
    uA0: { value: new T3.Color('#b5402a') }, uA1: { value: new T3.Color('#b5402a') },
    uB0: { value: new T3.Color('#1c6b50') }, uB1: { value: new T3.Color('#1c6b50') }, uWave: { value: 20 },
  };
  const pos = [], ran = [], step = small ? 0.072 : 0.049;
  const add = (x, y, z) => { pos.push(x, y, z); ran.push(rnd(), rnd(), rnd(), rnd()); };
  for (let x = -L; x <= L; x += step) for (let z = -W; z <= W; z += step)
    add(x + (rnd() - 0.5) * step, 0.265 + rnd() * 0.035, z + (rnd() - 0.5) * step);
  for (const y of [0.012, 0.056, 0.1, 0.144, 0.188]) {
    for (let x = -L; x <= L; x += step) for (const z of [-W, W]) add(x + (rnd() - 0.5) * step, y + rnd() * 0.05, z);
    for (let z = -W; z <= W; z += step) for (const x of [-L, L]) add(x, y + rnd() * 0.05, z + (rnd() - 0.5) * step);
  }
  const chip = new T3.IcosahedronGeometry(1, 0);
  const gg = new T3.InstancedBufferGeometry();
  gg.setAttribute('position', chip.attributes.position);
  gg.setAttribute('normal', chip.attributes.normal);
  gg.setAttribute('aPos', new T3.InstancedBufferAttribute(new Float32Array(pos), 3));
  gg.setAttribute('aRnd', new T3.InstancedBufferAttribute(new Float32Array(ran), 4));
  gg.instanceCount = pos.length / 3;

  const gm = std('#ffffff', { roughness: 0.55, flatShading: true });
  gm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aPos; attribute vec4 aRnd;
      uniform float uFront,uRoll,uPaint,uSize,uWave; uniform vec2 uCart; uniform vec3 uPress,uRing,uA0,uA1,uB0,uB1;
      varying vec3 vC; varying vec2 vG;
      mat3 rotM(vec3 a,float t){a=normalize(a);float s=sin(t),c=cos(t),o=1.-c;
        return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}`)
      .replace('#include <beginnormal_vertex>', `
      float gd=uFront-aPos.x-(aRnd.x-.5)*.55;
      float laid=clamp(gd/1.15,0.,1.); laid*=laid;
      float born=step(0.,gd);
      float rolled=smoothstep(0.,.35,uRoll-aPos.x+(aRnd.y-.5)*.12);
      mat3 gR=rotM(aRnd.xyz-.5+.001,aRnd.w*6.283+(1.-laid)*7.);
      vec3 objectNormal=gR*normal;`)
      .replace('#include <begin_vertex>', `
      float jit=.62+.76*fract(sin(dot(position,vec3(12.9898,78.233,37.719))+aRnd.x*91.7)*43758.5453);
      vec3 gl=gR*(position*jit*uSize*born*vec3(.85+aRnd.x*.5,.62+aRnd.y*.45,.85+aRnd.z*.45));
      gl.y*=mix(1.,.62,rolled);
      vec3 c=aPos;
      float top=step(.24,aPos.y);
      c.y+=(1.-rolled)*top*(aRnd.y*.17+.05*sin(aPos.x*2.7+aPos.z*1.9)+.04);
      c.y+=(1.-laid)*.16; c.x+=(1.-laid)*(.04+aRnd.z*.06);
      vec2 pd=c.xz-uPress.xy; float pg=exp(-dot(pd,pd)/.42)*uPress.z;
      c.y+=pg*top*(aRnd.y-.45)*.14; c.xz+=pd*pg*.14*aRnd.x;
      float rd=distance(c.xz,uRing.xy)-uRing.z*5.;
      c.y+=top*sin(rd*4.5)*exp(-rd*rd*1.4)*exp(-uRing.z*2.4)*.2;
      vec3 transformed=gl+c;
      vG=aPos.xz+gl.xz;
      float ew=length(vec2(abs(aPos.x)-5.5,aPos.z));
      float fig=max(step(length(aPos.xz),1.32),step(ew,1.6)*step(abs(aPos.x),5.5))*step(aPos.x,uPaint)*top;
      float wv=step(length(aPos.xz)+aRnd.z*.5,uWave);
      float tone=.62+.66*aRnd.w*aRnd.w+step(.975,aRnd.x)*.9-step(.95,aRnd.y)*.3;
      float ao=1.-uCart.y*.42*smoothstep(1.9,.5,abs(c.x-uCart.x-.1))*smoothstep(2.75,2.3,abs(c.z));
      vC=mix(mix(uA0,uA1,wv),mix(uB0,uB1,wv),fig)*tone*ao*(1.-.42*clamp(pg,0.,1.))*(.86+.3*clamp(gl.y/uSize,-.5,.5));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vC; varying vec2 vG; uniform float uPaint;
      float ln(float d){return 1.-smoothstep(.04,.052,abs(d));}`)
      .replace('#include <color_fragment>', `
      vec2 g=vG, q=abs(g);
      float inb=step(q.x,5.55)*step(q.y,2.05);
      float k=max(ln(length(g)-1.32),ln(g.x));
      k=max(k,ln(length(vec2(q.x-5.5,g.y))-1.6)*step(q.x,5.5));
      k=max(k,max(ln(q.x-5.5),ln(q.y-2.)));
      k*=inb*step(g.x,uPaint);
      diffuseColor.rgb=mix(vC,vec3(.93)*(.8+.2*length(vC)),k);`);
  };
  const crumb = new T3.Group();
  const granules = new T3.Mesh(gg, gm);
  granules.frustumCulled = false; granules.receiveShadow = true;
  const core = mesh(new T3.BoxGeometry(1, 0.25, W * 2 - 0.06), std('#5c1f14', { roughness: 1 }), 0, 0.125, 0);
  crumb.add(granules, core);

  // ---------- основание ----------
  const noiseTex = (base, spots, w = 1024, h = 420) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const r = 60 + rnd() * 160, X = rnd() * w, Y = rnd() * h, g = x.createRadialGradient(X, Y, 0, X, Y, r);
      const v = rnd() > 0.5 ? '255,255,255' : '40,40,40'; g.addColorStop(0, `rgba(${v},.10)`); g.addColorStop(1, `rgba(${v},0)`); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    for (let i = 0; i < spots; i++) { x.fillStyle = `rgba(${rnd() > 0.55 ? '255,255,255' : '30,30,30'},${rnd() * 0.28})`; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const concrete = mesh(new T3.BoxGeometry(L * 2, 0.42, W * 2), std('#ffffff', { map: noiseTex('#a2a4a1', 14000), roughness: 0.93 }), 0, -0.21, 0);

  const primU = { uPrim: { value: 0 } };
  const pmat = std('#7a5426', { roughness: 0.07, transparent: true, opacity: 0.66, envMapIntensity: 2.2 });
  pmat.onBeforeCompile = (s) => {
    s.uniforms.uPrim = primU.uPrim;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=vec2(position.x,-position.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP; uniform float uPrim;')
      .replace('#include <color_fragment>', `
        float zz=vP.y+sin(vP.x*3.)*.05+sin(vP.x*11.)*.02;
        float ln=clamp(floor((zz+2.4)/1.6),0.,2.), f=uPrim-ln;
        float xx=mod(ln,2.)<.5?vP.x+6.:6.-vP.x;
        if(f<=0.||xx>f*12.+sin(vP.y*9.)*.08) discard;
        diffuseColor.rgb*=.9+.12*sin(vP.x*1.7+vP.y*5.);`);
  };
  const primer = new T3.Mesh(new T3.PlaneGeometry(L * 2, W * 2), pmat);
  primer.rotation.x = -Math.PI / 2; primer.receiveShadow = true;

  const steel = std('#6d5a4a', { metalness: 0.55, roughness: 0.55 });
  const grid = new T3.Group();
  for (let x = -5.8; x <= 5.81; x += 0.58) grid.add(rod([x, 0, -2.3], [x, 0, 2.3], 0.026, steel));
  for (let z = -2.3; z <= 2.31; z += 0.575) grid.add(rod([-5.9, 0.04, z], [5.9, 0.04, z], 0.026, steel));

  const gravel = new T3.Group();
  gravel.add(mesh(new T3.BoxGeometry(L * 2 - 0.1, 0.38, W * 2 - 0.1), std('#69625a', { roughness: 1 }), 0, -0.64, 0));
  const stones = new T3.InstancedMesh(chip, std('#ffffff', { roughness: 0.95 }), small ? 1100 : 2300);
  { const o = new T3.Object3D(), col = new T3.Color();
    for (let i = 0; i < stones.count; i++) {
      const side = i % 5 === 0, end = i % 13 === 0;
      const x = end ? (rnd() > 0.5 ? L : -L) : (rnd() - 0.5) * 12, z = side && !end ? (rnd() > 0.5 ? W : -W) : (rnd() - 0.5) * 4.8;
      o.position.set(x, side || end ? -0.8 + rnd() * 0.32 : -0.46, z);
      o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); const s = 0.055 + rnd() * 0.075; o.scale.set(s * 1.3, s, s);
      o.updateMatrix(); stones.setMatrixAt(i, o.matrix);
      stones.setColorAt(i, col.setHSL(0.08, 0.06, 0.4 + rnd() * 0.32));
    } }
  stones.receiveShadow = stones.castShadow = true;
  gravel.add(stones);

  // ---------- тележка: размеры как у настоящей (в метрах, переведены в единицы сцены) ----------
  const tex = (w, h, draw, srgb = true) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T3.CanvasTexture(c); if (srgb) t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const blotches = (x, w, h, tones, n, r0, r1) => {
    for (let i = 0; i < n; i++) { const X = rnd() * w, Y = rnd() * h, r = r0 + rnd() * (r1 - r0), g = x.createRadialGradient(X, Y, 0, X, Y, r), c = tones[(rnd() * tones.length) | 0];
      g.addColorStop(0, c + 'aa'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); }
  };
  const black = std('#47494e', { roughness: 0.56, metalness: 0.32, envMapIntensity: 1.6,
    roughnessMap: tex(512, 512, (x, w, h) => { x.fillStyle = '#8c8c8c'; x.fillRect(0, 0, w, h); blotches(x, w, h, ['#5a5a5a', '#d0d0d0', '#8c8c8c'], 260, 8, 60); }, false) });
  black.roughnessMap.wrapS = black.roughnessMap.wrapT = T3.RepeatWrapping; black.roughnessMap.repeat.set(0.35, 0.35);
  const rustMap = tex(256, 256, (x, w, h) => { x.fillStyle = '#7a4634'; x.fillRect(0, 0, w, h); blotches(x, w, h, ['#3b241c', '#9a624a', '#5c3426'], 420, 3, 22); });
  rustMap.wrapS = rustMap.wrapT = T3.RepeatWrapping; rustMap.repeat.set(1, 4);
  const rust = std('#ffffff', { map: rustMap, roughness: 0.42, metalness: 0.7, envMapIntensity: 1.3 });
  const bolt = std('#c9cbd0', { roughness: 0.28, metalness: 1, envMapIntensity: 1.4 });
  const P = (x, y, z) => [x * K, z * K, -y * K];                  // x — ход тележки, y — ширина, z — высота
  const WC = 0.35, ZB = 0.022, ZT = 0.305, XB0 = -0.135, XB1 = 0.12, XT0 = -0.215, XT1 = 0.2, TH = 0.006, BV = 0.0022;
  // профиль в плоскости «ход–высота», вытянутый по ширине, с мягкой кромкой
  const prism = (pts, y0, y1, m, b = BV) => {
    const sh = new T3.Shape(); pts.forEach(([x, z], i) => sh[i ? 'lineTo' : 'moveTo'](x * K, z * K));
    const bk = b * K, g = new T3.ExtrudeGeometry(sh, { depth: (y1 - y0) * K - 2 * bk, bevelEnabled: true, bevelThickness: bk, bevelSize: bk, bevelOffset: -bk, bevelSegments: 2 });
    g.translate(0, 0, y0 * K + bk); return mesh(g, m);
  };
  const slab = (c, sx, sy, sz, m, rz = 0) => {                     // брусок со скруглёнными рёбрами
    const b = Math.min(BV, sx / 3, sz / 3, sy / 3), o = prism([[-sx / 2, -sz / 2], [sx / 2, -sz / 2], [sx / 2, sz / 2], [-sx / 2, sz / 2]], -sy / 2, sy / 2, m, b);
    o.position.set(...P(...c)); o.rotation.z = rz; return o;
  };
  const bar = (a, b, r, m) => { const o = rod(P(...a), P(...b), r * K, m); o.geometry = new T3.CylinderGeometry(r * K, r * K, o.geometry.parameters.height, 24); return o; };

  const cart = new T3.Group();
  const lean = (x0, x1) => (z) => x0 + (x1 - x0) * (z - ZB) / (ZT - ZB);
  const backX = lean(XB0, XT0), frontX = lean(XB1, XT1);
  cart.add(prism([[backX(0.118), 0.118], [backX(0.118) + TH, 0.118], [XT0 + TH, ZT], [XT0, ZT]], -WC, WC, black));   // снизу щель
  cart.add(prism([[XB1 - TH, ZB], [XB1, ZB], [XT1, ZT], [XT1 - TH, ZT]], -WC, WC, black));
  const side = [[XB0, ZB], [XB1, ZB], [XT1, ZT], [XT0, ZT]];
  cart.add(prism(side, -WC - TH, -WC, black), prism(side, WC, WC + TH, black));
  for (const s of [-1, 1]) {
    cart.add(slab([(XT0 + XT1) / 2, s * (WC + 0.017), ZT + 0.004], XT1 - XT0 + 0.012, 0.03, 0.007, black));
    cart.add(bar([0.075, s * (WC + 0.004), 0.085], [0.075, s * (WC + 0.05), 0.085], 0.011, bolt));
    cart.add(slab([0.075, s * (WC + 0.02), 0.085], 0.05, 0.018, 0.07, black));
  }
  cart.add(slab([XT0 - 0.008, 0, ZT + 0.004], 0.028, WC * 2 + 0.04, 0.007, black), slab([XT1 + 0.008, 0, ZT + 0.004], 0.028, WC * 2 + 0.04, 0.007, black));
  // регулируемая планка с барашками
  const tilt = -Math.atan2(XT0 - XB0, ZT - ZB);
  cart.add(slab([backX(0.134) - 0.008, 0, 0.134], 0.007, WC * 2 - 0.004, 0.044, black, tilt));
  for (const s of [-1, 1]) {
    const y = s * (WC - 0.055), x = backX(0.134) - 0.015;
    cart.add(bar([x, y, 0.134], [x - 0.018, y, 0.134], 0.0065, bolt));
    for (const k of [-1, 1]) { const w = slab([x - 0.017, y + k * 0.012, 0.138], 0.005, 0.017, 0.012, bolt, tilt); w.rotation.x = k * 0.5; cart.add(w); }
  }
  // лоток
  const tx = backX(0.2);
  cart.add(slab([tx - 0.07, 0.02, 0.2], 0.135, 0.235, 0.006, black), slab([tx - 0.135, 0.02, 0.211], 0.006, 0.235, 0.022, black),
    slab([tx - 0.068, 0.1345, 0.211], 0.135, 0.006, 0.022, black), slab([tx - 0.068, -0.0945, 0.211], 0.135, 0.006, 0.022, black));
  // рукоятки
  const GX = 0.98, GZ = 0.86;
  for (const s of [-1, 1]) cart.add(bar([0.075, s * (WC + 0.036), 0.085], [GX, s * (WC - 0.055), GZ], 0.0155, rust));
  cart.add(bar([GX - 0.075, -WC + 0.04, GZ - 0.064], [GX - 0.075, WC - 0.04, GZ - 0.064], 0.0135, rust), bar([GX, -WC + 0.01, GZ], [GX, WC - 0.01, GZ], 0.0155, rust));
  // логотип на боковинах
  const decalMap = tex(1024, 720, (x) => {
    x.fillStyle = '#f2c21a'; x.font = '800 104px "Sofia Sans Extra Condensed", Arial Narrow, sans-serif'; x.textAlign = 'center'; x.fillText('SHAG-VPEREDPRO.RU', 512, 120);
    x.translate(512 - 62 * 4.3, 205); x.scale(4.3, 4.3); x.fill(new Path2D(logo[0])); x.fill(new Path2D(logo[1]));
  });
  const lm = std('#ffffff', { map: decalMap, transparent: true, roughness: 0.38 });
  for (const s of [-1, 1]) {
    const d = mesh(new T3.PlaneGeometry(0.236 * K, 0.166 * K), lm, -0.012 * K, 0.178 * K, s * (WC + TH + 0.0012) * K, false);
    d.receiveShadow = true; if (s < 0) d.rotation.y = Math.PI; cart.add(d);
  }

  // ---------- смесь: в бункере, у кромки, валик на полу ----------
  const jag = new T3.IcosahedronGeometry(1, 0);
  { const p = jag.attributes.position, seen = new Map();
    for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(3)).join(); if (!seen.has(k)) seen.set(k, 0.6 + rnd() * 0.75);
      const f = seen.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.8, p.getZ(i) * f); } }
  const mixM = std('#b5402a', { roughness: 0.55, flatShading: true });
  const grains = (list) => {
    const im = new T3.InstancedMesh(jag, mixM, list.length), o = new T3.Object3D(), col = new T3.Color();
    list.forEach(([x, y, z, r], i) => {
      o.position.set(...P(x, y, z)); o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); o.scale.setScalar(r * K); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      const k = rnd(), v = rnd() > 0.975 ? 1.9 : rnd() > 0.95 ? 0.4 : 0.7 + 0.6 * k * k; im.setColorAt(i, col.setRGB(v, v, v));
    });
    im.receiveShadow = true; im.frustumCulled = false; return im;
  };
  const mound = (x, y) => 0.225 + 0.045 * Math.cos(x * 7.5) * (0.7 + 0.3 * Math.sin(y * 9 + 1)) + 0.012 * Math.sin(x * 31 + y * 17) * Math.cos(y * 23);
  { const list = [], n = small ? 2600 : 6500;
    for (let i = 0; i < n; i++) { const x = -0.182 + rnd() * 0.352, y = (rnd() - 0.5) * (WC - 0.006) * 2; list.push([x, y, mound(x, y) - rnd() * 0.004, (small ? 0.0047 : 0.0033) * (0.8 + rnd() * 0.45)]); }
    for (let i = 0; i < (small ? 500 : 1300); i++) { const z = 0.092 + rnd() * 0.034; list.push([backX(z) + 0.012 + rnd() * 0.016, (rnd() - 0.5) * (WC - 0.008) * 2, z, 0.0028 + rnd() * 0.0012]); }
    cart.add(grains(list));
    const g = new T3.PlaneGeometry(1, 1, 24, 36), p = g.attributes.position;       // дно под гранулами
    for (let i = 0; i < p.count; i++) { const x = -0.178 + (p.getX(i) + 0.5) * 0.346, y = (p.getY(i)) * (WC - 0.006) * 2; p.setXYZ(i, ...P(x, y, mound(x, y) - 0.009)); }
    g.computeVertexNormals(); const bed = mesh(g, std('#5c1f14', { roughness: 0.8, side: T3.DoubleSide })); bed.name = 'bed'; cart.add(bed); }
  const floorZ = 0.022;                                            // верх уложенного слоя относительно тележки
  const ridge = (() => { const list = [], n = small ? 1100 : 3000;
    for (let i = 0; i < n; i++) { const y = (rnd() - 0.5) * (WC - 0.008) * 2, dx = (rnd() + rnd() + rnd() - 1.5) * 0.034,
      hill = 0.01 * Math.exp(-((dx / 0.028) ** 2)) * (0.75 + 0.25 * Math.sin(y * 31) * Math.cos(y * 13));
      list.push([XB0 - 0.085 + dx, y, floorZ + rnd() * Math.max(hill, 0.001), (small ? 0.0042 : 0.003) * (0.8 + rnd() * 0.45)]); }
    return grains(list); })();
  cart.add(ridge);

  // ---------- струя: каждая гранула летит по своей дуге, считается на видеокарте ----------
  const SU = { uTime: { value: 0 }, uCol: U.uA1 };
  const stream = (() => {
    const n = small ? 950 : 2000, a = [], r = [];
    for (let i = 0; i < n;) {
      const y = (rnd() - 0.5) * (WC - 0.012) * 2, dens = 0.5 + 0.5 * Math.sin(y * 71 + 1.7 * Math.sin(y * 23));
      if (rnd() > 0.12 + 0.88 * dens * dens) continue;              // струя идёт не сплошной стеной, а прядями
      a.push(-y * K, rnd(), (0.3 + rnd() * 0.31) * (0.82 + 0.18 * Math.sin(y * 47) * Math.cos(y * 19)), rnd()); r.push(rnd(), rnd(), rnd(), rnd()); i++;
    }
    const g = new T3.InstancedBufferGeometry();
    g.setAttribute('position', chip.attributes.position); g.setAttribute('normal', chip.attributes.normal);
    g.setAttribute('aA', new T3.InstancedBufferAttribute(new Float32Array(a), 4));
    g.setAttribute('aRnd', new T3.InstancedBufferAttribute(new Float32Array(r), 4));
    g.instanceCount = n;
    const m = std('#ffffff', { roughness: 0.55, flatShading: true });
    const from = [(XB0 - 0.028) * K, 0.108 * K, floorZ * K], f = (v) => v.toFixed(4);
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, SU);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 aA, aRnd; uniform float uTime; uniform vec3 uCol; varying vec3 vC;
        mat3 rotM(vec3 a,float t){a=normalize(a);float s=sin(t),c=cos(t),o=1.-c;
          return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}`)
        .replace('#include <begin_vertex>', `
        float t=fract(aA.y+uTime/.36);
        float drop=${f(from[1] - from[2])};
        vec3 way=vec3(-aA.z,-2.*drop*t,0.), dir=normalize(way);
        float jit=.62+.76*fract(sin(dot(position,vec3(12.9898,78.233,37.719))+aRnd.x*91.7)*43758.5453);
        vec3 g=rotM(aRnd.xyz-.5+.001,aRnd.w*6.283+t*5.)*(position*jit*(.024+.018*aA.w));
        g+=dir*dot(g,dir)*(.6+2.0*t);
        vec3 transformed=g+vec3(${f(from[0])}-aA.z*t-aRnd.y*.06, ${f(from[1])}-drop*t*t+(aRnd.z-.5)*.07, aA.x+(aRnd.x-.5)*.05);
        vC=uCol*(.7+.95*aRnd.w*aRnd.w+step(.97,aRnd.x)*1.0);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb=vC;');
    };
    const o = new T3.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; return o;
  })();
  cart.add(stream);

  // ---------- брызги из-под курсора: гранулы вылетают там, где он был в момент их рождения ----------
  const LIFE = 0.55, SPN = 16, SLOT = LIFE / (SPN - 1);
  const path = Array.from({ length: SPN }, () => new T3.Vector3());    // x, z, сила
  const SP = { uTime: { value: 0 }, uSlot: { value: 0 }, uPath: { value: path }, uPaint: U.uPaint, uA: U.uA1, uB: U.uB1 };
  const spray = (() => {
    const n = small ? 260 : 560, a = [], r = [];
    for (let i = 0; i < n; i++) { a.push(rnd() * 6.283, rnd(), 0.55 + rnd() * 2.1, 0.25 + rnd() * 2.1); r.push(rnd(), rnd(), rnd(), rnd()); }
    const g = new T3.InstancedBufferGeometry();
    g.setAttribute('position', chip.attributes.position); g.setAttribute('normal', chip.attributes.normal);
    g.setAttribute('aA', new T3.InstancedBufferAttribute(new Float32Array(a), 4));
    g.setAttribute('aRnd', new T3.InstancedBufferAttribute(new Float32Array(r), 4));
    g.instanceCount = n;
    const m = std('#ffffff', { roughness: 0.75, flatShading: true });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, SP);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        attribute vec4 aA, aRnd; uniform float uTime, uSlot, uPaint; uniform vec3 uPath[16]; uniform vec3 uA, uB; varying vec3 vC;
        mat3 rotM(vec3 a,float t){a=normalize(a);float s=sin(t),c=cos(t),o=1.-c;
          return mat3(o*a.x*a.x+c,o*a.x*a.y+a.z*s,o*a.z*a.x-a.y*s, o*a.x*a.y-a.z*s,o*a.y*a.y+c,o*a.y*a.z+a.x*s, o*a.z*a.x+a.y*s,o*a.y*a.z-a.x*s,o*a.z*a.z+c);}`)
        .replace('#include <begin_vertex>', `
        float age=fract(uTime/${LIFE}+aA.y)*${LIFE}, t=age/${LIFE};
        int k=int(clamp(uSlot-floor((uTime-age)/${SLOT.toFixed(5)}),0.,15.));
        vec3 P=uPath[k];
        float on=step(aRnd.w,P.z);
        vec2 at=clamp(P.xy+vec2(cos(aA.x),sin(aA.x))*(aRnd.x*.14+aA.z*t),vec2(-5.96,-2.36),vec2(5.96,2.36));
        float up=.31+aA.w*4.*t*(1.-t)*(.45+.55*P.z);
        float jit=.62+.76*fract(sin(dot(position,vec3(12.9898,78.233,37.719))+aRnd.x*91.7)*43758.5453);
        vec3 transformed=rotM(aRnd.xyz-.5+.001,aRnd.w*6.283+t*9.)*(position*jit*(.042+.048*aRnd.y*aRnd.y)*on*(1.-.25*t))+vec3(at.x,up,at.y);
        float ew=length(vec2(abs(P.x)-5.5,P.y));
        float fig=max(step(length(P.xy),1.32),step(ew,1.6)*step(abs(P.x),5.5))*step(P.x,uPaint);
        vC=mix(uA,uB,fig)*(1.05+.9*aRnd.z);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb=vC;');
    };
    const o = new T3.Mesh(g, m); o.frustumCulled = false; o.visible = false; return o;
  })();
  scene.add(spray);

  // ---------- горячий вал ----------
  const hot = new T3.Group(), hotSpin = new T3.Group();
  let hotMat, hotLight;
  { const c = document.createElement('canvas'); c.width = 8; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#1a0300'); g.addColorStop(0.22, '#8a1c00'); g.addColorStop(0.5, '#ff9a2e'); g.addColorStop(0.78, '#8a1c00'); g.addColorStop(1, '#1a0300');
    x.fillStyle = g; x.fillRect(0, 0, 8, 512);
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace;
    hotMat = std('#5b5047', { metalness: 0.75, roughness: 0.38, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0 });
    const cyl = mesh(new T3.CylinderGeometry(0.42, 0.42, 4.9, 48), [hotMat, black, black]); cyl.rotation.x = Math.PI / 2;
    hotSpin.add(cyl); hotSpin.position.y = 0.72; hot.add(hotSpin);
    const f = std('#1b1c1e', { roughness: 0.35, metalness: 0.4 }), R = 0.06;
    for (const s of [-1, 1]) hot.add(rod([0, 0.72, 2.56 * s], [0.75, 1.15, 2.56 * s], R, f), rod([0.75, 1.15, 2.56 * s], [3, 2.35, 0.14 * s], R, f));
    hot.add(rod([0.75, 1.15, -2.56], [0.75, 1.15, 2.56], R, f), rod([1.6, 1.61, -1.62], [1.6, 1.61, 1.62], 0.035, f), rod([2.9, 2.3, 0], [5.6, 3.75, 0], 0.09, f));
    const box = new T3.Group(); box.position.set(1.2, 1.5, 0); box.rotation.z = 0.49;
    box.add(mesh(new T3.BoxGeometry(0.85, 0.24, 0.8), f, 0, 0, 0), mesh(new T3.BoxGeometry(0.2, 0.08, 0.26), std('#e5231b', { emissive: '#e5231b', emissiveIntensity: 0.8 }), 0.2, 0.15, 0, false));
    const dial = mesh(new T3.CylinderGeometry(0.19, 0.19, 0.12, 28), std('#2c2e31', { roughness: 0.5 }), -0.16, 0.16, 0); box.add(dial, mesh(new T3.BoxGeometry(0.16, 0.02, 0.03), std('#ffffff'), -0.1, 0.23, 0, false));
    hot.add(box);
    hotLight = new T3.PointLight('#ff6a1a', 0, 6, 1.6); hotLight.position.set(-0.2, 0.75, 0); hot.add(hotLight); }

  // ---------- валик для грунтовки ----------
  const nap = new T3.Group(), napSpin = new T3.Group();
  { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#f2f1ec'; x.fillRect(0, 0, 256, 64); x.strokeStyle = '#b9c0c0'; x.lineWidth = 7;
    for (let i = -64; i < 320; i += 32) { x.beginPath(); x.moveTo(i, 64); x.lineTo(i + 64, 0); x.stroke(); }
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(1, 4);
    const cy = mesh(new T3.CylinderGeometry(0.24, 0.24, 1.5, 32), std('#fff', { map: t, roughness: 1 })); cy.rotation.x = Math.PI / 2; napSpin.add(cy); napSpin.position.y = 0.24; nap.add(napSpin);
    const wire = std('#c9ced0', { metalness: 0.9, roughness: 0.25 });
    nap.add(rod([0, 0.24, 0.75], [0, 0.24, 0.92], 0.03, wire), rod([0, 0.24, 0.92], [0.45, 0.7, 0.92], 0.03, wire), rod([0.45, 0.7, 0.92], [0.7, 0.95, 0], 0.03, wire),
      rod([0.7, 0.95, 0], [1.35, 1.7, 0], 0.09, std('#3f9a2c', { roughness: 0.4 })), rod([1.35, 1.7, 0], [3, 3.6, 0], 0.055, std('#c99d62', { roughness: 0.7 }))); }

  // ---------- мяч ----------
  const ball = new T3.Group();
  { const m = std('#d9691e', { roughness: 0.7 }), s = std('#23201d', { roughness: 0.9 }), r = 0.42;
    ball.add(mesh(new T3.SphereGeometry(r, 40, 28), m));
    const t = new T3.TorusGeometry(r, 0.012, 8, 64);
    const a = mesh(t, s), b = mesh(t, s), c = mesh(new T3.TorusGeometry(r * 0.86, 0.012, 8, 64), s, 0, 0, r * 0.5), d = mesh(new T3.TorusGeometry(r * 0.86, 0.012, 8, 64), s, 0, 0, -r * 0.5);
    b.rotation.y = Math.PI / 2; ball.add(a, b, c, d); }

  const ground = mesh(new T3.PlaneGeometry(60, 60), new T3.ShadowMaterial({ opacity: 0.24 }), 0, -0.86, 0);
  ground.castShadow = false; ground.rotation.x = -Math.PI / 2;
  scene.add(crumb, concrete, primer, grid, gravel, cart, hot, nap, ball, ground);

  // ---------- камера ----------
  const SH = [
    null,
    { d: [-0.55, 0.62, 0.9], fill: 0.62, s: [0.19, 0.03] },
    { d: [0.5, 0.66, 0.95], fill: 0.57, s: [0.2, 0.05] },
    { d: [-0.72, 0.4, 0.85], fill: 0.62, s: [0.2, 0.07] },
    { d: [-0.62, 0.34, 0.9], fill: 0.64, s: [0.2, 0.07] },
    { d: [-0.42, 0.3, 0.95], fill: 0.39, s: [0.1, 0.02] },
    { d: [-0.35, 0.95, 0.8], fill: 0.66, s: [0.19, 0.02] },
  ];
  const tan = () => Math.tan(((phone() ? 42 : 35) / 2) * Math.PI / 180);
  const shot = (i, out) => {
    const m = phone();
    if (i === 0) { out.p.copy(hero0.p); out.l.copy(hero0.l); out.s.copy(hero0.s); out.f = hero0.f; return out; }
    out.f = m ? 42 : 35;
    const S = SH[i], fill = m ? Math.min(1.02, S.fill * 1.45) : S.fill;
    const dist = Math.max(6.6 / (fill * tan() * camera.aspect), 11);
    out.l.set(0, i === 5 ? 0.45 : 0.3, 0);
    out.p.set(...S.d).normalize().multiplyScalar(dist).add(out.l);
    m ? out.s.set(i === 5 ? 0.12 : 0, i === 5 ? -0.1 : -0.13) : out.s.set(...S.s);
    return out;
  };
  const mk = () => ({ p: new T3.Vector3(), l: new T3.Vector3(), s: new T3.Vector2(), f: 35 });
  const A = mk(), B = mk(), hero0 = mk();
  let w = 0, h = 0;
  const HOME = 1.0, LIFT = 0.14;                                   // где тележка останавливается на первом экране
  // подбираем дальность и сдвиг так, чтобы бункер занял нужное место в кадре при любом размере окна
  const fitHero = () => {
    const m = phone() || w / h < 1;
    const cx = m ? 0.54 : 0.67;
    let cy = m ? 0.545 : 0.70;
    const card = m && document.querySelector('.hero-in > div');      // на телефоне тележка должна стоять над карточкой с текстом
    let wide = m ? 0.59 : 0.40; wide = Math.min(wide, (m ? 0.22 : 0.42) * h / (0.72 * w));
    const title = card && document.querySelector('.h1wrap h1');
    if (title && card.offsetHeight < h * 0.7) {                      // бункер помещается между заголовком и карточкой
      const top = (title.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top) / h, bot = (h - card.offsetHeight) / h;
      cy = (top + bot) / 2 + 0.01;
      wide = Math.min(wide, Math.max(0.34, (bot - top + 0.02) * h / (0.75 * w)));
    }
    hero0.f = 25.6;
    hero0.l.set(HOME + 0.1 - 0.08 * K, LIFT + 0.14 * K, 0);
    const dir = new T3.Vector3(-1.37, 1.06, 1.95).normalize(), pts = [];
    for (const [x, y] of [[-0.135, 0.022], [0.12, 0.022], [-0.215, 0.305], [0.2, 0.305]]) for (const z of [-0.35, 0.35]) pts.push(new T3.Vector3(HOME + 0.1 + x * K, LIFT + y * K, z * K));
    let dist = 18.6; const s = hero0.s.set(0, 0), v = new T3.Vector3();
    for (let n = 0; n < 8; n++) {
      hero0.p.copy(hero0.l).addScaledVector(dir, dist);
      camera.fov = hero0.f; camera.position.copy(hero0.p); camera.lookAt(hero0.l);
      camera.setViewOffset(w, h, -s.x * w, -s.y * h, w, h); camera.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) { v.copy(p).project(camera); const X = (v.x + 1) / 2, Y = (1 - v.y) / 2; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
      s.x += cx - (x0 + x1) / 2; s.y += cy - (y0 + y1) / 2; dist *= (x1 - x0) / wide;
    }
  };
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); fitHero();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  if (document.fonts) document.fonts.ready.then(resize);

  // ---------- переход из прелоадера: камера стартует ровно оттуда, откуда нарисована тележка там ----------
  window.__shagCanEnter = true;
  const EV = { d0: new T3.Vector3(-0.22, 0.30, 1).normalize(), up0: new T3.Vector3(), d: new T3.Vector3(), l: new T3.Vector3(), q: new T3.Quaternion(), qk: new T3.Quaternion(), slot: new T3.Vector3() };
  EV.up0.set(0, EV.d0.z, -EV.d0.y).normalize();                    // так ход тележки на экране горизонтален
  const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  // поза: направление на камеру, точка взгляда, пикселей на единицу сцены, место точки на экране (доли), угол обзора
  const between = (a, b, k) => {
    EV.q.setFromUnitVectors(a.d, b.d); EV.qk.identity().slerp(EV.q, k);
    return { d: a.d.clone().applyQuaternion(EV.qk), l: a.l.clone().lerp(b.l, k), ps: Math.exp(mix(Math.log(a.ps), Math.log(b.ps), k)),
      sx: mix(a.sx, b.sx, k), sy: mix(a.sy, b.sy, k), f: mix(a.f, b.f, k), roll: mix(a.roll, b.roll, k) };
  };
  const enterShot = (EN) => {
    const r = canvas.getBoundingClientRect(), tn = (f) => Math.tan(f * Math.PI / 360);
    const from = { d: EV.d0, l: cart.position.clone(), ps: EN.ppm / K, sx: (EN.x - r.left) / w, sy: (EN.y - r.top) / h, f: 5, roll: 0 };
    const dist1 = A.p.distanceTo(A.l);
    const to = { d: A.p.clone().sub(A.l).normalize(), l: A.l.clone(), ps: h / 2 / (tn(A.f) * dist1), sx: 0.5 + A.s.x, sy: 0.5 + A.s.y, f: A.f, roll: 1 };
    let pose;
    if (EN.mode === 'b') {                                          // крупный план струи и отъезд
      const near = { d: new T3.Vector3(-0.92, 0.36, 0.78).normalize(), l: cart.position.clone().add(EV.slot.set(-0.2 * K, 0.11 * K, 0)),
        ps: to.ps * (w < h ? 1.2 : 1.55), sx: to.sx - (w < h ? 0.04 : 0.09), sy: to.sy + (w < h ? 0.035 : 0.02), f: 26, roll: 1 };          // крупно, но ниже заголовка
      pose = EN.k < 0.44 ? between(from, near, ease(EN.k / 0.44)) : between(near, to, ease((EN.k - 0.44) / 0.56));
    } else pose = between(from, to, ease(EN.k));                    // разворот вокруг тележки
    const dist = h / 2 / (tn(pose.f) * pose.ps);
    camera.fov = pose.f; camera.near = Math.max(0.1, dist - 40); camera.far = dist + 100; camera.updateProjectionMatrix();
    camera.position.copy(pose.l).addScaledVector(pose.d, dist);
    camera.up.copy(EV.up0).lerp(EV.d.set(0, 1, 0), pose.roll).normalize();
    camera.lookAt(pose.l); camera.up.set(0, 1, 0);
    camera.setViewOffset(w, h, -(pose.sx - 0.5) * w, -(pose.sy - 0.5) * h, w, h);
  };

  // ---------- курсор продавливает крошку ----------
  const mouse = new T3.Vector2(9, 9), ray = new T3.Raycaster(), plane = new T3.Plane(new T3.Vector3(0, 1, 0), -0.34), hit = new T3.Vector3();
  const press = { x: 0, z: 0, k: 0, v: 0, on: 0, e: 0, slot: 0, quiet: 9 }, sway = new T3.Vector2();
  const listen = (e) => { mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); press.on = 1; };
  addEventListener('pointermove', listen, { passive: true });
  addEventListener('pointerdown', listen, { passive: true });
  document.addEventListener('pointerleave', () => { press.on = 0; });
  const lift = (e) => { if (e.pointerType !== 'mouse') press.on = 0; };     // палец убрали — брызги стихают
  addEventListener('pointerup', lift, { passive: true }); addEventListener('pointercancel', lift, { passive: true });

  const st = { T: 0, intro: calm ? 1 : 0, wave: 20, ring: 9, prev: 0, time: 0 };
  const labelPts = [[L, 0.16, W], [L, 0, W], [L, -0.2, W], [L, 0, W], [L, -0.64, W]].map((a) => new T3.Vector3(...a));
  const v = new T3.Vector3();

  function frame(target, dt) {
    if (!w || !h) return;
    if (window.__preHold && (st.held = (st.held || 0) + 1) > 4) return;   // пока идёт прелоадер, выезд тележки ждёт
    st.time += dt;
    const EN = window.__shagEnter, entering = !!EN && EN.k < 1;          // тележка переходит из прелоадера
    st.T = calm ? target : mix(st.T, target, 1 - Math.exp(-dt * 6));
    if (Math.abs(st.T - target) > 1.6) st.T = target - Math.sign(target - st.T) * 1.6;
    st.intro = Math.min(1, st.intro + dt / 3.4);
    if (entering && EN.k <= 0) st.intro = 0.6;
    const t = st.T, heroF = HOME;
    const idle = calm ? 0 : Math.sin(st.time * 0.5) * 0.12;
    const hero = mix(-4.15, heroF, 1 - Math.pow(1 - st.intro, 3)) + idle * ss(0.9, 1, st.intro);

    const go = clamp((t - 3.12) / 0.62), laying = mix(-4.05, 7.3, go);   // где стоит тележка на этапе укладки
    const front = t < 1.5 ? track(t, [[0.12, hero], [0.82, -7.4]]) : t < 3.12 ? -7.4 : mix(laying - 1.7, laying - 0.1, ss(0, 0.2, go)) + ss(3.72, 3.8, t);
    const cartX = t < 1.5 ? Math.max(front + 0.1, -4.05) : laying;
    const roll = -8 + 16.4 * clamp((t - 4.05) / 0.72);
    const prim = t < 1.5 ? 3 * (1 - ss(0.84, 1, t)) : 3 * clamp((t - 2.12) / 0.62);
    const paint = -8 + 16 * ss(5.98, 6.24, t);
    const a = track(t, [[1.05, 0], [1.24, 1], [1.5, 1], [1.76, 0]]);
    const e = track(t, [[4.92, 0], [5.16, 1], [5.62, 1], [5.9, 0]]);
    const dark = ss(3.62, 3.82, t) * (1 - ss(4.8, 4.96, t));

    U.uFront.value = front; U.uRoll.value = t < 1.5 ? -9 : roll; U.uPaint.value = paint; primU.uPrim.value = prim;
    // тело слоя растёт вместе с фронтом
    const len = clamp(front - 0.6, -L, L - 0.04) + L - 0.04;
    core.visible = len > 0.02; core.scale.x = Math.max(len, 0.01); core.position.x = -L + 0.04 + len / 2;

    crumb.position.y = 2.15 * e; primer.position.y = 0.012 + 1.42 * e + 1.75 * a;
    concrete.position.y = -0.21 + 0.62 * e + 1.75 * a; grid.position.y = -0.36 + 0.28 * e + 0.85 * a;
    grid.visible = a + e > 0.004; gravel.position.y = -0.55 * e; ground.position.y = -0.86 - 0.55 * e;

    const inCart = t < 1.5 ? ss(0.86, 0.66, t) : ss(3.0, 3.14, t) * (1 - ss(3.74, 3.86, t));
    cart.visible = inCart > 0.01; cart.position.set(cartX, LIFT + (1 - inCart) * 5, 0); cart.scale.setScalar(0.4 + 0.6 * inCart);
    stream.visible = ridge.visible = inCart > 0.97 && (t < 0.14 || t >= 3.12) && cartX < 7.25;
    SU.uTime.value = calm ? 0 : st.time;
    U.uCart.value.set(cart.position.x, cart.visible ? inCart : 0);
    mixM.color.copy(U.uA1.value);
    cart.getObjectByName('bed').material.color.copy(U.uA1.value).multiplyScalar(0.3);

    const lane = Math.min(2, Math.floor(prim)), lf = clamp(prim - lane), up = ss(2.02, 2.12, t) * (1 - ss(2.74, 2.82, t));
    nap.visible = up > 0.01; nap.position.set(lane % 2 ? 6 - 12 * lf : -6 + 12 * lf, (1 - up) * 4, -1.6 + 1.6 * lane);
    napSpin.rotation.z = -nap.position.x / 0.24;

    const inHot = ss(3.88, 4.04, t) * (1 - ss(4.78, 4.9, t));
    hot.visible = inHot > 0.01; hot.position.set(clamp(roll, -7, 7.6), (1 - inHot) * 5, 0); hotSpin.rotation.z = -roll / 0.42;
    const heat = ss(3.96, 4.12, t);
    hotMat.emissiveIntensity = heat * (1.5 + 0.12 * Math.sin(st.time * 5)); hotLight.intensity = heat * 26;

    fill.intensity = mix(0.8, 0.1, dark); pmat.opacity = mix(0.12, 0.66, ss(1.86, 2.06, t));
    key.intensity = mix(2.6, 0.5, dark); hemi.intensity = mix(0.9, 0.22, dark); rim.intensity = mix(0.35, 2.4, dark); rim.color.set(dark > 0.5 ? '#bcd6ff' : '#e4ecf6'); scene.environmentIntensity = mix(0.5, 0.14, dark);

    // мяч и волна от удара
    const inBall = calm ? 0 : ss(6.22, 6.3, t);
    ball.visible = inBall > 0.01;
    if (ball.visible) {
      const P = 1.25, ph = (st.time % P) / P, y = 4 * ph * (1 - ph);
      ball.position.set(1.9, 0.34 + 0.42 + y * 1.9 + (1 - inBall) * 6, 0.9); ball.rotation.z = -st.time * 1.4;
      const sq = 1 - 0.2 * Math.exp(-Math.min(ph, 1 - ph) * 26); ball.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      if (ph < st.prev) { st.ring = 0; U.uRing.value.set(1.9, 0.9, 0); } st.prev = ph;
    }
    st.ring += dt; U.uRing.value.z = st.ring;
    st.wave += dt * 7.5; U.uWave.value = st.wave;
    core.material.color.copy(U.uA1.value).multiplyScalar(0.42);

    // камера
    let i = clamp(Math.round(t), 0, 6), k = 0;
    const b = Math.floor(t + 0.5), z = t - b;                       // ближайшая граница между сценами
    if (b >= 1 && b <= 6 && Math.abs(z) < (b === 1 ? 0.5 : 0.2)) { const r = b === 1 ? 0.5 : 0.2; i = b - 1; k = ss(-r, b === 1 ? 0.05 : r, z); }
    else i = clamp(Math.floor(t), 0, 6);
    shot(i, A); if (k > 0) { shot(i + 1, B); A.p.lerp(B.p, k); A.l.lerp(B.l, k); A.s.lerp(B.s, k); A.f = mix(A.f, B.f, k); }
    if (camera.fov !== A.f || camera.far !== 120) { camera.fov = A.f; camera.near = 0.1; camera.far = 120; camera.updateProjectionMatrix(); }
    if (!calm) {
      sway.lerp(mouse.x > 2 ? v.set(0, 0, 0) : mouse, 1 - Math.exp(-dt * 3));
      const off = v.subVectors(A.p, A.l), an = Math.sin(st.time * 0.22) * 0.02 - sway.x * 0.05 + (t > 4 && t < 5 ? (t - 4.5) * 0.5 : 0) + (t > 5 && t < 5.9 ? (t - 5.4) * 0.35 : 0);
      off.applyAxisAngle(camera.up, an); off.y -= sway.y * 0.25; A.p.copy(A.l).add(off);
    }
    camera.position.copy(A.p); camera.lookAt(A.l);
    camera.setViewOffset(w, h, -A.s.x * w, -A.s.y * h, w, h);
    if (entering) enterShot(EN);
    camera.updateMatrixWorld();

    // нажатие
    let want = 0;
    if (press.on && !calm && e < 0.01 && front > -6) {
      ray.setFromCamera(mouse, camera);
      if (ray.ray.intersectPlane(plane, hit) && hit.x > -L && hit.x < Math.min(L, front - 0.3) && Math.abs(hit.z) < W) {
        want = 1; const f = 1 - Math.exp(-dt * 14), px = press.x, pz = press.z;
        if (press.k < 0.05) { press.x = hit.x; press.z = hit.z; } else { press.x = mix(press.x, hit.x, f); press.z = mix(press.z, hit.z, f);
          press.e = Math.max(press.e, clamp(Math.hypot(press.x - px, press.z - pz) / Math.max(dt, 0.001) / 3)); }
      }
    }
    press.v += ((want - press.k) * 120 - press.v * 11) * Math.min(dt, 0.033); press.k += press.v * Math.min(dt, 0.033);
    U.uPress.value.set(press.x, press.z, press.k);
    press.e = Math.max(0, press.e - dt * 1.6);                    // водят быстрее — брызг больше
    const force = clamp(press.k) * (0.5 + 0.5 * press.e);
    for (let now = Math.floor(st.time / SLOT), j = 0; press.slot < now && j < SPN; j++) { for (let i = SPN - 1; i > 0; i--) path[i].copy(path[i - 1]); press.slot = j === SPN - 1 ? now : press.slot + 1; }
    path[0].set(press.x, press.z, force);
    press.quiet = force > 0.02 ? 0 : press.quiet + dt;
    spray.visible = press.quiet < LIFE; SP.uTime.value = st.time; SP.uSlot.value = Math.floor(st.time / SLOT);

    renderer.render(scene, camera);
    // подписи к слоям
    const ys = [crumb.position.y, primer.position.y, concrete.position.y + 0.21, grid.position.y, gravel.position.y];
    onFrame?.(t, e, labelPts.map((p, n) => { v.copy(p); v.y += ys[n]; v.project(camera); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }));
  }
  let level = 0;
  return {
    frame,
    // медленное устройство: сначала снижаем чёткость, затем убираем тени и часть гранул
    lower() {
      level++;
      if (level === 1) { renderer.setPixelRatio(1); resize(); }
      else if (level === 2) { key.castShadow = false; ground.visible = false; }
      else if (level === 3) { renderer.setPixelRatio(0.7); resize(); }
      return level < 3;
    },
    setColors(ca, cb) {
      U.uA0.value.copy(U.uA1.value); U.uB0.value.copy(U.uB1.value);
      U.uA1.value.set(ca); U.uB1.value.set(cb); st.wave = calm ? 20 : 0;
    },
  };
}
