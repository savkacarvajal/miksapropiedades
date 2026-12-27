// Recorrido 3D de MP-001 (casa): se arma la maqueta a partir de amenidades/dormitorios/baños.
__run(async T => {
  await T.sleep(1000);
  T.ok('contenido visible, no-encontrada oculto', !$id('r3-content').hidden && $id('r3-nf').hidden);
  const canvas = $id('r3-canvas').querySelector('canvas');
  T.ok('se creó un <canvas> WebGL', !!canvas && canvas.width > 0 && canvas.height > 0);
  const botones = [...$id('r3-rooms').querySelectorAll('button')];
  T.eq('9 ambientes + "Vista general"', botones.length, 10);
  T.ok('incluye Dormitorio 1 y Baño', botones.some(b => b.textContent === 'Dormitorio 1') && botones.some(b => b.textContent === 'Baño'));
  T.ok('incluye Quincho (exterior) y Cocina (interior)', botones.some(b => b.textContent === 'Quincho') && botones.some(b => b.textContent === 'Cocina'));
  T.ok('"Vista general" empieza activo', botones[0].textContent === 'Vista general' && botones[0].classList.contains('on'));
  botones[2].click();
  await T.sleep(50);
  T.ok('al elegir un ambiente, queda marcado como activo', botones[2].classList.contains('on') && !botones[0].classList.contains('on'));
  T.ok('enlace de vuelta a la ficha', $id('r3-volver').getAttribute('href') === 'propiedad.html?id=MP-001');
});
