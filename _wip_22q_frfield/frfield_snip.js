// ======================== フランス人形編 第二幕『長弓の野』 ========================
// 日本側のみ（英国は出ない）。自軍の弓と破裂弾。フランスは浜で潮待ち、弩と大盾で時間を稼ぐ。白兵・騎馬突撃はしない。
const FRF_TIDE = 210;   // 満潮までの秒
const FRF_WIN = 0.5;    // フランスがこの割合まで減れば勝ち（潮の前）
const FRF_UNITS = [
  ['本隊', 'sumi', ['sanjo', 'kujo'], 0, -88, 220, 0.9],
  ['綾瀬隊', 'fumi', [], -50, -68, 160, 0.9],
  ['白石隊', 'reika', [], 0, -60, 155, 0.9],
  ['久遠隊', 'shizuka', [], 50, -68, 150, 0.9],
  ['西園寺隊', 'ojou', [], -102, -64, 145, 0.88],
  ['宮下隊', 'sec4', [], -142, -72, 125, 0.86],
  ['大宮隊', 'omiya', [], 102, -72, 130, 0.88],
  ['桜井隊', 'sec3', [], 142, -76, 120, 0.86],
  ['早瀬隊', 'sec2', ['hirose'], 172, -90, 95, 0.9]
];
const FRF_FRU = [
  ['第1弩隊', -150, 42, 175], ['第2弩隊', -105, 38, 175], ['第3弩隊', -60, 44, 175], ['第4弩隊', -18, 36, 180],
  ['第5弩隊', 18, 36, 180], ['第6弩隊', 60, 44, 175], ['第7弩隊', 105, 38, 175], ['第8弩隊', 150, 42, 165]
];   // 計 1400
const FRF_FN = ['カミーユ', 'エリーズ', 'マルゴー', 'イネス', 'ジュリエット', 'エレーヌ', 'クロエ', 'レア', 'マノン', 'セヴリーヌ', 'コゼット', 'セリーヌ', 'オロール', 'シモーヌ', 'サンドリーヌ', 'デルフィーヌ', 'ヴィヴィアン', 'アニエス', 'リュシー', 'フローランス', 'アメリ', 'ノエミ', 'セシリア', 'シャルロット', 'オディール', 'ジョゼット', 'アニタ', 'ロール', 'ナタリー', 'イザベル'];
const FRF_FS = ['ローラン', 'モロー', 'プティ', 'ベナリ', 'ルソー', 'ベルナール', 'フォンテーヌ', 'ジラール', 'デュボワ', 'マルタン', 'ルブラン', 'デュポン', 'ルフェーブル', 'モレル', 'フォール', 'アンドレ', 'メルシエ', 'ブランシャール', 'デュモン', 'ロベール'];
const FRF_FP = ['冷静', '陽気', '慎重', '好戦的', '臆病'];
const FRF_Q = new THREE.Object3D();
const FRF_Z0 = new THREE.Matrix4().makeScale(0, 0, 0);

function frfH(x, z) { const mud = 0.12 * Math.sin(x * 0.037 + z * 0.021) + 0.08 * Math.cos(z * 0.049 - x * 0.013); const wet = z > 55 ? clamp((z - 55) / 50, 0, 1) : 0; return mud * (1 - wet * 0.7) - wet * 0.18; }
function frfLook() { scene.fog.near = 90; scene.fog.far = 520; scene.background.setHex(0x9eb8c8); sun.intensity = 1.08; ambL.intensity = 0.88; }
function frfFrName() { return FRF_FN[(Math.random() * FRF_FN.length) | 0] + '・' + FRF_FS[(Math.random() * FRF_FS.length) | 0]; }
function frfFrProf() { return { name: frfFrName(), pers: FRF_FP[(Math.random() * FRF_FP.length) | 0], cm: 155 + ((Math.random() * 20) | 0), vv: (Math.random() * 3) | 0 }; }
function frfLooks(team) {
  const ok = g => GIRLS[g] && GIRLS[g].front && GIRLS[g].front.tex;
  if (team === 'orange') {
    const L = [];
    for (let i = 1; i <= 24; i++) { const id = 'fr' + String(i).padStart(2, '0'); if (ok(id)) L.push(id); }
    return L.length ? L : ['fr01', 'fr02', 'fr03', 'fr04', 'fr05'].filter(ok);
  }
  const L = (typeof jpMobPool === 'function' ? jpMobPool() : []).filter(ok);
  return L.length ? L : (typeof jpMobLooks === 'function' ? jpMobLooks().filter(ok) : []);
}
function frfGroup(gid) { if (FRF.pg[gid] !== undefined) return FRF.pg[gid]; const G = ks2PxGroup(gid, 700); if (G) { G.cap = 700; G.list = G.list || []; G.gid = gid; } FRF.pg[gid] = G || null; return FRF.pg[gid]; }
function frfSay(k, t) {
  const e = FRF.by[k], name = (e && e.ks2Title) || (e && e.prof && e.prof.name) || k;
  const el = $('subtitle'); if (!el) return;
  el.textContent = name + '「' + t + '」'; el.style.opacity = 1;
  clearTimeout(subTimer); subTimer = setTimeout(() => { el.style.opacity = 0; }, 2500 + t.length * 120);
}
function frfKing(t) { sgkKing(t); }

function frfReset() {
  if (FRF.pg) for (const k in FRF.pg) { const G = FRF.pg[k]; if (G) { if (G.im && G.im.parent) stageRoot.remove(G.im); if (G.dn && G.dn.parent) stageRoot.remove(G.dn); } }
  if (FRF.W) for (const k in FRF.W) if (FRF.W[k] && FRF.W[k].isObject3D) stageRoot.remove(FRF.W[k]);
  for (const U of [...(FRF.UB || []), ...(FRF.UO || [])]) if (U.flag && U.flag.parent) stageRoot.remove(U.flag);
  for (const m of FRF.stuck || []) if (m && m.parent) stageRoot.remove(m);
  for (const T of FRF.tr || []) if (T.m && T.m.parent) stageRoot.remove(T.m);
  for (const S of FRF.shells || []) if (S.ring && S.ring.parent) stageRoot.remove(S.ring);
  if (FRF.sea && FRF.sea.parent) stageRoot.remove(FRF.sea);
  if (FRF.foam && FRF.foam.parent) stageRoot.remove(FRF.foam);
  for (const e of FRF.rl || []) { try { if (e && e.s && !e.frfNamed) { const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); disposeNpc(e); } } catch (_) {} }
  Object.assign(FRF, { t: 0, px: [], B: [], O: [], UB: [], UO: [], pg: {}, by: {}, real: [], rl: [], later: [], lkI: 0,
    lostB: 0, lostO: 0, total: { blue: 0, orange: 0 }, stuck: [], W: null, lodT: 0, tr: [], shells: [], guns: [],
    pavise: [], covers: [], sea: null, foam: null, boats: [], terrain: [],
    view: 0, volleyT: 0, done: false, outcome: '', tide: 0, tideT: FRF_TIDE, grid: new Map(),
    drawT: 0, sim: 0, wn: { bow: 0, xb: 0 }, said: {}, chatT: 8, evLog: [], cnt: null });
  const bar = $('frfTide'), area = $('frfArea'), vol = $('bFrfVolley');
  if (bar) bar.style.display = 'none'; if (area) area.style.display = 'none'; if (vol) vol.style.display = 'none';
}

function frfMats() {
  if (FRF.M) return FRF.M;
  FRF.M = {
    sand: new THREE.MeshLambertMaterial({ color: 0xc4b089 }),
    wet: new THREE.MeshLambertMaterial({ color: 0x8a7a55 }),
    mud: new THREE.MeshLambertMaterial({ color: 0x5c4d32 }),
    sea: new THREE.MeshLambertMaterial({ color: 0x3a6e8a, transparent: true, opacity: 0.78 }),
    foam: new THREE.MeshBasicMaterial({ color: 0xd8e8f0, transparent: true, opacity: 0.7 }),
    wood: new THREE.MeshLambertMaterial({ color: 0x6b5236 }),
    woodD: new THREE.MeshLambertMaterial({ color: 0x4a3a24 }),
    stake: new THREE.MeshLambertMaterial({ color: 0x6e5a38 }),
    leaf: new THREE.MeshLambertMaterial({ color: 0x3d5a32 }),
    trunk: new THREE.MeshLambertMaterial({ color: 0x4a3724 }),
    iron: new THREE.MeshLambertMaterial({ color: 0x4a4a4a }),
    ring: new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })
  };
  return FRF.M;
}

function frfTree(x, z) {
  const g = new THREE.Group(), M = frfMats();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.4, 5), M.trunk); t.position.y = 1.2; g.add(t);
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.5 + Math.random() * 0.5, 3.2 + Math.random(), 6), M.leaf); c.position.y = 3.4; g.add(c);
  g.position.set(x, frfH(x, z), z); stageRoot.add(g); FRF.terrain.push(g);
}

function frfPavise(x, z, yaw) {
  const M = frfMats(), g = new THREE.Group();
  const w = 1.15, h = 1.85, t = 0.07;
  const face = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), M.wood); face.position.y = h / 2; g.add(face);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, t * 0.4), M.woodD); rim.position.y = h / 2; rim.position.z = -0.02; g.add(rim);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.5, 4), M.woodD); post.position.set(0, 0.55, -0.18); post.rotation.x = 0.45; g.add(post);
  g.position.set(x, frfH(x, z), z); g.rotation.y = yaw; stageRoot.add(g);
  const P = { x, z, yaw, g, face, hp: 8, stuck: 0 };
  FRF.pavise.push(P); FRF.covers.push({ x, z, r: 0.85, kind: 'pavise', P });
  return P;
}

function frfGun(x, z, i) {
  const M = frfMats(), g = new THREE.Group();
  const trail = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.7), M.woodD); trail.position.y = 0.55; g.add(trail);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.1, 8), M.iron); barrel.rotation.z = Math.PI / 2; barrel.position.set(0.55, 0.78, 0); g.add(barrel);
  for (const sx of [-0.45, 0.45]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 10), M.wood); w.rotation.x = Math.PI / 2; w.position.set(-0.15, 0.32, sx); g.add(w); }
  g.position.set(x, frfH(x, z), z); g.rotation.y = 0; stageRoot.add(g);
  const G = { x, z, g, i, cd: 8 + i * 3, crew: [] };
  FRF.guns.push(G); return G;
}

function frfBoat(x, z) {
  const M = frfMats(), g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 1.3), M.wood); hull.position.y = 0.25; g.add(hull);
  const prow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.7), M.woodD); prow.position.set(2.0, 0.3, 0); g.add(prow);
  g.position.set(x, 0.05, z); stageRoot.add(g); FRF.boats.push(g); FRF.terrain.push(g); return g;
}

function buildFrf() {
  ground.visible = false; sky.visible = false; for (const m of mountains) m.visible = false;
  TERR.fn = frfH; TERR.move = null; frfLook();
  const M = frfMats();
  const N = LITE ? 56 : 88, geo = new THREE.PlaneGeometry(520, 420, N, N); geo.rotateX(-Math.PI / 2);
  const P = geo.attributes.position, C = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), y = frfH(x, z); P.setY(i, y);
    const wet = z > 50 ? clamp((z - 50) / 55, 0, 1) : 0, n = 0.5 + 0.25 * Math.sin(x * 0.04 + z * 0.02);
    if (wet > 0.55) { C[i * 3] = 0.72 + 0.08 * n; C[i * 3 + 1] = 0.64 + 0.06 * n; C[i * 3 + 2] = 0.42 + 0.04 * n; }   // 浜
    else { C[i * 3] = 0.40 + 0.08 * n - wet * 0.05; C[i * 3 + 1] = 0.36 + 0.06 * n; C[i * 3 + 2] = 0.20 + 0.03 * n; }   // 泥の畑
  }
  P.needsUpdate = true; geo.computeVertexNormals();
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const gm = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); gm.receiveShadow = true; stageRoot.add(gm); FRF.terrain = FRF.terrain || []; FRF.terrain.push(gm);
  // 畝
  for (let k = 0; k < 18; k++) {
    const z = -110 + k * 8.5; if (z > 20) break;
    const f = new THREE.Mesh(new THREE.BoxGeometry(280, 0.08, 0.55), M.mud);
    f.position.set(0, 0.02, z); stageRoot.add(f); FRF.terrain.push(f);
  }
  // 海と水際
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(560, 220), M.sea); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.05, 160); stageRoot.add(sea); FRF.sea = sea;
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(560, 6), M.foam); foam.rotation.x = -Math.PI / 2; foam.position.set(0, 0.04, 95); foam.renderOrder = 2; stageRoot.add(foam); FRF.foam = foam;
  // 舟（沖に待機）
  for (let i = 0; i < 8; i++) frfBoat(-140 + i * 40, 118 + (i % 2) * 8);
  // 両翼の森（見える木だけ。固体の見えない壁は置かない）
  for (let i = 0; i < 70; i++) {
    const side = i < 35 ? -1 : 1, x = side * (168 + Math.random() * 42), z = -120 + Math.random() * 200;
    frfTree(x, z);
  }
  // 日本側の杭と竹束（射手の前）
  for (let i = 0; i < 70; i++) {
    const x = -155 + i * 4.5 + rand(-0.4, 0.4), z = -22 + (i % 3) * 1.1;
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.07, 1.35, 4), M.stake); st.position.set(x, 0.67 + frfH(x, z), z); stageRoot.add(st); FRF.terrain.push(st);
    FRF.covers = FRF.covers || []; if (i % 2 === 0) FRF.covers.push({ x, z, r: 0.35, kind: 'stake' });
  }
  for (let i = 0; i < 28; i++) {
    const x = -150 + i * 11 + rand(-1, 1), z = -28 + (i % 2) * 2.4, a = rand(-0.15, 0.15);
    try { bamboobundle(x, z, a); } catch (_) {}
    FRF.covers.push({ x, z, r: 1.15, kind: 'take' });
    covers.push({ x, z, r: 1.15 });
  }
  // フランスの大盾（pavise）列
  for (let row = 0; row < 2; row++) for (let i = 0; i < 42; i++) {
    const x = -168 + i * 8.1 + (row ? 3.4 : 0) + rand(-0.3, 0.3), z = 26 + row * 7 + rand(-0.4, 0.4);
    frfPavise(x, z, Math.PI);
  }
  // 日本の砲 4 門
  for (let i = 0; i < 4; i++) frfGun(-60 + i * 40, -102, i);
}

function frfAdd(U, x, z, w, opt) {
  opt = opt || {};
  const team = U.team, gid = opt.gid || (team === 'blue' ? (typeof jpMobDeal === 'function' ? jpMobDeal('frField|' + U.name) : null) : null) || (FRF.lk[team][(FRF.lkI++) % FRF.lk[team].length]);
  const G = frfGroup(gid); if (!G) return null;
  const o = { U, team, x, z, ox: x - U.x, oz: z - U.z, gid, w, arch: w === 'bow' || w === 'xbow', medic: !!opt.medic, guard: !!opt.guard,
    hp: opt.hp || (opt.medic ? 6 : 5), hpMax: opt.hp || (opt.medic ? 6 : 5), alive: true, real: null, cd: rand(0.4, 3.2), atk: 0,
    hx: U.fx, hz: U.fz, k: U.mem.length, flee: 0, hold: 0, drawn: 0, slot: U.mem.length, prof: opt.prof || (team === 'orange' ? frfFrProf() : makeProfile()), wi: null };
  if (o.arch) { const N = FRF.wn; if (w === 'bow') o.wi = N.bow++; else o.wi = N.xb++; }
  G.list = G.list || []; G.list.push(o); if (G.im) G.im.count = G.list.length;
  U.mem.push(o); FRF.px.push(o); (team === 'blue' ? FRF.B : FRF.O).push(o); FRF.total[team]++; return o;
}

function frfFlag(team) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6.4, 5), new THREE.MeshLambertMaterial({ color: 0x3a3024 })); p.position.y = 3.2; g.add(p);
  const col = team === 'blue' ? 0xf2efe6 : 0x2a4a8a, f = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.3), new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }));
  f.position.set(1.05, 5.6, 0); g.add(f);
  if (team === 'blue') { const c = new THREE.Mesh(new THREE.CircleGeometry(0.38, 14), new THREE.MeshBasicMaterial({ color: 0xc41a1a })); c.position.set(1.05, 5.6, 0.02); g.add(c); const c2 = c.clone(); c2.position.z = -0.02; g.add(c2); }
  stageRoot.add(g); return g;
}

function frfMk(k, U, dx, dz) {
  const gid = typeof ks2Gid === 'function' ? ks2Gid(k) : k, N = typeof KS2_NM !== 'undefined' ? KS2_NM[k] : null;
  if (!N) return null;
  const e = ks2Mk(U.x + dx, U.z + dz, 'mob', 'blue', gid, { name: N[0], pers: N[1], cm: N[2], vv: 1 }); if (!e) return null;
  e.frf = true; e.frfU = U; e.frfK = k; e.frfNamed = true; e.ks2Named = k; e.ks2Title = e.ukTag = (typeof HG_TITLE !== 'undefined' && HG_TITLE[k]) || N[0];
  e.ks2Vk = (typeof KS2_VK !== 'undefined' && KS2_VK[k]) || null; e.hp = e.hpMax = 10;
  FRF.by[k] = e; FRF.real.push(e);
  if (typeof HG_RIDE !== 'undefined' && HG_RIDE[k] && typeof hgMount === 'function' && FRF.W) { try { const old = HG.W; HG.W = FRF.W; hgMount(e); HG.W = old; } catch (_) {} }
  const o = { U, team: 'blue', x: e.s.position.x, z: e.s.position.z, gid, w: 'bow', arch: true, medic: false, hp: 10, hpMax: 10, alive: true, real: e, named: true, hx: U.fx, hz: U.fz, cd: 1, atk: 0, flee: 0, k: U.mem.length, prof: e.prof, wi: FRF.wn.bow++ };
  e.frfO = o; U.mem.push(o); FRF.px.push(o); FRF.B.push(o); FRF.total.blue++; return e;
}

function frfWeapons() {
  if (!HG.propMat) {
    HG.propMat = new THREE.MeshBasicMaterial({ alphaTest: 0.45, side: THREE.DoubleSide, color: 0xffffff });
    new THREE.TextureLoader().load('assets/frames/props.webp?v=' + ASSET_V, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; HG.propMat.map = t; HG.propMat.needsUpdate = true; });
  }
  const n = 1600, yumi = hgPropMesh('yumi', n), xbow = hgPropMesh('xbow', n);
  stageRoot.add(yumi); stageRoot.add(xbow);
  return { yumi, xbow };
}

function frfStart() {
  FRF.on = true; frfReset(); frfLook(); CFG.maxBodies = Math.max(CFG.maxBodies || 0, 4000);
  FRF.lk = { blue: frfLooks('blue'), orange: frfLooks('orange') };
  FRF.W = frfWeapons();
  for (const [nm, lead, others, x, z, n, af] of FRF_UNITS) {
    const U = { name: nm, team: 'blue', x, z, tx: x, tz: z, fx: 0, fz: 1, n, mem: [], mor: 100, st: 'hold', lead: null, lk: lead, names: [], vice: null, confT: 0, dis: 0, flag: frfFlag('blue'), fm: 'yoko', lossSaid: 0, up: n };
    U.flag.position.set(x, frfH(x, z), z); FRF.UB.push(U);
    U.lead = frfMk(lead, U, 0, -10);
    U.names = others.map((k, j) => frfMk(k, U, (j - 1) * 3, -12 - j)).filter(Boolean);
    const rest = n - 1 - others.length, nMed = Math.max(4, Math.round(rest * 0.05)), nGuard = Math.max(0, Math.round(rest * (1 - af))) - nMed, nBow = rest - nMed - Math.max(0, nGuard);
    const cols = 22, gap = 1.55;
    let i = 0;
    const place = (w, medic, guard) => {
      const col = i % cols, row = (i / cols) | 0; i++;
      const px = x + (col - cols / 2) * gap + rand(-0.2, 0.2), pz = z - 8 - row * 1.45 + rand(-0.15, 0.15);
      return frfAdd(U, px, pz, w, { medic, guard });
    };
    for (let k = 0; k < nBow; k++) place('bow', false, false);
    for (let k = 0; k < Math.max(0, nGuard); k++) place('bow', false, true);   // 護衛も弓。突進はしない
    for (let k = 0; k < nMed; k++) place('bow', true, false);
  }
  for (const [nm, x, z, n] of FRF_FRU) {
    const U = { name: nm, team: 'orange', x, z, tx: x, tz: z, fx: 0, fz: -1, n, mem: [], mor: 100, st: 'hold', lead: null, lk: null, names: [], vice: null, confT: 0, dis: 0, flag: frfFlag('orange'), fm: 'yoko', lossSaid: 0, up: n };
    U.flag.position.set(x, frfH(x, z), z); FRF.UO.push(U);
    const cols = 20, gap = 1.5; let i = 0;
    for (let k = 0; k < n; k++) {
      const col = i % cols, row = (i / cols) | 0; i++;
      const px = x + (col - cols / 2) * gap + rand(-0.2, 0.2), pz = z + 4 + row * 1.5 + rand(-0.15, 0.15);
      frfAdd(U, px, pz, 'xbow', {});
    }
    // 隊長は実体（字幕の対象）
    const leadO = U.mem[Math.floor(U.mem.length / 2)];
    if (leadO) { const e = frfPromote(leadO, true); if (e) { U.lead = e; e.frfNamed = true; e.ks2Title = e.ukTag = nm + ' 隊長 ' + leadO.prof.name; e.hp = e.hpMax = 8; FRF.real.push(e); } }
  }
  const H = FRF.UB[0]; player.pos.set(H.x + 3, frfH(H.x, H.z - 20), H.z - 20); player.yaw = 0; player.pitch = -0.05; if (player.vel) player.vel.set(0, 0, 0); player.terrOk = null;
  showBanner('フランス人形編 第二幕', '長弓の野 ― 潮待ちの浜'); bannerTimer = 5;
  FRF.later.push([1.2, () => frfKing('フランスは浜で潮を待っている。満ちれば舟で逃げる。弓と砲で、それまでに削れ。槍先は出すな——近づくな、射て。')]);
  FRF.later.push([6.4, () => frfSay('sumi', '潮が満ちる前に、射尽くします。全隊、斉射の備えを。')]);
  FRF.later.push([10.2, () => frfSay('ojou', '破裂弾は人に当てず、手前で割れるよう仕組んでございますわ。')]);
  FRF.later.push([14.0, () => frfSay('fumi', '相手は弩と大盾です。焦らず、隙間を射ましょう。')]);
  frfAreaUI(true); const bar = $('frfTide'), vol = $('bFrfVolley'); if (bar) bar.style.display = 'block'; if (vol) vol.style.display = 'block';
  if (TEST) window.__frf = { FRF, frfCounts, frfUpdate, frfHurtMany, frfForceTide, frfForceWin, frfSetView, step: (n, dt) => { const d = dt || 0.1; for (let i = 0; i < n; i++) { time += d; frfUpdate(d); if (typeof updatePlayer === 'function') updatePlayer(d); } } };
}

function frfCounts() {
  let b = 0, o = 0;
  for (const p of FRF.px) { if (!p.alive) continue; if (p.team === 'blue') b++; else o++; }
  const capB = FRF.UB.filter(U => U.st !== 'gone' && U.up > 0).length, capO = FRF.UO.filter(U => U.st !== 'gone' && U.up > 0).length;
  const U = FRF.UB[FRF.view] || FRF.UB[0];
  FRF.cnt = { b, o, capB, capO, lostB: FRF.lostB, lostO: FRF.lostO, uName: U ? U.name : '', uUp: U ? U.up : 0, uN: U ? U.n : 0 };
  return FRF.cnt;
}
function frfLabel() {
  const c = FRF.cnt || frfCounts(), m = Math.floor(FRF.t / 60), s = Math.floor(FRF.t % 60);
  const tide = Math.round(FRF.tide * 100);
  return `${m}:${String(s).padStart(2, '0')} 味方${c.b} 敵${c.o}  ${c.uName} ${c.uUp}/${c.uN}  潮${tide}%`;
}

function frfAreaUI(build) {
  const el = $('frfArea'); if (!el) return;
  el.style.display = FRF.on && state === 'play' ? 'flex' : 'none';
  if (build) {
    el.innerHTML = '';
    FRF.UB.forEach((U, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.i = String(i); b.textContent = U.name.replace('隊', '');
      b.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); frfSetView(i); });
      el.appendChild(b);
    });
  }
  const ch = el.children;
  for (let i = 0; i < ch.length; i++) { const U = FRF.UB[i]; ch[i].className = i === FRF.view ? 'on' : ''; if (U) ch[i].title = U.name + '　残り ' + U.up + ' / ' + U.n; }
}

function frfSetView(i) {
  if (!FRF.UB[i]) return; FRF.view = i;
  const U = FRF.UB[i], z = U.z - 16;
  player.pos.set(U.x + 2, frfH(U.x, z), z); player.yaw = 0; player.pitch = -0.05; if (player.vel) player.vel.set(0, 0, 0);
  frfAreaUI(false); showBanner(U.name, '残り ' + U.up + ' / ' + U.n); bannerTimer = 2.2;
}

function frfVolley() {
  if (!FRF.on || state !== 'play' || FRF.done) return;
  const U = FRF.UB[FRF.view] || FRF.UB[0]; if (!U || U.st === 'gone' || U.st === 'rout') return;
  if (FRF.t < (U.volWait || 0)) { showBanner('斉射、まだ', '弓を引き直している'); bannerTimer = 1.6; return; }
  U.volWait = FRF.t + 9; let n = 0;
  for (const o of U.mem) if (o.alive && o.arch && !o.medic) { o.cd = rand(0, 0.35); n++; }
  showBanner(U.name + '、斉射', n + ' 人が弦を引く'); bannerTimer = 2.4;
  if (U.lk === 'sumi') frfSay('sumi', '斉射——撃て。');
  else if (U.lk === 'ojou') frfSay('ojou', 'よろしい、一斉にまいりますわ。');
  else if (U.lk === 'fumi') frfSay('fumi', '間を置かず、続けて。');
  else if (U.lk === 'sec2') frfSay('sec2', '早瀬隊、射ます！');
}

function frfCover(ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1e-6, L = Math.sqrt(L2);
  for (const c of FRF.covers) {
    const t = ((c.x - ax) * dx + (c.z - az) * dz) / L2, s = t * L; if (s < 0.6 || L - s < 0.3) continue;
    const px = ax + dx * t - c.x, pz = az + dz * t - c.z; if (px * px + pz * pz <= c.r * c.r) return c;
  }
  return null;
}

function frfNearestPavise(x, z, lim) {
  let best = null, bd = lim || 3;
  for (const P of FRF.pavise) { const d = Math.hypot(P.x - x, P.z - z); if (d < bd) { bd = d; best = P; } }
  return best;
}

function frfArrowFx(o, x, z, sure) {
  if (FRF.tr.length > (LITE ? 70 : 160)) return;
  const pp = player.pos; if ((o.x - pp.x) ** 2 + (o.z - pp.z) ** 2 > 280 * 280 && (x - pp.x) ** 2 + (z - pp.z) ** 2 > 280 * 280) return;
  const a = new V3(o.x, 1.55, o.z), miss = sure ? 0 : (o.w === 'xbow' ? 1.8 : 2.6);
  const b = new V3(x + rand(-miss, miss), 0.45, z + rand(-miss, miss)), d = a.distanceTo(b);
  const m = (typeof arrowWar !== 'undefined' ? arrowWar : (arrowTpl && arrowTpl.player)).clone(); m.scale.setScalar(o.w === 'xbow' ? 2.0 : 1.55); stageRoot.add(m);
  // 鉄の穂先（弩は太い）
  FRF.tr.push({ a, b, t: 0, T: Math.min(2.6, 0.28 + d / (o.w === 'xbow' ? 52 : 44)), h: Math.min(20, 1 + d * 0.18), m, src: o, stick: true, bolt: o.w === 'xbow' });
}

function frfTrTick(dt) {
  const Q = new V3();
  for (let i = FRF.tr.length - 1; i >= 0; i--) {
    const T = FRF.tr[i]; T.t += dt; const k = Math.min(1, T.t / T.T);
    const y = T.a.y + (T.b.y - T.a.y) * k + Math.sin(k * Math.PI) * T.h * 0.35;
    Q.set(T.a.x + (T.b.x - T.a.x) * k, y, T.a.z + (T.b.z - T.a.z) * k);
    if (T.m) { T.m.position.copy(Q); const dx = T.b.x - T.a.x, dy = (T.b.y - T.a.y) + Math.cos(k * Math.PI) * T.h * 0.35 * Math.PI / T.T * 0.02, dz = T.b.z - T.a.z; T.m.quaternion.setFromUnitVectors(Z, new V3(dx, dy, dz).normalize()); }
    if (k < 1) continue;
    FRF.tr.splice(i, 1);
    const hitC = frfCover(T.a.x, T.a.z, T.b.x, T.b.z);
    if (hitC && hitC.kind === 'pavise' && hitC.P) {
      frfStickPavise(hitC.P, T); continue;
    }
    if (hitC && (hitC.kind === 'take' || hitC.kind === 'stake')) { frfStickGround(T, true); continue; }
    if (T.m) { frfStickGround(T, false); }
  }
}

function frfStickPavise(P, T) {
  if (!T.m) return;
  const m = T.m; stageRoot.remove(m); P.g.add(m);
  m.position.set(rand(-0.4, 0.4), 0.5 + rand(0, 1.1), 0.06);
  m.rotation.set(rand(-0.2, 0.2), rand(-0.3, 0.3), rand(-0.5, 0.5));
  P.stuck++; FRF.stuck.push(m);
  if (FRF.stuck.length > (LITE ? 180 : 420)) { const old = FRF.stuck.shift(); if (old && old.parent) old.parent.remove(old); }
}

function frfStickGround(T, inCover) {
  if (!T.m) return; T.m.position.set(T.b.x, frfH(T.b.x, T.b.z) + 0.12, T.b.z);
  FRF.stuck.push(T.m); if (FRF.stuck.length > (LITE ? 180 : 420)) { const old = FRF.stuck.shift(); if (old && old.parent) old.parent.remove(old); }
}

function frfNear(x, z, team, r) {
  let best = null, bd = r;
  const M = FRF.grid, cx = Math.floor(x / 8), cz = Math.floor(z / 8), n = Math.ceil(r / 8), tm = team === 'blue' ? 0 : 1;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const L = M.get(((cx + i + 500) * 1000 + cz + j + 500) * 2 + tm); if (!L) continue;
    for (const o of L) { if (!o.alive) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
  }
  return best;
}

function frfGridBuild() {
  const M = new Map();
  for (const o of FRF.px) {
    if (!o.alive) continue;
    const k = ((Math.floor(o.x / 8) + 500) * 1000 + (Math.floor(o.z / 8) + 500)) * 2 + (o.team === 'blue' ? 0 : 1);
    let L = M.get(k); if (!L) { L = []; M.set(k, L); } L.push(o);
  }
  FRF.grid = M;
}

function frfHurt(o, dmg, byPlayer, from) {
  if (!o || !o.alive) return;
  if (o.real && isUp(o.real)) { damageEnemy(o.real, dmg, from || new V3(o.x, 1, o.z), false, null, null); o.hp = o.real.hp; if (!isUp(o.real) || o.real.hp <= 0) frfDie(o, byPlayer); return; }
  o.hp -= dmg; if (o.hp > 0) return;
  if (byPlayer) { if (o.team === 'orange') player.kills++; else player.allyKills = (player.allyKills || 0); }
  frfDie(o, byPlayer);
}

function frfDie(o, byPlayer) {
  if (!o.alive) return; o.alive = false; o.hp = 0;
  if (o.team === 'blue') FRF.lostB++; else FRF.lostO++;
  const U = o.U; if (U) { U.up = Math.max(0, (U.up || 0) - 1); if (U.lead && (U.lead === o.real || (U.lead.frfO === o))) frfLeaderLost(U); }
  if (o.real && isUp(o.real)) { try { damageEnemy(o.real, 99, new V3(o.x, 1, o.z), false, null, null); } catch (_) {} }
  // 倒れた体は消さない（実体化していれば toBodies、群れは倒れた絵）
}

function frfLeaderLost(U) {
  if (U.confT > 0) return; U.confT = 10; U.dis = Math.max(U.dis || 0, 8);
  if (U.lk && FRF.by[U.lk]) { /* 名のある隊長が倒れた */ }
  showBanner(U.name + '、指揮混乱', '副官の引き継ぎを待つ'); bannerTimer = 3;
}

function frfHandoff(U) {
  let e = (U.names || []).find(n => n && isUp(n));
  if (!e) {
    const o = U.mem.find(p => p.alive && p.real && isUp(p.real) && p.real !== U.lead);
    if (o) e = o.real;
  }
  if (e) { U.lead = e; U.vice = e; U.confT = 0; showBanner(U.name, (e.prof && e.prof.name ? e.prof.name : '副官') + 'が指揮を継ぐ'); bannerTimer = 3; return; }
  // 隣の隊へ合流
  const friends = (U.team === 'blue' ? FRF.UB : FRF.UO).filter(V => V !== U && V.st !== 'gone' && V.up > 0);
  friends.sort((a, b) => Math.hypot(a.x - U.x, a.z - U.z) - Math.hypot(b.x - U.x, b.z - U.z));
  const T = friends[0];
  if (T) {
    for (const o of U.mem) { if (!o.alive) continue; o.U = T; T.mem.push(o); T.n++; T.up++; }
    U.mem = []; U.up = 0; U.st = 'gone'; U.mergedTo = T; if (U.flag) U.flag.visible = false;
    showBanner(U.name + '、合流', T.name + 'の指揮下へ'); bannerTimer = 3;
  } else U.st = 'gone';
}

function frfHealTick(dt) {
  if ((FRF.healT = (FRF.healT || 0) - dt) > 0) return; FRF.healT = 0.8;
  for (const U of [...FRF.UB, ...FRF.UO]) {
    if (U.st === 'gone' || U.st === 'surr') continue;
    const med = U.mem.filter(o => o.alive && o.medic);
    if (!med.length) continue;
    const foe = U.team === 'blue' ? 'orange' : 'blue';
    const nearF = frfNear(U.x, U.z, foe, 25);
    if (nearF) continue;   // 敵が 25 m 以内なら救護に入れない
    for (const m of med) {
      const t = U.mem.find(o => o.alive && o !== m && o.hp < o.hpMax);
      if (!t) break;
      t.hp = Math.min(t.hpMax, t.hp + 1);
      if (t.real && isUp(t.real)) t.real.hp = t.hp;
    }
  }
}

function frfUnits(dt) {
  for (const U of [...FRF.UB, ...FRF.UO]) {
    if (U.st === 'gone') continue;
    let up = 0, hx = 0, hz = 0;
    for (const o of U.mem) if (o.alive) { up++; hx += o.x; hz += o.z; }
    U.up = up; if (up) { U.x = hx / up; U.z = hz / up; if (U.flag) U.flag.position.set(U.x, frfH(U.x, U.z), U.z); }
    if (!up) { U.st = 'gone'; if (U.flag) U.flag.visible = false; continue; }
    if (U.confT > 0) { U.confT -= dt; if (U.confT <= 0) frfHandoff(U); if (U.st === 'gone') continue; }
    const loss = 1 - up / Math.max(1, U.n);
    if (U.st === 'hold' && loss >= 0.3) { U.st = 'fall'; U.fbz = U.z + (U.team === 'blue' ? -28 : 28); U.fbx = U.x; }   // 3 割で退く
    if (U.st === 'fall') {
      // 敵が 25 m いなければ踏みとどまり、救護
      const foe = U.team === 'blue' ? 'orange' : 'blue';
      if (!frfNear(U.x, U.z, foe, 25) && loss < 0.45) { U.st = 'hold'; }
      // 追撃の上限：日本は杭の線より前へ出ない。フランスは盾の線より日本側へ進まない
    }
    if (loss >= 0.7) U.st = 'rout';
    if (U.st === 'rout') { U.fbz = U.team === 'blue' ? -130 : 110; }
  }
}

function frfRangedHit(o, t) {
  if (!t || !t.alive) return;
  const d = Math.hypot(t.x - o.x, t.z - o.z);
  const cover = frfCover(o.x, o.z, t.x, t.z);
  if (cover) {
    if (cover.kind === 'pavise') { if (Math.random() < 0.72) return; }   // 大盾に阻まれる
    else if (Math.random() < 0.45) return;
  }
  const acc = o.w === 'xbow' ? 0.42 : 0.38, drop = clamp(1 - d / 160, 0.2, 1);
  if (Math.random() > acc * drop) return;   // 外れ
  const dmg = o.w === 'xbow' ? (Math.random() < 0.35 ? 2 : 1) : 1;
  frfHurt(t, dmg, false, new V3(o.x, 1.4, o.z));
}

function frfSim(dt) {
  const A = FRF.px, n = A.length; if (!n) return;
  const parts = LITE ? 4 : 3, k = FRF.sim++ % parts, sdt = dt * parts;
  if (k === 0) frfGridBuild();
  for (let i = k; i < n; i += parts) {
    const o = A[i]; if (!o.alive || o.real) continue;
    const U = o.U, foe = o.team === 'blue' ? 'orange' : 'blue';
    if (o.atk > 0) o.atk -= sdt; if (o.cd > 0) o.cd -= sdt;
    let tx = U.x + o.ox, tz = U.z + o.oz, sp = 1.4;
    if (U.st === 'fall' || U.st === 'rout') { tx = (U.fbx != null ? U.fbx : U.x) + o.ox * 0.4; tz = U.fbz + o.oz * 0.3; sp = U.st === 'rout' ? 2.6 : 2.0; }
    else if (o.medic && U.st === 'hold') { tx = U.x + o.ox; tz = U.z + (U.team === 'blue' ? o.oz - 4 : o.oz + 4); }
    // フランスは盾の後ろに留まる。日本も杭より前へは出ない（追撃の上限）
    if (o.team === 'orange') tz = Math.max(tz, 24);
    if (o.team === 'blue') tz = Math.min(tz, -18);
    if (FRF.done && FRF.outcome === 'tide' && o.team === 'orange') { tz = 120; sp = 3.2; }   // 舟へ
    if (FRF.done && (FRF.outcome === 'win' || FRF.outcome === 'tide') && o.team === 'blue' && U.st !== 'rout') { tx = U.x + o.ox; tz = U.z + o.oz; sp = 0.6; }
    const dx = tx - o.x, dz = tz - o.z, dist = Math.hypot(dx, dz);
    if (dist > 0.1) { const s = Math.min(dist, sp * sdt); o.x += dx / dist * s; o.z += dz / dist * s; }
    // 射撃のみ。白兵には進まない
    if (FRF.done) continue;
    if (o.medic || o.guard) continue;
    if (o.arch && o.cd <= 0 && U.st !== 'rout' && U.confT <= 0) {
      const rng = o.w === 'xbow' ? 145 : 125;
      const t = frfNear(o.x + o.hx * 70, o.z + o.hz * 70, foe, 40) || frfNear(o.x, o.z, foe, rng);
      if (t && Math.hypot(t.x - o.x, t.z - o.z) < rng) {
        o.cd = o.w === 'xbow' ? rand(8.5, 13.5) : (U.volWait && FRF.t < U.volWait ? rand(6, 9) : rand(3.6, 6.4));
        o.atk = o.w === 'xbow' ? 1.6 : 0.55;   // 弩は引きとクランクが見えるくらい長く構える
        const ddx = t.x - o.x, ddz = t.z - o.z, dd = Math.hypot(ddx, ddz) || 1; o.hx = ddx / dd; o.hz = ddz / dd;
        frfArrowFx(o, t.x, t.z, false);
        // 着弾の判定は少し遅らせる
        const delay = Math.min(2.2, 0.3 + dd / 50);
        FRF.later.push([FRF.t + delay, () => { if (o.alive && t.alive) frfRangedHit(o, t); }]);
      } else o.cd = 0.8;
    }
  }
}

function frfPromote(o, keep) {
  if (!o || o.real) return o && o.real;
  const e = ks2Mk(o.x, o.z, o.arch ? 'archer' : 'mob', o.team, o.gid, o.prof); if (!e) return null;
  e.frf = true; e.frfO = o; e.frfU = o.U; e.hp = e.hpMax = Math.max(1, o.hp); e.figH = e.figH || ((o.prof && o.prof.cm) ? o.prof.cm / 100 : 1.62);
  e.s.rotation.y = e.face = e.faceWant = Math.atan2(o.hx || o.U.fx, o.hz || o.U.fz);
  if (o.prof) { e.prof = o.prof; e.P = PERS[o.prof.pers] || e.P; }
  if (o.team === 'orange') { e.ukTag = o.prof && o.prof.name; e.kind = 'archer'; e.ammo = 99; e.frCrank = 0; }
  else { e.kind = o.arch ? 'archer' : 'mob'; e.ammo = 99; if (o.medic) e.ukTag = '医務班 ' + (o.prof && o.prof.name || ''); }
  o.real = e; if (!keep) FRF.rl.push(e); return e;
}
function frfDemote(e) {
  const o = e.frfO, p = e.s.position; if (!o) return;
  o.x = p.x; o.z = p.z; o.hp = Math.max(1, e.hp); o.real = null; o.drawn = 0;
  const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1);
  e.state = 'down'; try { disposeNpc(e); } catch (_) {}
}
function frfLod(dt) {
  if ((FRF.lodT -= dt) > 0) return; FRF.lodT = 0.25;
  const pp = player.pos, Rin = LITE ? 20 : 28, Rout = Rin + 8, cap = LITE ? 50 : 100;
  for (let i = FRF.rl.length - 1; i >= 0; i--) {
    const e = FRF.rl[i], o = e.frfO;
    if (!isUp(e)) { if (o && o.alive) frfDie(o, false); FRF.rl.splice(i, 1); continue; }   // 倒れた本物は残す
    const p = e.s.position; o.x = p.x; o.z = p.z; o.hp = e.hp;
    if (!e.frfNamed && Math.hypot(p.x - pp.x, p.z - pp.z) > Rout) { frfDemote(e); FRF.rl.splice(i, 1); }
  }
  const C = [];
  const M = FRF.grid, cx = Math.floor(pp.x / 8), cz = Math.floor(pp.z / 8), n = Math.ceil(Rin / 8);
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const t of [0, 1]) {
    const L = M.get(((cx + i + 500) * 1000 + cz + j + 500) * 2 + t); if (!L) continue;
    for (const o of L) { if (!o.alive || o.real || o.named) continue; const d = Math.hypot(o.x - pp.x, o.z - pp.z); if (d < Rin) C.push([d, o]); }
  }
  C.sort((a, b) => a[0] - b[0]); for (const [, o] of C) { if (FRF.rl.length >= cap) break; frfPromote(o); }
}

function frfRealBrain(e, dt) {
  const o = e.frfO; if (!o) return;
  const U = o.U, p = e.s.position; o.x = p.x; o.z = p.z; o.hp = e.hp;
  if (!o.alive || !isUp(e)) return;
  if (e.sgkAct) { try { sgkPose(e, dt); } catch (_) {} }
  e.state = 'idle';
  let tx = U.x + (o.ox || 0), tz = U.z + (o.oz || 0);
  if (U.st === 'fall' || U.st === 'rout') { tx = (U.fbx != null ? U.fbx : U.x); tz = U.fbz; }
  if (o.team === 'orange') tz = Math.max(tz, 24);
  if (o.team === 'blue') tz = Math.min(tz, -18);
  if (FRF.done && FRF.outcome === 'tide' && o.team === 'orange') tz = 120;
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d > 0.4) { const sp = 1.6 * dt; p.x += dx / d * Math.min(d, sp); p.z += dz / d * Math.min(d, sp); e.faceWant = Math.atan2(dx, dz); e.state = 'walk'; }
  else e.faceWant = Math.atan2(o.hx || U.fx, o.hz || U.fz);
  e.s.position.y = frfH(p.x, p.z);
  if (o.arch && o.cd <= 0 && !FRF.done && U.st !== 'rout' && !o.medic) {
    const foe = o.team === 'blue' ? 'orange' : 'blue', rng = o.w === 'xbow' ? 145 : 125;
    const t = frfNear(p.x, p.z, foe, rng);
    if (t) {
      o.cd = o.w === 'xbow' ? rand(8.5, 13.5) : rand(3.6, 6.4); o.atk = o.w === 'xbow' ? 1.6 : 0.55;
      e.faceWant = Math.atan2(t.x - p.x, t.z - p.z); o.hx = Math.sin(e.faceWant); o.hz = Math.cos(e.faceWant);
      e.sgkAct = { k: 'aim', t: 0, T: o.w === 'xbow' ? 1.6 : 0.9 };
      if (o.w === 'xbow') e.frCrank = o.cd;
      frfArrowFx(o, t.x, t.z, false);
      const delay = Math.min(2.2, 0.3 + Math.hypot(t.x - p.x, t.z - p.z) / 50);
      FRF.later.push([FRF.t + delay, () => { if (o.alive && t.alive) frfRangedHit(o, t); }]);
    }
  }
  if (e.frCrank > 0) e.frCrank -= dt;
}

function frfDraw() {
  FRF.drawT++; const every = LITE ? 2 : 1; if (FRF.drawT % every) return;
  const cam = camera.position, Q = FRF_Q, pp = player.pos;
  for (const k in FRF.pg) {
    const G = FRF.pg[k]; if (!G || !G.im) continue;
    let n = 0, dn = 0;
    const list = G.list || [];
    for (const o of list) {
      if (o.real && isUp(o.real)) continue;   // 実体があるときは群れ絵を出さない
      if (!o.alive) {
        if (G.dn && dn < G.dn.count0 - 0 || G.dn) {
          // 倒れた絵（厚み）
          const hh = 0.5, ww = (G.h || 1.6) * (G.asp || 0.4);
          Q.position.set(o.x, frfH(o.x, o.z) + 0.04, o.z); Q.rotation.set(-Math.PI / 2, 0, Math.atan2(o.hx || 0, o.hz || 1)); Q.scale.set(ww, hh, 1); Q.updateMatrix();
          if (G.dn && dn < (G.dn.count0 || G.dn.count || 400)) { G.dn.setMatrixAt(dn++, Q.matrix); }
        }
        continue;
      }
      const dx = o.x - cam.x, dz = o.z - cam.z;
      const h = (G.h || 1.62), w = h * (G.asp || 0.4);
      Q.position.set(o.x, frfH(o.x, o.z), o.z);
      Q.rotation.set(0, Math.atan2(dx, dz) + Math.PI, 0);
      Q.scale.set(w, h, 1); Q.updateMatrix();
      if (n < (G.cap || 700)) { G.im.setMatrixAt(n, Q.matrix); n++; }
    }
    G.im.count = n; G.im.instanceMatrix.needsUpdate = true;
    if (G.dn) { G.dn.count = dn; G.dn.instanceMatrix.needsUpdate = true; }
  }
  // 武器（弓・弩）
  const W = FRF.W; if (W) {
    let nb = 0, nx = 0;
    const aimY = 1.15;
    for (const o of FRF.px) {
      if (!o.alive || (o.real && isUp(o.real))) continue;
      const mesh = o.w === 'xbow' ? W.xbow : W.yumi; if (!mesh) continue;
      const raised = o.atk > 0;
      Q.position.set(o.x + (o.hx || 0) * 0.35, frfH(o.x, o.z) + (raised ? 1.25 : 1.05), o.z + (o.hz || 1) * 0.2);
      Q.rotation.set(raised ? -0.15 : 0.4, Math.atan2(o.hx || 0, o.hz || 1), raised && o.w === 'xbow' && o.cd > 6 ? Math.sin(FRF.t * 8) * 0.6 : 0);   // 弩のクランク
      Q.scale.set(1.1, 1.1, 1.1); Q.updateMatrix();
      if (o.w === 'xbow') { if (nx < mesh.count) mesh.setMatrixAt(nx++, Q.matrix); }
      else { if (nb < mesh.count) mesh.setMatrixAt(nb++, Q.matrix); }
    }
    if (W.yumi) { for (let i = nb; i < Math.min(W.yumi.count, nb + 30); i++) W.yumi.setMatrixAt(i, FRF_Z0); W.yumi.instanceMatrix.needsUpdate = true; }
    if (W.xbow) { for (let i = nx; i < Math.min(W.xbow.count, nx + 30); i++) W.xbow.setMatrixAt(i, FRF_Z0); W.xbow.instanceMatrix.needsUpdate = true; }
  }
}

function frfAimOffPeople(x, z, minD) {
  minD = minD || 2.6;
  for (let k = 0; k < 8; k++) {
    let hit = false;
    for (const o of FRF.O) {
      if (!o.alive) continue;
      if (Math.hypot(o.x - x, o.z - z) < minD) { hit = true; break; }
    }
    if (!hit) return [x, z];
    x += rand(-3.2, 3.2); z += rand(-2.4, 2.4);
  }
  return [x + 3.0, z + 2.2];
}

function frfFireGun(G) {
  if (!FRF.O.length) return;
  // フランスの戦列の手前・脇。人に直撃させず、2.6 m 以上離して割る
  const t = FRF.O[(Math.random() * FRF.O.length) | 0];
  if (!t) return;
  let x = t.x + rand(-6, 6), z = t.z - rand(3, 8);
  [x, z] = frfAimOffPeople(x, z, 2.6);
  const gy = frfH(x, z), air = Math.random() < 0.45, d = Math.hypot(x - G.x, z - G.z);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.2, 32), frfMats().ring.clone());
  ring.rotation.x = -Math.PI / 2; ring.position.set(x, gy + 0.06, z); ring.renderOrder = 3; stageRoot.add(ring);
  FRF.shells.push({ x, z, gy, y: air ? rand(2.4, 3.6) : 0.25, air, t: 0, T: 1.15 + d / 80, ring, whist: false });
  // 砲口の煙
  puff(new V3(G.x + 1.2, 1.0, G.z), 0xddd8cc, 8, 0.5, 3, 0.4);
  const o = Sfx.at && Sfx.at(new V3(G.x, 1, G.z), 80, 1.0); if (o) { Sfx.tone('sine', 90, 40, 0.5, 0.7, 0, o); Sfx.noiseBurst(0.3, 'lowpass', 800, 40, 0.6, 1, 0, o); }
}

function frfBurst(S) {
  const gy = S.gy || 0, P = new V3(S.x, gy + S.y, S.z), G0 = new V3(S.x, gy + 0.15, S.z), dP = Math.hypot(S.x - player.pos.x, S.z - player.pos.z);
  if (typeof uk2Flash === 'function') uk2Flash(P, S.air ? 5.5 : 4, 0.14);
  puff(P, 0xfff0c0, 5, 0.6, 7, 0.12); puff(P, 0x3a3631, S.air ? 14 : 10, S.air ? 1.5 : 1.2, 2.2, 3.2); puff(P, 0x7d776c, 9, 1.0, 3.6, 2.2); puff(P, 0x1e1e1e, 22, 0.05, 15, 0.45);
  if (!S.air || S.y < 3) { puff(G0, 0xcdb88e, 18, 1.0, 5.5, 2.0); puff(G0, 0xb9a57c, 10, 0.25, 8, 1.2); }
  const o = Sfx.at && Sfx.at(P, 320, 1.7); if (o) { Sfx.noiseBurst(1.1, 'lowpass', 1600, 50, 1.0, 0.7, 0, o); Sfx.tone('sine', 78, 26, 0.9, 0.95, 0, o); }
  if (dP < 26) player.shake = Math.max(player.shake || 0, clamp(0.5 - dP * 0.018, 0.05, 0.45));
  const R = S.air ? 9 : 7.5; let nh = 0;
  for (const e of FRF.O) {
    if (!e.alive) continue;
    const d = Math.hypot(e.x - S.x, e.z - S.z); if (d > R || d < 2.6) continue;   // 直撃なし。2.6 m 未満は破片も届かない扱い
    if (frfCover(S.x, S.z, e.x, e.z)) continue;   // 大盾・竹束の陰は破片が届かない
    const k = 1 - d / R; if (Math.random() < 0.15 + 0.6 * k * k && nh++ < 4) frfHurt(e, k > 0.75 ? 2 : 1, false, P);
  }
  if (dP < 3.2 && !player.god && !frfCover(S.x, S.z, player.pos.x, player.pos.z) && dP >= 2.6) hurtPlayer(3);
}

function frfShellTick(dt) {
  for (const S of FRF.shells) {
    S.t += dt;
    if (!S.whist && S.T - S.t < 1.0) { S.whist = true; const o = Sfx.at && Sfx.at(new V3(S.x, 2, S.z), 90, 1.0); if (o) { Sfx.tone('sine', 1700, 480, 1.0, 0.07, 0, o); } }
    const k = S.t / S.T; if (S.ring) { S.ring.material.opacity = 0.25 + 0.55 * k; S.ring.scale.setScalar(1.6 - 0.7 * k + Math.sin(time * 14) * 0.05); }
    if (S.t >= S.T) { frfBurst(S); if (S.ring) { stageRoot.remove(S.ring); if (S.ring.material) S.ring.material.dispose(); } S.done = true; }
  }
  FRF.shells = FRF.shells.filter(S => !S.done);
  if (!FRF.done) for (const G of FRF.guns) { G.cd -= dt; if (G.cd <= 0) { G.cd = rand(16, 26); frfFireGun(G); } }
}

function frfTideTick(dt) {
  if (FRF.done && FRF.outcome !== 'tide') { /* 勝ち後も潮は見た目だけ進めてよいが、判定はしない */ }
  else FRF.tide = Math.min(1, FRF.t / Math.max(30, FRF.tideT));
  const shore = 100 - FRF.tide * 48;   // 水際が浜・フランス陣へ進む
  if (FRF.sea) FRF.sea.position.z = shore + 70;
  if (FRF.foam) { FRF.foam.position.z = shore; FRF.foam.position.y = 0.05 + Math.sin(FRF.t * 1.4) * 0.03; }
  for (const b of FRF.boats) { if (b) b.position.y = 0.08 + Math.sin(FRF.t * 1.1 + b.position.x) * 0.06; }
  const fill = $('frfTideFill'), txt = $('frfTideTxt');
  if (fill) fill.style.width = Math.round(FRF.tide * 100) + '%';
  if (txt) txt.textContent = FRF.tide < 0.33 ? '引き潮' : FRF.tide < 0.7 ? '潮、差し始める' : FRF.tide < 1 ? '満潮が近い' : '満潮';
}

function frfResultHtml() {
  const c = frfCounts();
  return `長弓の野：味方 残り <b>${c.b}</b> / ${FRF.total.blue}　／　フランス 残り <b>${c.o}</b> / ${FRF.total.orange}　／　殿の撃破 <b>${player.kills}</b>　／　潮 ${Math.round(FRF.tide * 100)}%`;
}

function frfCheckEnd() {
  if (FRF.done || HOLDEND.on) return;
  const c = frfCounts(), frac = FRF.lostO / Math.max(1, FRF.total.orange);
  if (frac >= FRF_WIN && FRF.tide < 1) {
    FRF.done = true; FRF.outcome = 'win';
    for (const U of FRF.UO) if (U.st !== 'gone') U.st = 'rout';
    showBanner('勝ち', 'フランス軍は潮を待たずして潰えた'); bannerTimer = 6;
    holdEnd(true, '勝ち', 'フランス軍は潮を待たずして潰えた', frfResultHtml());
    return;
  }
  if (FRF.tide >= 1) {
    FRF.done = true; FRF.outcome = 'tide';
    for (const U of FRF.UO) { U.st = 'rout'; U.fbz = 120; }
    showBanner('引き分け', '潮が満ち、フランス軍は舟で退いた'); bannerTimer = 6;
    holdEnd(false, '引き分け', '潮が満ち、フランス軍は舟で退いた', frfResultHtml());
  }
}

function frfLater() {
  const L = FRF.later; if (!L.length) return;
  for (let i = L.length - 1; i >= 0; i--) if (FRF.t >= L[i][0]) { const fn = L[i][1]; L.splice(i, 1); try { fn(); } catch (err) { console.warn(err); } }
}

function frfUpdate(dt) {
  if (!FRF.on || state !== 'play') return;
  dt = Math.min(dt, 0.1); FRF.t += dt;
  frfLater(); frfUnits(dt); frfHealTick(dt); frfSim(dt); frfTrTick(dt); frfShellTick(dt); frfTideTick(dt); frfLod(dt);
  for (const e of FRF.rl) if (isUp(e)) frfRealBrain(e, dt);
  for (const e of FRF.real) if (isUp(e) && e.frfNamed) frfRealBrain(e, dt);
  frfDraw(); frfCounts(); frfAreaUI(false); frfCheckEnd();
}

function frfPickLive(o, rayDir, bt) {
  if (!FRF.on || !FRF.px) return null;
  const hl2 = rayDir.x * rayDir.x + rayDir.z * rayDir.z || 1e-6; let best = null;
  for (const p of FRF.px) {
    if (!p.alive || p.real) continue;
    const ex = p.x - o.x, ez = p.z - o.z, t = (ex * rayDir.x + ez * rayDir.z) / hl2;
    if (t <= 0 || t > bt) continue;
    const cx = o.x + rayDir.x * t - p.x, cz = o.z + rayDir.z * t - p.z;
    if (cx * cx + cz * cz < 0.4 * 0.4) { bt = t; best = frfLiveFake(p); }
  }
  return best;
}
function frfLiveFake(p) {
  const G = GIRLS[p.gid]; if (!p.prof || !p.prof.name) p.prof = p.team === 'orange' ? frfFrProf() : makeProfile();
  const pr = p.prof;
  return { frfFake: 1, frfO: p, frfU: p.U, state: p.alive ? 'idle' : 'down', team: p.team, spr: G && G.spr, prof: pr, P: PERS[pr.pers] || PERS[PERS_KEYS[0]], kind: p.arch ? 'archer' : 'mob', hp: p.hp, hpMax: p.hpMax || 5, figH: 1.65, s: { position: new V3(p.x, frfH(p.x, p.z), p.z) }, baseY: frfH(p.x, p.z), crouch: 0, ukTag: p.medic ? '医務班 ' + pr.name : (p.team === 'orange' ? pr.name : undefined) };
}
function frfHoverHtml(t, pic) {
  const U = t.frfU || (t.frfO && t.frfO.U), dead = t.state === 'down' || (t.frfO && !t.frfO.alive);
  const col = t.team === 'blue' ? '#7cc0ff' : '#ffa040', name = (t.prof && t.prof.name) || t.ukTag || (t.team === 'blue' ? '侍女' : 'フランス');
  const hp = t.frfO ? t.frfO.hp : t.hp, hpMax = t.frfO ? (t.frfO.hpMax || 5) : (t.hpMax || 5);
  const cmd = U ? (U.mergedTo ? U.mergedTo.name + 'の指揮下' : (U.confT > 0 ? U.name + '（指揮混乱）' : U.name)) : '';
  return (pic ? `<img src="${pic}" alt="">` : '') + `<u style="color:${col}">${cmd}</u><b>${name}</b>` + (dead ? '<em>倒れた</em>' : `<i style="width:${Math.max(0, (hp || 0) / (hpMax || 5) * 100)}%;background:${t.team === 'blue' ? '#5ab0ff' : '#ffb040'}"></i>`);
}
function frfArrowHit(p0, sx, sz, sl, sy) {
  let best = null, bt = 2;
  const cx = Math.floor(p0.x / 8), cz = Math.floor(p0.z / 8);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const tm of [1, 0]) {
    const L = FRF.grid.get(((cx + i + 500) * 1000 + cz + j + 500) * 2 + tm); if (!L) continue;
    for (const o of L) {
      if (!o.alive || o.real) continue;
      const t = clamp(((o.x - p0.x) * sx + (o.z - p0.z) * sz) / sl, 0, 1), d = Math.hypot(p0.x + sx * t - o.x, p0.z + sz * t - o.z), y = p0.y + sy * t;
      if (d < 0.34 && y > 0 && y < 1.62 && t < bt) { bt = t; best = o; }
    }
  }
  // 大盾
  if (!best) {
    const endx = p0.x + sx, endz = p0.z + sz, c = frfCover(p0.x, p0.z, endx, endz);
    if (c && c.kind === 'pavise') return { pavise: c.P, t: 0.5 };
  }
  return best ? { o: best, t: bt } : null;
}

function frfHurtMany(team, n) {
  const L = (team === 'orange' ? FRF.O : FRF.B).filter(o => o.alive);
  for (let i = 0; i < n && L.length; i++) { const o = L.pop(); frfHurt(o, 99, false); }
}
function frfForceWin() { FRF.tideT = Math.max(FRF.t + 40, 80); frfHurtMany('orange', Math.ceil(FRF.total.orange * 0.52)); frfCheckEnd(); }
function frfForceTide() { FRF.tideT = Math.max(8, FRF.t + 2); FRF.t = FRF.tideT; FRF.tide = 1; frfCheckEnd(); }

