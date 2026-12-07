'use strict';

function fieldPlace(im,tr) {
  if (!im) return tr('Falta identificar la pieza en una imagen.','The illustrated example is still to be identified.');
  if (im.id === 'IMG-014') return 'El Tajín';
  const place = /^(El Tajín|Serafín|Isla de Sacrificios|Morgadal Grande|Santa Luisa|Cerro Grande)\b/i.exec(im.procedencia)?.[1];
  if (place || im.procedencia.startsWith('Zona arqueológica de El Tajín')) return place || 'El Tajín';
  if (im.procedencia.startsWith('Colección de estudio del Proyecto Tajín')) return tr('El dibujo no indica el lugar exacto.','The drawing does not give an exact location.');
  return im.procedencia;
}
