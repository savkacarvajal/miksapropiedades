// Recorrido 3D ilustrativo de una propiedad.
// Genera una maqueta esquemática a partir de dormitorios, baños y amenidades (sin inventar
// distribución real): no sustituye fotos ni visita presencial. Ver disclaimer en recorrido3d.html.
import * as THREE from '../vendor/three/three.module.min.js';
import { OrbitControls } from '../vendor/three/OrbitControls.js';

const UNIT_GAP = 0.6;
const WALL_H = 2.6;
const WALL_T = 0.12;

// Ambientes interiores reconocidos (amenidad → sala cerrada). Lo que no está aquí no se dibuja:
// preferimos omitir antes que inventar una pieza que la propiedad no declara.
const INTERIOR_SPECS = {
  'Sala / comedor': { w: 4.6, d: 4.0, color: 0xEFE3D2, furniture: muebleSala },
  'Cocina': { w: 3.6, d: 3.2, color: 0xE9DCC4, furniture: muebleCocina },
  'Cocina ampliada': { w: 4.2, d: 3.4, color: 0xE9DCC4, furniture: muebleCocina },
  'Área de lavado': { w: 2.6, d: 2.2, color: 0xE3D6C0, furniture: muebleLavado },
  'Lavandería': { w: 2.6, d: 2.2, color: 0xE3D6C0, furniture: muebleLavado },
};
// Amenidades exteriores: se dibujan como un paño abierto (sin paredes), por ser espacios al aire libre.
const EXTERIOR_SPECS = {
  'Quincho': { w: 4.0, d: 3.6, color: 0x8FA06C, furniture: muebleQuincho },
  'Estacionamiento': { w: 4.6, d: 2.8, color: 0xBDB2A3, furniture: muebleAuto },
  'Patio pequeño': { w: 3.4, d: 3.0, color: 0x92AE6E, furniture: muebleJardin },
  'Antejardín': { w: 3.0, d: 2.4, color: 0x92AE6E, furniture: muebleJardin },
  'Bodega exterior': { w: 2.4, d: 2.2, color: 0xCBB996, furniture: muebleBodega },
  'Terraza/Balcón': { w: 3.2, d: 2.6, color: 0xCBB996, furniture: null },
  'Piscina': { w: 4.4, d: 2.8, color: 0x5CA7CB, furniture: null },
};

function listaAmbientes(a) {
  const interior = [], exterior = [];
  (a.amenidades || []).forEach(nombre => {
    if (INTERIOR_SPECS[nombre]) interior.push(Object.assign({ label: nombre }, INTERIOR_SPECS[nombre]));
    else if (EXTERIOR_SPECS[nombre]) exterior.push(Object.assign({ label: nombre }, EXTERIOR_SPECS[nombre]));
  });
  const dorm = parseInt(a.dormitorios, 10) || 0;
  for (let i = 1; i <= dorm; i++) interior.push({ label: 'Dormitorio' + (dorm > 1 ? ' ' + i : ''), w: 3.4, d: 3.2, color: 0xEADFCB, furniture: muebleDormitorio });
  const banos = parseInt(a.banos, 10) || 0;
  for (let i = 1; i <= banos; i++) interior.push({ label: 'Baño' + (banos > 1 ? ' ' + i : ''), w: 2.2, d: 2.0, color: 0xE7EDEA, furniture: muebleBano });
  interior.forEach(r => { r.tipo = 'interior'; });
  exterior.forEach(r => { r.tipo = 'exterior'; });
  return interior.concat(exterior);
}

function layout(rooms) {
  let x = 0;
  const interior = rooms.filter(r => r.tipo === 'interior');
  const exterior = rooms.filter(r => r.tipo === 'exterior');
  interior.forEach(r => { r.x = x + r.w / 2; r.z = 0; x += r.w + UNIT_GAP; });
  const profInterior = interior.length ? Math.max(...interior.map(r => r.d)) : 0;
  let xe = 0;
  exterior.forEach(r => { r.x = xe + r.w / 2; r.z = profInterior / 2 + 2.4 + r.d / 2; xe += r.w + UNIT_GAP; });
  return rooms;
}

// ── Mobiliario esquemático (formas simples, no representan muebles reales) ──
function muebleDormitorio(g, w, d) {
  const cama = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.8, w * 0.5), 0.5, Math.min(2.0, d * 0.55)), new THREE.MeshStandardMaterial({ color: 0xC97B63 }));
  cama.position.set(-w * 0.15, 0.25, -d * 0.15);
  g.add(cama);
  const velador = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: 0x8A6A4B }));
  velador.position.set(Math.min(w * 0.4, -w * 0.15 + 1.1), 0.2, -d * 0.4);
  g.add(velador);
}
function muebleBano(g, w, d) {
  const tina = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 1.1), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
  tina.position.set(-w * 0.22, 0.25, -d * 0.2);
  g.add(tina);
  const lavamanos = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xFFFFFF }));
  lavamanos.position.set(w * 0.22, 0.25, d * 0.15);
  g.add(lavamanos);
}
function muebleSala(g, w, d) {
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.85), new THREE.MeshStandardMaterial({ color: 0x8A6A4B }));
  mesa.position.set(0, 0.21, 0.3);
  g.add(mesa);
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.0, w * 0.5), 0.5, 0.7), new THREE.MeshStandardMaterial({ color: 0x7A8B99 }));
  sofa.position.set(0, 0.25, -d / 2 + 0.55);
  g.add(sofa);
}
function muebleCocina(g, w, d) {
  const mueble = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.9, 0.6), new THREE.MeshStandardMaterial({ color: 0xB7C4C2 }));
  mueble.position.set(0, 0.45, -d / 2 + 0.35);
  g.add(mueble);
}
function muebleLavado(g, w, d) {
  const lavadora = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.85, 0.6), new THREE.MeshStandardMaterial({ color: 0xE7E7E7 }));
  lavadora.position.set(-w / 2 + 0.4, 0.42, -d / 2 + 0.4);
  g.add(lavadora);
}
function muebleQuincho(g, w, d) {
  const mesa = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.45, 16), new THREE.MeshStandardMaterial({ color: 0x8A6A4B }));
  mesa.position.set(0, 0.22, 0);
  g.add(mesa);
  const asador = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.7, 12), new THREE.MeshStandardMaterial({ color: 0x4B4039 }));
  asador.position.set(w / 2 - 0.6, 0.35, -d / 2 + 0.6);
  g.add(asador);
}
function muebleAuto(g, w, d) {
  const auto = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.8, w * 0.4), 0.5, Math.min(3.8, d * 0.85)), new THREE.MeshStandardMaterial({ color: 0x6B7F8C }));
  auto.position.set(0, 0.25, 0);
  g.add(auto);
}
function muebleJardin(g, w, d) {
  for (let i = 0; i < 3; i++) {
    const arbusto = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 10), new THREE.MeshStandardMaterial({ color: 0x4D7A3E }));
    arbusto.position.set(-w / 2 + 0.5 + i * ((w - 1) / 2), 0.3, d / 2 - 0.5);
    g.add(arbusto);
  }
}
function muebleBodega(g, w, d) {
  const caja = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 1.2, d - 0.6), new THREE.MeshStandardMaterial({ color: 0x9C7F57 }));
  caja.position.set(0, 0.6, 0);
  g.add(caja);
}

function etiqueta(texto) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(31,26,22,0.82)';
  const r = 24, w = canvas.width - 16, h = canvas.height - 16, x = 8, y = 8;
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
  ctx.font = '700 46px sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(texto, canvas.width / 2, canvas.height / 2);
  const tex = new THREE.CanvasTexture(canvas);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  spr.scale.set(2.6, 0.65, 1);
  spr.position.set(0, 2.5, 0);
  spr.renderOrder = 10;
  return spr;
}

function construirAmbientes(scene, rooms) {
  rooms.forEach(r => {
    const g = new THREE.Group();
    g.position.set(r.x, 0, r.z);
    const piso = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.12, r.d), new THREE.MeshStandardMaterial({ color: r.color }));
    piso.position.y = -0.06;
    g.add(piso);
    if (r.tipo === 'interior') {
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xFBF4EC });
      const norte = new THREE.Mesh(new THREE.BoxGeometry(r.w, WALL_H, WALL_T), wallMat);
      norte.position.set(0, WALL_H / 2, -r.d / 2);
      g.add(norte);
      const oeste = new THREE.Mesh(new THREE.BoxGeometry(WALL_T, WALL_H, r.d), wallMat);
      oeste.position.set(-r.w / 2, WALL_H / 2, 0);
      g.add(oeste);
      const este = oeste.clone();
      este.position.x = r.w / 2;
      g.add(este);
      // sin muro al sur: es la entrada hacia el pasillo frontal
    }
    if (r.furniture) r.furniture(g, r.w, r.d);
    g.add(etiqueta(r.label));
    scene.add(g);
  });
}

// Monta el recorrido 3D en `container` para la propiedad `a`. Devuelve null si no hay
// ambientes que mostrar o si WebGL no está disponible.
export function montarRecorrido3D(container, a) {
  const rooms = layout(listaAmbientes(a));
  if (!rooms.length) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (e) {
    return null;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xFDF8F4);

  const anchoTotal = Math.max(...rooms.map(r => r.x + r.w / 2)) + 4;
  const fondoTotal = Math.max(...rooms.map(r => r.z + r.d / 2)) + 4;
  const terreno = new THREE.Mesh(new THREE.PlaneGeometry(anchoTotal * 1.6, fondoTotal * 1.6), new THREE.MeshStandardMaterial({ color: 0xE7DCCB }));
  terreno.rotation.x = -Math.PI / 2;
  terreno.position.set(anchoTotal / 2 - 2, -0.12, fondoTotal / 2 - 2);
  scene.add(terreno);

  scene.add(new THREE.AmbientLight(0xffffff, 0.85));
  const sol = new THREE.DirectionalLight(0xffffff, 0.85);
  sol.position.set(8, 14, 6);
  scene.add(sol);

  construirAmbientes(scene, rooms);

  const centro = new THREE.Vector3(
    rooms.reduce((s, r) => s + r.x, 0) / rooms.length, 0,
    rooms.reduce((s, r) => s + r.z, 0) / rooms.length
  );
  const camera = new THREE.PerspectiveCamera(55, Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1), 0.1, 100);
  camera.position.set(centro.x - 2, 9, centro.z + 10);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.textContent = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(centro.x, 1, centro.z);
  controls.minDistance = 2;
  controls.maxDistance = 30;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.update();

  let vuelo = null;
  function volarA(pos, target, ms) {
    const p0 = camera.position.clone(), t0 = controls.target.clone(), t1 = performance.now();
    if (vuelo) cancelAnimationFrame(vuelo);
    (function paso(now) {
      const k = Math.min(1, (now - t1) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      camera.position.lerpVectors(p0, pos, e);
      controls.target.lerpVectors(t0, target, e);
      controls.update();
      vuelo = k < 1 ? requestAnimationFrame(paso) : null;
    })(t1);
  }

  function irA(room) {
    if (!room) { volarA(new THREE.Vector3(centro.x - 2, 9, centro.z + 10), new THREE.Vector3(centro.x, 1, centro.z), 700); return; }
    if (room.tipo === 'interior') volarA(new THREE.Vector3(room.x, 1.6, room.z + room.d / 2 - 0.5), new THREE.Vector3(room.x, 1.5, room.z - room.d / 4), 700);
    else volarA(new THREE.Vector3(room.x, 1.7, room.z + room.d / 2 + 1.5), new THREE.Vector3(room.x, 1.2, room.z), 700);
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let vivo = true;
  (function render() {
    if (!vivo) return;
    requestAnimationFrame(render);
    controls.update();
    renderer.render(scene, camera);
  })();

  return { rooms, irA, destruir() { vivo = false; ro.disconnect(); renderer.dispose(); } };
}

// ── Arranque de la página ──
(function () {
  const id = new URLSearchParams(window.location.search).get('id') || '';
  const a = typeof getPorId === 'function' ? getPorId(id) : null;
  const rooms = a ? layout(listaAmbientes(a)) : [];
  if (!a || !rooms.length) { $id('r3-nf').hidden = false; return; }

  document.title = 'Recorrido 3D — ' + (a.titulo || 'Propiedad') + ' — miksapropiedades';
  $id('crumb').textContent = 'Recorrido 3D';
  $id('r3-titulo').textContent = 'Recorrido 3D — ' + (a.titulo || 'Propiedad');
  $id('r3-sub').textContent = (a.sector || '') + ' · Código ' + a.id;
  $id('r3-volver').href = 'propiedad.html?id=' + encodeURIComponent(a.id);
  $id('r3-content').hidden = false;

  const motor = montarRecorrido3D($id('r3-canvas'), a);
  if (!motor) {
    $id('r3-content').hidden = true;
    $id('r3-nf').hidden = false;
    $id('r3-nf').querySelector('p').textContent = 'Tu navegador no pudo mostrar el recorrido 3D (requiere WebGL).';
    return;
  }

  const cont = $id('r3-rooms');
  const btnTodo = el('button', { type: 'button', class: 'btn btn-ghost on' }, ['Vista general']);
  cont.appendChild(btnTodo);
  const botones = [btnTodo];
  motor.rooms.forEach(r => {
    const b = el('button', { type: 'button', class: 'btn btn-ghost' }, [r.label]);
    botones.push(b);
    cont.appendChild(b);
    b.addEventListener('click', () => {
      botones.forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      motor.irA(r);
    });
  });
  btnTodo.addEventListener('click', () => {
    botones.forEach(x => x.classList.remove('on'));
    btnTodo.classList.add('on');
    motor.irA(null);
  });
})();
