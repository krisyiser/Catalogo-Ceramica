'use strict';

// Observation prompts refer to the published figure, even when several names share it.
function fieldPrompt(im, t, tr) {
  const prompts = {
    'IMG-020': ['¿Qué significa «trípode»?', 'Quiere decir que el vaso tenía tres apoyos. En la foto se conserva solo una parte del vaso.', 'What does “tripod” mean?', 'It means the vessel had three supports. Only part of the vessel survives in this photograph.'],
    'IMG-022': ['¿Qué tienen en común estos nombres?', 'Los dos nombres mencionan el color café. La lámina reúne ejemplos de dos tipos distintos.', 'What do the two names have in common?', 'Both names mention brown. The plate brings together examples of two different types.'],
    'IMG-024': ['¿Toda la lámina muestra el mismo tipo?', 'El pie distingue dos nombres. Busca «Rojo sobre Bayo o Blanco» y «Café-grisáceo».', 'Does the whole plate show one type?', 'The caption distinguishes two names. Look for “Rojo sobre Bayo o Blanco” and “Café-grisáceo”.'],
    'IMG-032': ['¿Hay una sola clase de vasija?', 'La lámina junta trozos de distintas vasijas. Un cajete es un cuenco, como un plato hondo.', 'Is there just one kind of vessel?', 'This plate brings together pieces of different vessels. A cajete is a bowl, like a deep dish.'],
    'IMG-042': ['¿Qué parte te ayudaría a levantar el jarro?', 'Busca las asas. Fíjate en el espacio que dejan entre ellas y la pared del jarro.', 'What would help you pick up the jug?', 'Look for the handles. Notice the space between a handle and the side of the jug.'],
    'IMG-040': ['¿Hacia dónde se curva el cuello?', 'En algunos dibujos el cuello se abre hacia fuera. Sigue la línea desde abajo hasta el borde.', 'Which way does the neck curve?', 'In some drawings the neck flares out. Trace the line from below up to the rim.'],
    'IMG-153': ['¿Cómo cambia el borde de un dibujo a otro?', 'Compara dos de los ocho perfiles. Un perfil muestra cómo se ve la pared de la pieza de lado.', 'How does the rim change between drawings?', 'Compare two of the eight profiles. A profile shows the wall of a vessel from the side.'],
    'IMG-171': ['¿Ves cuatro vasijas enteras?', 'Son dibujos de cuatro fragmentos de Serafín vistos de lado. Observa cómo se curva cada pared.', 'Are these four whole pots?', 'These drawings show four fragments from Serafín seen from the side. Look at the curve of each wall.'],
    'IMG-211': ['¿Puedes imaginar la otra mitad?', 'Cubre media vasija con la mano. Sigue la curva de la boca al fondo. El dibujo reconstruye la forma a partir de un fragmento.', 'Can you picture the other half?', 'Cover half the vessel with your hand. Follow the curve from rim to base. The drawing reconstructs the shape from a fragment.'],
    'IMG-038': ['¿Encuentras dos surcos?', 'Recorre la panza de la olla con la mirada. Busca las dos hendiduras que le dan relieve.', 'Can you spot two grooves?', 'Look around the belly of the pot for the two grooves in its surface.'],
    'IMG-050': ['¿Por dónde saldría el agua?', 'Busca dos formas distintas. El asa sirve para sujetar la olla y el pico deja salir el líquido.', 'Where could liquid pour out?', 'Look for two different shapes. The handle is for holding and the spout lets liquid out.'],
    'IMG-209': ['¿Cuántos pedazos ves?', 'Hay dos. Mira el borde de cada uno e imagina cómo continuaba la pared de la vasija.', 'How many pieces can you see?', 'There are two. Follow each broken edge and imagine how the wall of the pot continued.'],
    'IMG-208': ['¿Dónde está el cuello?', 'En una vasija, el cuello queda justo debajo de la abertura. Busca ese cambio de forma.', 'Where is the neck?', 'On a pot, the neck is just below the opening. Look for the change in shape.'],
    'IMG-004': ['¿Qué cuenco elegirías?', 'Hay cuatro dibujos. Compara la abertura de cada cuenco con su base.', 'Which bowl would you choose?', 'There are four drawings. Compare the opening of each bowl with its base.'],
    'IMG-060': ['¿Son iguales las tres siluetas?', 'Sigue el borde de cada vasija con la mirada y busca una diferencia.', 'Do the three outlines match?', 'Follow the outline of each vessel and look for one difference.'],
    'IMG-055': ['¿Encuentras los signos?', 'Observa las marcas sobre el fragmento. El estudio las relaciona con el calendario.', 'Can you find the signs?', 'Look for marks on the fragment. The study connects them with the calendar.'],
    'IMG-031': ['¿Dónde pasó la punta de una herramienta?', 'Busca una línea hundida en la superficie. A esa marca se le llama incisión.', 'Where did the tip of a tool pass?', 'Look for a line cut into the surface. That kind of mark is called an incision.'],
    'IMG-201': ['¿Ves una línea hundida?', 'Amplía la imagen y sigue la marca con la mirada. Una línea cortada en el barro se llama incisión.', 'Can you find a sunken line?', 'Enlarge the image and follow the mark with your eyes. A line cut into clay is called an incision.'],
    'IMG-003': ['¿Cómo cambian los dibujos?', 'Compara las dos vasijas. Elige una marca en la primera y búscala en la segunda.', 'How do the designs differ?', 'Compare the two vessels. Pick a mark on one and look for it on the other.'],
    'IMG-014': ['¿Cómo se mira el barro por dentro?', 'Una lámina delgada es una rebanada muy fina de material. Permite ver de qué está hecha la cerámica.', 'How can we look inside the clay?', 'A thin section is a very thin slice of material. It lets researchers look inside the pottery.'],
    'IMG-043': ['¿Qué partes puedes reconocer?', 'En la lámina aparecen varias piezas. Los números 8 y 10 señalan soportes, las partes sobre las que descansa una vasija.', 'Which parts can you recognise?', 'This plate brings several pieces together. Numbers 8 and 10 mark supports, the parts a vessel rests on.'],
    'IMG-212': ['¿Puedes encontrar al personaje?', 'El estudio identifica la figura como un guerrero. Amplía la imagen para seguir su silueta.', 'Can you spot the figure?', 'The study identifies a warrior. Enlarge the picture and trace the outline of the figure.']
  };
  const byName = {
    'LAR-3b':['¿Cómo dibujarías una banda áspera?', 'Una banda es una franja. Para dibujarla, traza sus dos bordes y piensa qué marcas usarías para mostrar una superficie rugosa.', 'How would you draw a rough band?', 'A band is a strip. Draw its two edges and think of marks that would make the surface look rough.'],
    'LAR-3a':['¿Qué palabra habla del tacto?', '«Áspera» quiere decir que la superficie se sentiría rugosa. Piensa cómo mostrarías esa textura en un dibujo.', 'Which word describes touch?', '“Áspera” means a surface would feel rough. Think about how you would show that texture in a drawing.'],
    'LAR-4a':['¿Has visto hacer tortillas?', 'Un comal es una superficie ancha y casi plana para cocer alimentos. Busca esa forma entre los dibujos.', 'Have you seen tortillas being cooked?', 'A comal is a broad, nearly flat cooking surface. Look for that shape among the drawings.'],
    'LAR-5e':['¿Cuál es el color de fondo?', 'Lee el nombre de abajo hacia arriba. El fondo es crema y el rojo va encima. El nombre describe los colores aunque la imagen esté en blanco y negro.', 'Which colour goes underneath?', 'The name puts red on top of cream. It tells us the colours even when the picture is in black and white.'],
    'LAR-2b':['¿Qué quiere decir «pulido»?', 'Imagina frotar una superficie hasta dejarla lisa. Esa palabra del nombre habla de cómo se terminó la pieza.', 'What does “pulido” mean?', 'Imagine rubbing a surface until it becomes smooth. That word in the name describes the finish.'],
    'LAR-5a':['¿Qué es un desgrasante?', 'Son granitos que se mezclan con el barro. El nombre de este tipo dice que no se le añadió ese material.', 'What is temper?', 'Temper is gritty material mixed into clay. This type’s name says no such material was added.'],
    'LAR-5b':['¿Qué color te recuerda «marfil»?', 'La palabra también nombra un tono claro, parecido al de un diente. Aquí estás mirando cerámica.', 'Which colour does “ivory” bring to mind?', 'Ivory is also the name of a pale colour, like a tooth. Here you are looking at pottery.'],
    'KRO-MAR':['¿Qué color te recuerda «marfil»?', 'Además de nombrar un material, marfil es el nombre de un tono claro. Estas piezas son de cerámica.', 'Which colour does “ivory” bring to mind?', 'Ivory is the name of a pale colour as well as a material. These objects are made of clay.'],
    'LAR-2c':['¿Qué dos colores nombra?', 'Rojo sobre naranja indica el color de arriba y el del fondo.', 'Which two colours does the name mention?', 'Red on orange names the colour on top and the background colour.'],
    'LAR-3e':['¿Qué es un engobe?', 'Es una capa fina de arcilla que cubre la pieza. Aquí el nombre describe un fondo blanco.', 'What is a slip?', 'It is a thin coating of clay. Here the name describes a white background.']
  };
  let set = prompts[im?.id] || byName[t?.id];
  if (!set && im) {
    if (/perfil/i.test(im.descripción)) set = ['¿Cómo se vería de lado?', 'Un perfil muestra la forma de una pieza de lado. Sigue una línea y fíjate dónde cambia de dirección.', 'What would it look like from the side?', 'A profile shows the shape from the side. Follow one outline and notice where it changes direction.'];
    else if (/figurilla/i.test(im.descripción)) set = ['¿Qué parte de la figura reconoces?', 'Empieza por la silueta. Después busca un detalle que te ayude a describirla a alguien que no la ve.', 'Which part of the figure do you recognise?', 'Start with its outline. Then look for one detail you could describe to someone who cannot see it.'];
    else set = ['¿Podrías dibujar su contorno?', 'Elige una pieza. Sigue su borde con el dedo en el aire y fíjate dónde gira la línea.', 'Could you draw its outline?', 'Choose one piece. Trace its edge in the air and notice where the line turns.'];
  }
  set ||= ['¿Qué pista tenemos?', 'El nombre aparece en una publicación. Abre las fuentes de abajo para ver dónde lo encontramos.', 'What clue do we have?', 'The name appears in a publication. Open the sources below to see where it was recorded.'];
  return [tr(set[0],set[2]),tr(set[1],set[3])];
}

function fieldPlace(im,tr) {
  if (!im) return tr('Falta identificar la pieza en una imagen.','The illustrated example is still to be identified.');
  if (im.id === 'IMG-014') return 'El Tajín';
  const place = /^(El Tajín|Serafín|Isla de Sacrificios|Morgadal Grande|Santa Luisa|Cerro Grande)\b/i.exec(im.procedencia)?.[1];
  if (place || im.procedencia.startsWith('Zona arqueológica de El Tajín')) return place || 'El Tajín';
  if (im.procedencia.startsWith('Colección de estudio del Proyecto Tajín')) return tr('El dibujo no indica el lugar exacto.','The drawing does not give an exact location.');
  return im.procedencia;
}

function fieldTime(record,dating,tr) {
  if (!record) return tr('Aún no sabemos de qué época es.','We do not yet know its period.');
  const label = dating(record);
  switch(record.id) {
    case 'DAT-003': return tr('En Morgadal Grande se encontró carbón de alrededor del año 460 d. C. Lo que se fechó fue el carbón.','At Morgadal Grande, charcoal was dated to around 460 CE. The date comes from the charcoal.');
    case 'DAT-002': return tr('El estudio relaciona estos tipos con el Posclásico temprano en la región.','The study links these types to the Early Postclassic in this region.');
    case 'DAT-006': return tr('Krötser sitúa este subtipo en el Clásico tardío.','Krötser places this subtype in the Late Classic.');
    case 'DAT-007': return tr('Krötser propone el Clásico medio o temprano.','Krötser suggests the Middle or Early Classic.');
    default: return tr('La etapa estudiada en ','The period studied at ')+record.lugar+tr(' abarca aproximadamente ',' spans roughly ')+label.replace(/\.$/,'')+'.';
  }
}
