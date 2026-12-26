// 3D-сцена «Как ложится покрытие».
// T — положение истории: 0 первый экран, 1 основание, 2 грунтовка, 3 укладка, 4 горячий вал, 5 разрез, 6 цвет.
import * as T3 from './three.lib.js';

const L = 6, W = 2.4;                       // половина длины и ширины полосы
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
  const scene = new T3.Scene();
  const camera = new T3.PerspectiveCamera(35, 1, 0.1, 120);
  const pm = new T3.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T3.RoomEnvironment(), 0.04).texture;
  pm.dispose();

  const key = new T3.DirectionalLight('#fff4e4', 2.6);
  key.position.set(-5, 10, 6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 26 });
  key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  const hemi = new T3.HemisphereLight('#e8f1f5', '#5a4a40', 0.9);
  const rim = new T3.DirectionalLight('#bcd6ff', 0.6);
  rim.position.set(6, 4, -8);
  scene.add(key, hemi, rim);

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
    uFront: { value: -8 }, uRoll: { value: -8 }, uPaint: { value: -8 }, uSize: { value: small ? 0.092 : 0.066 },
    uPress: { value: new T3.Vector3(0, 0, 0) }, uRing: { value: new T3.Vector3(0, 0, 9) },
    uA0: { value: new T3.Color('#b5402a') }, uA1: { value: new T3.Color('#b5402a') },
    uB0: { value: new T3.Color('#1c6b50') }, uB1: { value: new T3.Color('#1c6b50') }, uWave: { value: 20 },
  };
  const pos = [], ran = [], step = small ? 0.115 : 0.074;
  const add = (x, y, z) => { pos.push(x, y, z); ran.push(rnd(), rnd(), rnd(), rnd()); };
  for (let x = -L; x <= L; x += step) for (let z = -W; z <= W; z += step)
    add(x + (rnd() - 0.5) * step, 0.27 + rnd() * 0.05, z + (rnd() - 0.5) * step);
  for (const y of [0.04, 0.12, 0.2]) {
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

  const gm = std('#ffffff', { roughness: 0.82 });
  gm.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 aPos; attribute vec4 aRnd;
      uniform float uFront,uRoll,uPaint,uSize,uWave; uniform vec3 uPress,uRing,uA0,uA1,uB0,uB1;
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
      vec3 gl=gR*(position*uSize*born*vec3(.72+aRnd.x*.5,.5+aRnd.y*.45,.72+aRnd.z*.5));
      gl.y*=mix(1.,.62,rolled);
      vec3 c=aPos;
      float top=step(.24,aPos.y);
      c.y+=(1.-rolled)*top*(aRnd.y*.17+.05*sin(aPos.x*2.7+aPos.z*1.9)+.04);
      c.y+=(1.-laid)*.95; c.x+=(1.-laid)*(.25+aRnd.z*.3);
      vec2 pd=c.xz-uPress.xy; float pg=exp(-dot(pd,pd)/.42)*uPress.z;
      c.y-=pg*.24*top; c.xz+=pd*pg*.1;
      float rd=distance(c.xz,uRing.xy)-uRing.z*5.;
      c.y+=top*sin(rd*4.5)*exp(-rd*rd*1.4)*exp(-uRing.z*2.4)*.2;
      vec3 transformed=gl+c;
      vG=aPos.xz+gl.xz;
      float ew=length(vec2(abs(aPos.x)-5.5,aPos.z));
      float fig=max(step(length(aPos.xz),1.32),step(ew,1.6)*step(abs(aPos.x),5.5))*step(aPos.x,uPaint)*top;
      float wv=step(length(aPos.xz)+aRnd.z*.5,uWave);
      vC=mix(mix(uA0,uA1,wv),mix(uB0,uB1,wv),fig)*(.66+.55*aRnd.w)*(.8+.35*normal.y);`);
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
  const concrete = mesh(new T3.BoxGeometry(L * 2, 0.42, W * 2), std('#ffffff', { map: noiseTex('#a9aca9', 9000), roughness: 0.93 }), 0, -0.21, 0);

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

  // ---------- тележка: форма снята с фотографии ----------
  const black = std('#17181a', { roughness: 0.32, metalness: 0.35, side: T3.DoubleSide });
  const cart = new T3.Group();
  { const sh = new T3.Shape(); sh.moveTo(-0.78, 0.36); sh.lineTo(-0.78, 1.42); sh.quadraticCurveTo(-0.78, 1.56, -0.62, 1.56); sh.lineTo(1.05, 1.44); sh.quadraticCurveTo(1.24, 1.42, 1.16, 1.24); sh.lineTo(0.52, 0.1); sh.lineTo(-0.5, 0.1); sh.lineTo(-0.5, 0.36); sh.closePath();
    const side = new T3.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false });
    cart.add(mesh(side, black, 0, 0, W + 0.12), mesh(side, black, 0, 0, -W - 0.17));
    cart.add(mesh(new T3.BoxGeometry(0.05, 1.1, 5), black, -0.72, 0.92, 0));
    const back = mesh(new T3.BoxGeometry(0.05, 1.42, 5), black, 0.83, 0.75, 0); back.rotation.z = -0.5; cart.add(back);
    cart.add(mesh(new T3.BoxGeometry(0.62, 0.04, 1.7), black, -1.06, 1.26, 0.7));
    const wheel = new T3.CylinderGeometry(0.24, 0.24, 0.14, 24), rub = std('#8f3524', { roughness: 0.9 });
    for (const x of [0.75]) for (const z of [-2.68, 2.68]) { const w = mesh(wheel, rub, x, 0.24, z); w.rotation.x = Math.PI / 2; w.name = 'w'; cart.add(w); }
    const tube = std('#7a3527', { roughness: 0.5 });
    cart.add(rod([0.9, 0.95, 1.5], [3.9, 2.75, 1.1], 0.06, tube), rod([0.9, 0.95, -1.5], [3.9, 2.75, -1.1], 0.06, tube), rod([3.9, 2.75, -1.1], [3.9, 2.75, 1.1], 0.06, tube));
    // борт с логотипом
    const c = document.createElement('canvas'); c.width = 640; c.height = 460; const x = c.getContext('2d');
    x.fillStyle = '#ffc91f';
    x.save(); x.translate(20 - 3.3 * 1.89, 78); x.scale(1.89, 1.89); for (const d of logo) x.fill(new Path2D(d)); x.restore();
    x.font = '900 52px "Sofia Sans Extra Condensed", Arial Narrow, sans-serif'; x.textAlign = 'center'; x.fillText('SHAG-VPEREDPRO.RU', 320, 396);
    const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 8;
    const lm = std('#ffffff', { map: t, transparent: true, roughness: 0.4 });
    const decal = mesh(new T3.PlaneGeometry(1.45, 1.04), lm, 0.12, 0.88, W + 0.18, false); cart.add(decal);
    // смесь внутри
    const heap = new T3.InstancedMesh(chip, std('#a83a26', { roughness: 0.85 }), 1500), o = new T3.Object3D();
    for (let i = 0; i < heap.count; i++) { const X = -0.66 + rnd() * 1.55, Z = (rnd() - 0.5) * 4.8;
      o.position.set(X, 1.06 + 0.24 * Math.cos((X - 0.1) * 1.7) * (0.75 + 0.25 * Math.sin(Z * 2)) + rnd() * 0.05, Z);
      o.rotation.set(rnd() * 6, rnd() * 6, 0); o.scale.setScalar(0.05 + rnd() * 0.04); o.updateMatrix(); heap.setMatrixAt(i, o.matrix); }
    heap.receiveShadow = true; heap.name = 'heap'; cart.add(heap); }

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
  const tan = () => Math.tan((camera.fov / 2) * Math.PI / 180);
  const shot = (i, out) => {
    const m = phone();
    if (i === 0) {
      out.p.set(...(m ? [-1.4, 2.7, 9.2] : [-1, 2.5, 8.4])); out.l.set(...(m ? [0.5, 0.75, 0] : [0.35, 1.25, 0])); out.s.set(0, m ? 0.1 : 0.1); return out;
    }
    const S = SH[i], fill = m ? Math.min(1.02, S.fill * 1.45) : S.fill;
    const dist = Math.max(6.6 / (fill * tan() * camera.aspect), 11);
    out.l.set(0, i === 5 ? 0.45 : 0.3, 0);
    out.p.set(...S.d).normalize().multiplyScalar(dist).add(out.l);
    m ? out.s.set(i === 5 ? 0.12 : 0, i === 5 ? -0.1 : -0.13) : out.s.set(...S.s);
    return out;
  };
  const mk = () => ({ p: new T3.Vector3(), l: new T3.Vector3(), s: new T3.Vector2() });
  const A = mk(), B = mk();
  let w = 0, h = 0;
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = phone() ? 42 : 35; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();

  // ---------- курсор продавливает крошку ----------
  const mouse = new T3.Vector2(9, 9), ray = new T3.Raycaster(), plane = new T3.Plane(new T3.Vector3(0, 1, 0), -0.34), hit = new T3.Vector3();
  const press = { x: 0, z: 0, k: 0, v: 0, on: 0 }, sway = new T3.Vector2();
  const listen = (e) => { mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); press.on = 1; };
  addEventListener('pointermove', listen, { passive: true });
  addEventListener('pointerdown', listen, { passive: true });
  document.addEventListener('pointerleave', () => { press.on = 0; });

  const st = { T: 0, intro: calm ? 1 : 0, wave: 20, ring: 9, prev: 0, time: 0 };
  const labelPts = [[L, 0.16, W], [L, 0, W], [L, -0.2, W], [L, 0, W], [L, -0.64, W]].map((a) => new T3.Vector3(...a));
  const v = new T3.Vector3();

  function frame(target, dt) {
    if (!w || !h) return;
    st.time += dt;
    st.T = calm ? target : mix(st.T, target, 1 - Math.exp(-dt * 6));
    if (Math.abs(st.T - target) > 1.6) st.T = target - Math.sign(target - st.T) * 1.6;
    st.intro = Math.min(1, st.intro + dt / 3.4);
    const t = st.T, heroF = phone() ? 0.9 : 2.7;
    const idle = calm ? 0 : Math.sin(st.time * 0.5) * 0.12;
    const hero = mix(-7.6, heroF, 1 - Math.pow(1 - st.intro, 3)) + idle * ss(0.9, 1, st.intro);

    const front = t < 1.5 ? track(t, [[0.12, hero], [0.82, -7.4]]) : t < 3.12 ? -7.4 : -7.4 + 15.6 * clamp((t - 3.12) / 0.62);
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
    cart.visible = inCart > 0.01; cart.position.set(front + 0.75, (1 - inCart) * 5, 0); cart.scale.setScalar(0.4 + 0.6 * inCart);
    cart.traverse((o) => { if (o.name === 'w') o.rotation.y = -front / 0.24; });

    const lane = Math.min(2, Math.floor(prim)), lf = clamp(prim - lane), up = ss(2.02, 2.12, t) * (1 - ss(2.74, 2.82, t));
    nap.visible = up > 0.01; nap.position.set(lane % 2 ? 6 - 12 * lf : -6 + 12 * lf, (1 - up) * 4, -1.6 + 1.6 * lane);
    napSpin.rotation.z = -nap.position.x / 0.24;

    const inHot = ss(3.88, 4.04, t) * (1 - ss(4.78, 4.9, t));
    hot.visible = inHot > 0.01; hot.position.set(clamp(roll, -7, 7.6), (1 - inHot) * 5, 0); hotSpin.rotation.z = -roll / 0.42;
    const heat = ss(3.96, 4.12, t);
    hotMat.emissiveIntensity = heat * (1.5 + 0.12 * Math.sin(st.time * 5)); hotLight.intensity = heat * 26;

    key.intensity = mix(2.6, 0.5, dark); hemi.intensity = mix(0.9, 0.22, dark); rim.intensity = mix(0.6, 2.4, dark); scene.environmentIntensity = mix(0.5, 0.14, dark);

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
    shot(i, A); if (k > 0) { shot(i + 1, B); A.p.lerp(B.p, k); A.l.lerp(B.l, k); A.s.lerp(B.s, k); }
    if (!calm) {
      sway.lerp(mouse.x > 2 ? v.set(0, 0, 0) : mouse, 1 - Math.exp(-dt * 3));
      const off = v.subVectors(A.p, A.l), an = Math.sin(st.time * 0.22) * 0.03 - sway.x * 0.07 + (t > 4 && t < 5 ? (t - 4.5) * 0.5 : 0) + (t > 5 && t < 5.9 ? (t - 5.4) * 0.35 : 0);
      off.applyAxisAngle(camera.up, an); off.y -= sway.y * 0.25; A.p.copy(A.l).add(off);
    }
    camera.position.copy(A.p); camera.lookAt(A.l);
    camera.setViewOffset(w, h, -A.s.x * w, -A.s.y * h, w, h);
    camera.updateMatrixWorld();

    // нажатие
    let want = 0;
    if (press.on && !calm && e < 0.01 && front > -6) {
      ray.setFromCamera(mouse, camera);
      if (ray.ray.intersectPlane(plane, hit) && Math.abs(hit.x) < L && Math.abs(hit.z) < W) { want = 1; const f = 1 - Math.exp(-dt * 14); press.x = mix(press.x, hit.x, f); press.z = mix(press.z, hit.z, f); }
    }
    press.v += ((want - press.k) * 120 - press.v * 11) * Math.min(dt, 0.033); press.k += press.v * Math.min(dt, 0.033);
    U.uPress.value.set(press.x, press.z, press.k);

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
