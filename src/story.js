// Historia, misiones, objetos, tiendas y personajes
export const CAST = {
  yo: { n: 'Adrity35' },
  mig: { n: 'Miguelillo_RL', s: { skin: '#d99a6c', hair: 'side', hairC: '#2a1c16', style: 'track', top: '#2456c9', top2: '#ff7a1a', top3: '#f6e7cb', pants: '#2b2f3c', acc: ['phones'], phC: '#2456c9', num: 'RL', grin: 1 } },
  reme: { n: 'Reme', p: [14, -28.3], r: 0, s: { skin: '#d9a07a', hair: 'bun', hairC: '#b9b3b8', style: 'coat', top: '#8f2f4a', top2: '#F2B134', pants: '#3a2a3a', acc: ['glasses', 'scarf'], glC: '#D1402B', scC: '#1E7A78', shoe: '#5a2a3a', sc: .95 } },
  paco: { n: 'Paco', p: [-14, -28.3], r: 0, s: { skin: '#c98a62', hair: 'bald', hairC: '#3a3034', style: 'apron', top: '#e9e2d2', top2: '#2f9e44', sleeve: '#e9e2d2', bare: 1, pants: '#3a4a66', acc: ['tash'], fat: 1.16, shoe: '#2a2420' } },
  burb: { n: 'Tito Burbujas', p: [-9, 10.9], r: .3, s: { skin: '#e8b48c', hair: 'mohawk', hairC: '#ff7a0a', style: 'shirt', top: '#2f9e44', top2: '#ff7a0a', pants: '#c9a36a', bare: 1, acc: ['shades'], sc: .92 } },
  tonyi: { n: 'Toñi', p: [-14, 28.3], r: Math.PI, s: { skin: '#d8a27c', hair: 'curly', hairC: '#8a3a2a', style: 'robe', top: '#d98ab0', top2: '#f6e7cb', belt2: '#b05a86', pants: '#d8a27c', shoe: '#d98ab0', sc: .9 } },
  kike: { n: 'Kike Llaves', p: [28.2, -14], r: -Math.PI / 2, s: { skin: '#b97a50', hair: 'short', hairC: '#17131a', style: 'suit', top: '#3a4a66', top2: '#D1402B', pants: '#3a4a66', acc: ['cap'], hatC: '#D1402B', hatC2: '#16121c', shoe: '#2a2420', glove: '#2a2420' } },
  fogg: { n: 'Inspector Fogg', p: [2.4, -144.2], r: .2, s: { skin: '#efc2a4', hair: 'short', hairC: '#b5713a', style: 'coat', top: '#6f6a55', top2: '#8f8868', pants: '#2c2a30', acc: ['bowler', 'tash'], hatC: '#26222b', hatC2: '#6a1f2a', shoe: '#1b1720', sc: 1.04 } },
  enroque: { n: 'Don Enroque', p: [-18, -135.75], r: Math.PI, sit: 1, s: { skin: '#dba886', hair: 'bald', hairC: '#e9e4ea', style: 'varsity', top: '#4a4450', sleeve: '#4a4450', top2: '#e9e4ea', pants: '#5a4a3a', acc: ['beard', 'glasses'], shoe: '#2a2420' } },
  maggie: { n: 'Maggie Mudlark', p: [16.5, -167.2], r: 0, s: { skin: '#f0c8aa', hair: 'long', hairC: '#d9622a', style: 'leather', top: '#3f5a48', top2: '#6a8a5a', pants: '#4a3a30', shoe: '#2a4a3a', acc: ['beanie'], hatC: '#F2B134', hatC2: '#D1402B' } },
  nadia: { n: 'Dra. Nadia Cero', p: [82, 3.4], r: -Math.PI / 2, s: { skin: '#a9714e', hair: 'bun', hairC: '#1b1418', style: 'lab', top: '#e6e9e4', top2: '#cfd6cf', belt2: '#cfd6cf', pants: '#2f3a3a', acc: ['glasses'], shoe: '#1b1720' } },
  buhon: { n: 'El Buhonero', p: [115, -39.2], r: -Math.PI / 2, s: { skin: '#9a8a7a', hair: 'bald', hairC: '#222', style: 'robe', top: '#2c2430', top2: '#5a3a5a', belt2: '#8a5a2a', pants: '#1b1720', acc: ['hood', 'scarf'], hatC: '#2c2430', scC: '#5a3a5a', eye: '#ffb43a' } },
  sarg: { n: 'Sargento Flotador', p: [-5.6, 86], r: Math.PI, s: { skin: '#7a4a30', hair: 'bald', hairC: '#17131a', style: 'shirt', top: '#2fa5b5', top2: '#ffd23f', bare: 1, pants: '#ff8a1f', acc: ['sailor', 'beard'], float: 1, shoe: '#f6e7cb', sc: 1.1 } },
  buho: { n: 'Hermano Búho', p: [-93.8, 7.6], r: Math.PI, s: { skin: '#d9b08a', hair: 'bald', hairC: '#8a7a6a', style: 'robe', top: '#3b2a5c', top2: '#d8ae4a', belt2: '#d8ae4a', pants: '#241a38', acc: ['hood', 'glasses', 'beard'], hatC: '#3b2a5c', glC: '#d8ae4a' } },
  uno: { n: 'Adrity01' },
  sys: { n: 'Pantalla' },
};
export const ITEMS = {
  fanta: { n: 'Fanta Naranja', d: 'Recupera 60 de vida. Fría en todas las realidades.', price: 25, use: 1, ic: 'can', heal: 60 },
  planta: { n: 'Hierba de maceta verde', d: 'Recupera 35 de vida. No preguntes por qué masticar plantas funciona.', price: 14, use: 1, ic: 'leaf', heal: 35 },
  te: { n: 'Té de las 3:35', d: '30 segundos sin cansarte al correr o rodar.', price: 22, use: 1, ic: 'cup' },
  bocata: { n: 'Bocata de calamares', d: '+30% de daño durante 40 segundos. Pesa en el alma.', price: 35, use: 1, ic: 'food' },
  pix: { n: 'Cartucho de píxeles (12)', d: 'Munición para el Blaster de 8 bits.', price: 20, ic: 'ammo' },
  madera: { n: 'Madera', d: 'Para construir rampas con Q. Rompe cajas para conseguir más.', price: 0, ic: 'wood' },
  mando: { n: 'Mando-mayal', d: 'Tu primer mando, atado a su propio cable. Tres golpes encadenados; el tercero pega el doble.', ic: 'pad', k: 1 },
  blaster: { n: 'Blaster de 8 bits', d: 'Dispara píxeles calientes. Ideal para lo que no quieres tocar.', ic: 'gun', k: 1 },
  pico: { n: 'Pico cúbico', d: 'Lento, bruto y cuadrado. Rompe bloques y casi todo lo demás.', ic: 'pick', k: 1 },
  walkie: { n: 'Walkie de Miguelillo_RL', d: 'Solo pilla una frecuencia. La suya.', ic: 'radio', k: 1 },
  gear: { n: 'Engranaje del reloj', d: 'Pieza de la torre. Vibra a las 3:35.', ic: 'gear', k: 1 },
  med1: { n: 'Medallón del Bug', d: 'Un escarabajo de latón. Se mueve cuando no miras.', ic: 'bug', k: 1 },
  med2: { n: 'Medallón del Parche', d: 'Una tirita de bronce. Encaja en alguna puerta absurdamente complicada.', ic: 'patch', k: 1 },
  ore: { n: 'Mineral naranja', d: 'Cuadrado por todos los lados. Sabe a fruta.', ic: 'ore', k: 1 },
  f1: { n: 'Fragmento: Tiempo', d: 'Un trozo de la Puerta. Dentro hay un segundo que no avanza.', ic: 'shard', k: 1 },
  f2: { n: 'Fragmento: Señal', d: 'Un trozo de la Puerta. Si lo acercas al oído, hay estática con tu voz.', ic: 'shard', k: 1 },
  f3: { n: 'Fragmento: Juego', d: 'Un trozo de la Puerta. Cambia de color cuando ganas.', ic: 'shard', k: 1 },
  f4: { n: 'Fragmento: Secreto', d: 'Un trozo de la Puerta. No se lo cuentes a nadie. Ni a él.', ic: 'shard', k: 1 },
  bujia: { n: 'Bujía de competición', d: 'Para un coche amarillo que echa de menos correr.', ic: 'spark', k: 1 },
  etiqueta: { n: 'Etiqueta bordada', d: 'Pone «35». La letra es de Reme.', ic: 'tag', k: 1 },
};
export const SHOPS = {
  reme: { t: 'Retales & Realidades', out: ['varsity', 'tactel', 'coat', 'leather'] },
  paco: { t: 'Ultramarinos Paco', it: ['fanta', 'planta', 'bocata', 'pix'] },
  maggie: { t: 'Puesto de Maggie', it: ['te', 'fanta', 'planta', 'pix'] },
  buhon: { t: 'El Buhonero', it: ['planta', 'pix', 'fanta', 'bocata'], up: 1 },
  sarg: { t: 'Suministros de la Isla', it: ['fanta', 'pix', 'te'], wood: 1 },
};

const Y = 'yo', M = 'mig';
export const MAIN = [
  { id: 'm1', t: '3:35 de la madrugada', xp: 90, gold: 60, steps: [
    { t: 'Mira qué pasa en tu ordenador', ev: 'use', id: 'pc', m: [601.1, 596.6] },
    { t: 'Coge tu primer mando de la mesa de la tele', ev: 'use', id: 'mando', m: [604, 599.8] },
    { t: 'Sal a la calle', ev: 'use', id: 'door', m: [602.6, 604.2] },
    { t: 'Habla con Reme, la de la tienda vintage', ev: 'talk', id: 'reme', m: 'reme', dlg: [
      ['reme', 'Adri, cielo, ¿qué haces despierto? Son las tres y treinta y cinco.'], [Y, 'Llevan siendo las tres y treinta y cinco desde hace un buen rato, Reme.'], ['reme', 'Ah. Ya te has dado cuenta. Esta vez has tardado menos.'], [Y, '¿Cómo que «esta vez»?'], ['reme', 'Nada, hijo, cosas de vieja. Llevas el cortavientos arrugado. ¡Cuidado, detrás de ti!'] ] },
    { t: 'Acaba con los Pixelados de la plaza', ev: 'kill', id: 'm1', n: 3, m: [0, 12], spawn: [['pixel', 5, 13], ['pixel', -4, 15], ['pixel', 1, 10]] },
    { t: 'Vuelve con Reme', ev: 'talk', id: 'reme', m: 'reme', dlg: [
      [Y, 'Reme, he pegado a unos cubos con un mando de consola. Y los cubos me han pegado a mí.'], ['reme', 'Pixelados. Trozos de realidad que se sueltan cuando alguien tira del hilo.'], ['reme', 'Y quien tira del hilo tiene nombre fiscal: Illuminati, Sociedad Limitada. Antes conspiraban por vocación. Ahora facturan.'], [Y, '¿Y Miguelillo?'], ['reme', 'Tu amigo se metió donde no debía. Toma, dejó esto para ti. Un walkie.'], [M, '…kssh… ¿Adri? ¿ADRI? Tío, por fin. Escucha: estoy entre mapas. Como cuando te caes por debajo del suelo, pero con frío.'], [M, 'Construyeron una puerta. La llaman Heaven\'s Gate. Está en tu plaza, disfrazada de fuente fea. Le faltan cuatro fragmentos. Si los juntas tú antes que ellos, me sacas de aquí.'], [Y, 'Vale. ¿Dónde está el primero?'], [M, 'Al norte. Cruza la frontera. Y, eh… no te asustes, pero al final de la calle hay Londres.'] ],
      done: g => { g.give('walkie'); g.unlock('london'); } },
    { t: 'Cruza la frontera norte', ev: 'zone', id: 'london', m: [0, -78] },
  ] },
  { id: 'm2', t: 'Mind the Glitch', xp: 160, gold: 110, steps: [
    { t: 'Busca a alguien al pie de la torre del reloj', ev: 'talk', id: 'fogg', m: 'fogg', dlg: [
      [Y, 'Londres. Al final de mi calle. Llevo toda la vida queriendo venir y resulta que se podía ir andando.'], ['fogg', 'Inspector Nigel Fogg, Scotland Yard, departamento de Cosas Que No Deberían Estar Aquí. Usted, por ejemplo.'], [Y, 'Adrity35, departamento de videojuegos.'], ['fogg', 'El reloj se paró a las tres y treinta y cinco. Desde entonces la niebla lleva bombín y cobra billete. Alguien robó tres engranajes y los repartió por los callejones.'], ['fogg', 'Tráigalos y le abro la torre. Yo no puedo ir. Tengo té.'] ] },
    { t: 'Encuentra los engranajes en los callejones', ev: 'get', id: 'gear', n: 3, m: [[37, -86], [-59, -150], [12, -201]], drops: [['gear', 37, -86], ['gear', -59, -150], ['gear', 12, -201]], guard: [['bombin', 34, -90], ['bombin', -59, -144], ['pixel', -56, -152], ['bombin', 8, -200]] },
    { t: 'Coloca los engranajes y ajusta el reloj de la torre', ev: 'use', id: 'clock', m: [0, -146.4] },
    { t: 'Derrota al Gran Revisor', ev: 'kill', id: 'b_revisor', m: 'boss', boss: ['revisor', 0, -130] },
    { t: 'Recoge el primer fragmento', ev: 'get', id: 'f1', m: [[0, -132]], drops: [['f1', 0, -132]], done: g => { g.unlock('city'); g.say([[Y, 'Uno de cuatro. Está… ¿quieto? No parado. Quieto.'], ['fogg', 'El reloj anda. Extraordinario. Ahora son las tres y treinta y seis. Casi me emociono.'], [M, 'Kssh… ¡Grande! El siguiente está al este de tu barrio, en la Ciudad Sin Señal. Es como esos juegos tuyos de mansiones y zombis.'], [Y, 'Resident Evil, Miguel. Se llama Resident Evil. Ten respeto.'], [M, 'Pues llévate plantas.']]); } },
  ] },
  { id: 'm3', t: 'Residencia de nadie', xp: 240, gold: 160, steps: [
    { t: 'Entra en la Ciudad Sin Señal, al este del barrio', ev: 'zone', id: 'city', m: [80, 0] },
    { t: 'Habla con la doctora de la barricada', ev: 'talk', id: 'nadia', m: 'nadia', dlg: [
      ['nadia', 'Alto. Enséñame la cabeza. Vale. Es una cabeza.'], [Y, '¿Qué otra cosa iba a ser?'], ['nadia', 'Un televisor. Aquí la gente se quedó sin señal. Los llamamos Estáticos. No muerden: te sintonizan.'], ['nadia', 'Soy Nadia Cero. Trabajé para Illuminati S.L. hasta que leí la letra pequeña. El fragmento está en el laboratorio, al fondo de la avenida.'], ['nadia', 'La puerta pide dos medallones y un código. No, no sé por qué una empresa cierra así las puertas. El arquitecto jugaba mucho.'], ['nadia', 'Un medallón está en el hospital, otro en la comisaría. El código lo apuntó alguien en la puerta del edificio 35. Y llévate esto: hace «piu».'] ], done: g => { g.give('blaster'); g.give('pix', 2); g.toast('Cambia de arma con X o 1-2-3', 'tip'); } },
    { t: 'Consigue los dos medallones: hospital y comisaría', ev: 'get', ids: ['med1', 'med2'], n: 2, m: [[131, -38], [94, 31]], drops: [['med1', 131, -38], ['med2', 94, 31]], guard: [['tv', 127, -24], ['tv', 135, -28], ['tv', 130, -35], ['tv', 92, 20], ['tv', 98, 27], ['tv', 90, 14]] },
    { t: 'Busca el código en la puerta del edificio 35', ev: 'use', id: 'code', m: [131, 11.6] },
    { t: 'Abre la puerta del laboratorio', ev: 'use', id: 'lab', m: [187, 0] },
    { t: 'Derrota al Paciente Cero Barras', ev: 'kill', id: 'b_cero', m: 'boss', boss: ['cero', 178, 0] },
    { t: 'Recoge el segundo fragmento', ev: 'get', id: 'f2', m: [[174, 0]], drops: [['f2', 174, 0]] },
    { t: 'Cuéntaselo a Nadia', ev: 'talk', id: 'nadia', m: 'nadia', dlg: [
      ['nadia', 'Lo tienes. Espera, déjame ver tu chaqueta. Ese número.'], [Y, '¿El 35? Es mi nick. Adrity35. El 34 estaba pillado.'], ['nadia', '¿Pillado por quién?'], [Y, 'Pues… no sé. Por otro Adrity.'], ['nadia', 'La Puerta no funciona con electricidad. Funciona con horas de juego. Cada partida deja una realidad a medio cargar. Buscaban a alguien con muchas horas. Le llamaban Sujeto 35.'], [M, 'Kssh… Adri, no le hagas mucho caso. Digo, sí. Digo… tú sigue, ¿vale? Al sur. Hay una isla.'], [Y, 'Miguel, ¿tú sabías esto?'], [M, 'Se corta, tío, se c—'] ], done: g => g.unlock('royale') },
  ] },
  { id: 'm4', t: 'El último en pie', xp: 300, gold: 200, steps: [
    { t: 'Ve a la isla, al sur del barrio', ev: 'zone', id: 'royale', m: [0, 80] },
    { t: 'Preséntate al Sargento Flotador', ev: 'talk', id: 'sarg', m: 'sarg', dlg: [
      ['sarg', '¡Recluta! ¡Bienvenido a la isla! ¡Aquí caen del cielo cien personas al día y solo una se queda a recoger!'], [Y, 'Esto es clavado a Fortnite.'], ['sarg', '¡Nuestros abogados prefieren «isla recreativa de eliminación amistosa con carpintería»!'], ['sarg', '¡El tercer fragmento está en lo alto de la torre! ¡Tres pisos y sin escalera! ¿Qué se hace cuando no hay escalera?'], [Y, '¿Buscar otro camino?'], ['sarg', '¡SE CONSTRUYE! ¡Toma madera! ¡Pulsa Q y levanta dos rampas! ¡Luego súbete, que no muerden!'] ], done: g => { g.flag('build'); g.give('madera', 120); } },
    { t: 'Construye 2 rampas (Q)', ev: 'build', id: 'ramp', n: 2, m: [0, 96] },
    { t: 'Activa la baliza del centro de la isla', ev: 'use', id: 'beacon', m: [0, 127.6] },
    { t: 'Sobrevive dentro del círculo', ev: 'storm', id: 'storm', m: [0, 130], storm: 1 },
    { t: 'Sube a la torre construyendo rampas', ev: 'get', id: 'f3', m: [[0, 182, 12.8]], drops: [['f3', 0, 182, 12.9]], done: g => { g.unlock('forest'); g.say([[Y, 'Tres. Y he construido una escalera que haría llorar a un arquitecto.'], ['sarg', '¡ÚLTIMO EN PIE! ¡Enhorabuena, recluta! ¡Otra vez!'], [Y, '¿Cómo que otra vez?'], ['sarg', '¡Tú ganaste ayer! ¡Y el día anterior! ¡Treinta y cuatro victorias seguidas! ¡Siempre con esa chaqueta!'], [M, 'Kssh… El último está al oeste, en el bosque. Adri… cuando lo veas, no te enfades conmigo.']]); } },
  ] },
  { id: 'm5', t: 'El convenio del Ojo', xp: 380, gold: 260, steps: [
    { t: 'Entra en el Bosque del Ojo, al oeste del barrio', ev: 'zone', id: 'forest', m: [-80, 0] },
    { t: 'Habla con el encapuchado de la caseta', ev: 'talk', id: 'buho', m: 'buho', dlg: [
      ['buho', 'Alto, profano. Contraseña.'], [Y, '¿Hola?'], ['buho', 'Correcta. Estamos bajos de personal.'], ['buho', 'Soy el Hermano Búho, delegado sindical. Antes éramos una sociedad secreta como Dios manda: velas, susurros, algún eclipse. Llegó el Uno, nos hizo Sociedad Limitada y nos quitó los festivos.'], [Y, '¿Quién es el Uno?'], ['buho', 'El jefe. Nadie le ha visto la cara. Bueno, yo sí. Se parece a… da igual. ¿Quieres entrar en la pirámide?'], ['buho', 'Necesitas tres minerales naranjas del claro cúbico, al sur. Todo allí es cuadrado, te va a gustar. Toma mi pico. Y los monolitos se tocan en el orden del himno:'], ['buho', '«Primero abrió el OJO, luego cayó la LUNA, la MANO pidió permiso y la LLAVE dijo que ninguna.»'] ], done: g => { g.give('pico'); g.flag('himno'); } },
    { t: 'Pica 3 minerales naranjas en el claro cúbico', ev: 'get', id: 'ore', n: 3, m: [-125, 42] },
    { t: 'Toca los monolitos en el orden del himno: ojo, luna, mano, llave', ev: 'mono', id: 'ok', m: [-140, -38] },
    { t: 'Derrota al Guardián Piramidal', ev: 'kill', id: 'b_ojo', m: 'boss', boss: ['ojo', -160, 0] },
    { t: 'Examina el mural de la pirámide', ev: 'use', id: 'mural', m: [-173.6, 0] },
    { t: 'Coge el último fragmento', ev: 'get', id: 'f4', m: [[-171, 2.4]], drops: [['f4', -171, 2.4]], done: g => g.say([[Y, 'Ya los tengo todos, Miguel. Y tengo también una pregunta.'], [M, 'Lo sé. Ve a la plaza. Te lo cuento allí, te lo prometo.']]) },
  ] },
  { id: 'm6', t: "Heaven's Gate", xp: 600, gold: 350, steps: [
    { t: 'Habla con Reme antes de abrir la Puerta', ev: 'talk', id: 'reme', m: 'reme', dlg: [
      [Y, 'Treinta y cuatro chicos en un mural. Todos con mi chaqueta. Reme, ¿cuántos cortavientos has cosido?'], ['reme', 'Treinta y cinco. Iguales. Tengo tus medidas apuntadas desde el primero.'], [Y, '¿Soy una copia?'], ['reme', 'Eres un intento. Que no es lo mismo. Cada vez que uno llega a la Puerta y no la cierra, el barrio vuelve a las 3:35 y baja del tercero un chaval con sueño y buen gusto.'], [Y, '¿Y el primero?'], ['reme', 'El primero no volvió a bajar. Se quedó dentro, jugando. Se hace llamar el Uno. Toma: naranja fría. Todos los que se la llevaron duraron más.'] ], done: g => g.give('fanta', 4) },
    { t: 'Coloca los cuatro fragmentos en la Puerta de la plaza', ev: 'use', id: 'gate', m: [0, 3.4] },
    { t: 'Atraviesa la Realidad Cero', ev: 'reach', id: 'arena', m: [0, -681], realm: 1 },
    { t: 'Derrota a Adrity01', ev: 'kill', id: 'b_uno', m: 'boss', boss: ['uno', 0, -706], realm: 1 },
    { t: 'Decide qué hacer con la Puerta', ev: 'use', id: 'core', m: [0, -717], realm: 1 },
  ] },
];
export const SIDES = {
  s_chapas: { t: 'Operación Naranja', by: 'burb', after: 0, xp: 120, gold: 120, offer: [['burb', 'Eh, tú. ¿Coleccionas algo?'], [Y, 'Horas de sueño atrasadas.'], ['burb', 'Yo chapas. De Fanta Naranja. Cayeron 35 del cielo la noche que se rompió la realidad. Están en tejados, callejones, islas flotantes…'], ['burb', 'Tráeme diez y te pago. Tráemelas todas y te hago algo que no existe.']], steps: [{ t: 'Reúne 10 chapas de Fanta Naranja', ev: 'cap', id: 'cap', n: 10, live: g => g.S.caps.length }, { t: 'Enséñale las chapas a Burbujas', ev: 'talk', id: 'burb', m: 'burb', dlg: [['burb', 'Diez. Huelen a verano. Toma, y esto es solo el aperitivo.'], ['burb', 'Faltan las demás. Cuando tengas las 35, vuelve. Voy calentando el horno.']] }, { t: 'Reúne las 35 chapas', ev: 'cap', id: 'cap', n: 35, live: g => g.S.caps.length }, { t: 'Llévale las 35 a Burbujas', ev: 'talk', id: 'burb', m: 'burb', dlg: [['burb', 'Treinta y cinco. Treinta. Y. Cinco. Nadie había llegado. Bueno, uno llegó a 34 y se le cayó la última por una alcantarilla.'], ['burb', 'Póntelo. Se llama Modo Naranja. No lo laves.']], done: g => g.outfit('orange') }] },
  s_86: { t: 'Racing 86', by: 'kike', after: 1, xp: 180, gold: 220, offer: [['kike', '¿Ves ese biplaza amarillo? El 86. Ganó carreras en tres realidades y un simulador.'], [Y, 'Es precioso. ¿Por qué no corre?'], ['kike', 'Le falta una bujía. La perdí en Londres, en la cochera del autobús que no va a ninguna parte. Tráemela y te dejo las llaves.']], steps: [{ t: 'Encuentra la bujía cerca del autobús 35 de Londres', ev: 'get', id: 'bujia', m: [[8.6, -90.4]], drops: [['bujia', 8.6, -90.4]] }, { t: 'Llévale la bujía a Kike', ev: 'talk', id: 'kike', m: 'kike', dlg: [['kike', '¡Esa es! Dale. Suena como un abejorro enfadado. Las llaves son tuyas.'], ['kike', 'Si quieres ganarte el mono de piloto, haz el circuito Barrio–Londres en menos de 65 segundos. Súbete y empieza cuando cruces la primera puerta.']], done: g => { g.take('bujia'); g.flag('car'); } }, { t: 'Sube al 86 y completa el circuito en menos de 65 s', ev: 'race', id: 'win', m: [25, -10], race: 1 }, { t: 'Vuelve a hablar con Kike', ev: 'talk', id: 'kike', m: 'kike', dlg: [['kike', 'He visto tiempos peores en gente con carné. Toma el mono. El 86 es tuyo.'], [Y, 'Amarillo flúor. Discreto.']], done: g => g.outfit('suit86') }] },
  s_gato: { t: 'El gato de Toñi (y de Schrödinger)', by: 'tonyi', after: 1, xp: 140, gold: 90, offer: [['tonyi', '¡Vecino! Se me ha perdido Píxel, el gato. Es naranja y está y no está.'], [Y, '¿Está o no está?'], ['tonyi', 'Depende de si lo miras. La última vez no estaba en los contenedores del callejón este.']], steps: [{ t: 'Busca a Píxel en el callejón este del barrio', ev: 'use', id: 'cat1', m: [47.5, 24] }, { t: 'Píxel se ha ido al parque de Londres', ev: 'use', id: 'cat2', m: [21, -152] }, { t: 'Píxel está en el claro junto a la frontera oeste', ev: 'use', id: 'cat3', m: [-49, -18] }, { t: 'Dile a Toñi que Píxel ya está en casa', ev: 'talk', id: 'tonyi', m: 'tonyi', dlg: [['tonyi', '¡Pero si lleva toda la noche en el sofá!'], [Y, 'Le acabo de coger en brazos en la otra punta.'], ['tonyi', 'También. Toma, por las molestias. Y unas plantas, que tengo la terraza que parece una mansión.']], done: g => g.give('planta', 5) }] },
  s_ajedrez: { t: 'Ajedrez ilegal', by: 'enroque', after: 1, xp: 160, gold: 120, offer: [['enroque', 'Siéntate. Juego contra una máquina que hace trampas. Anoche movió el alfil como un caballo y luego dijo que tenía razón.'], [Y, 'Conozco una igual.'], ['enroque', 'Te canto tres jugadas suyas. Tú me dices cuál es ilegal.']], steps: [{ t: 'Pilla las trampas de la máquina de Don Enroque', ev: 'chess', id: 'ok', m: 'enroque' }] },
  s_moda: { t: 'Etiquetas perdidas', by: 'reme', after: 2, xp: 200, gold: 150, offer: [['reme', 'Adri, de los otros cortavientos solo me quedan las etiquetas. Y ni eso: están repartidas por ahí.'], ['reme', 'Una en el mercado de Londres, otra en la ciudad vacía, en la esquina del fondo, y otra en un fuerte de la isla. Si las ves, tráemelas. Me gusta acordarme de todos.']], steps: [{ t: 'Encuentra 3 etiquetas bordadas: Londres, ciudad e isla', ev: 'get', id: 'etiqueta', n: 3, m: [[25, -165], [196, 46], [38, 112, 6.8]], drops: [['etiqueta', 25, -165], ['etiqueta', 196, 46], ['etiqueta', 38, 112, 6.8]] }, { t: 'Llévale las etiquetas a Reme', ev: 'talk', id: 'reme', m: 'reme', dlg: [['reme', 'El 12, que era tímido. El 27, que cantaba. Y el 34… casi lo consigue, el 34.'], [Y, '¿Qué le falló?'], ['reme', 'Fue solo. Tú has hablado con todo el barrio. Anda, llévate la gabardina que más te guste a cuenta de la casa.']], done: g => { g.take('etiqueta', 9); g.outfit('coat'); } }] },
  s_contrato: { t: 'Contrato del Buhonero', by: 'buhon', after: 2, xp: 220, gold: 260, offer: [['buhon', 'Psst. Forastero. Tengo mercancía selecta… y un problema con la clientela.'], ['buhon', 'Los Estáticos me espantan a los clientes. Apágame doce y te mejoro la vida.']], steps: [{ t: 'Apaga Estáticos para el Buhonero', ev: 'killt', id: 'tv', n: 12, m: [112, 20] }, { t: 'Cobra el contrato', ev: 'talk', id: 'buhon', m: 'buhon', dlg: [['buhon', 'Doce pantallas en negro. Profesional. Toma lo acordado, y un cartucho extra. O cinco.']], done: g => g.give('pix', 5) }] },
  s_lel: { t: 'El récord de la LEL GAME', by: 'paco', after: 0, xp: 100, gold: 80, offer: [['paco', 'Chaval, esa recreativa amarilla de la plaza es mía. El récord es de un tal «ADR», veinte caritas.'], [Y, 'ADR soy yo.'], ['paco', 'Tú tienes cara de doce. Demuéstralo.']], steps: [{ t: 'Consigue 20 caritas en la recreativa LEL GAME', ev: 'arcade', id: 'ok', m: [-9, -6.6] }, { t: 'Presume delante de Paco', ev: 'talk', id: 'paco', m: 'paco', dlg: [['paco', 'Veinte. Pues sí que eras tú. Tres naranjas a cuenta de la casa, campeón.']], done: g => g.give('fanta', 3) }] },
};
// charla suelta cuando no hay misión
export const IDLE = {
  reme: ['La moda vuelve siempre. Las personas, según.', 'Si te queda bien es que ya lo habías llevado.', 'Los bolsillos interiores son lo único serio que hay en este mundo.'],
  paco: ['Las naranjas están frías. Todo lo demás está como está.', 'A las 3:35 no viene nadie. Menos mal que siempre son las 3:35.'],
  burb: ['Una chapa es una corona para gente humilde.', 'Dicen que hay una dentro del círculo de la plaza. Y otra encima del bus de Londres.'],
  tonyi: ['Yo a estas horas solo salgo por el gato.', 'El del tercero B hace mucho ruido con los juegos. Ah, que eres tú.'],
  kike: ['Frena antes, acelera antes. Lo del medio da igual.', 'El 86 no gasta gasolina. Gasta ganas.'],
  fogg: ['Excelente noche para no ver nada.', 'En esta ciudad hasta la lluvia hace cola.', 'Si ve un bombín sin persona debajo, corra. Si hay persona, salude.'],
  enroque: ['El caballo salta. La máquina también, pero sobre las reglas.'],
  maggie: ['Todo lo que vendo lo encontré en el barro. El té no. Casi nunca.', 'Portobello ya no es lo que era. Ahora es esto.'],
  nadia: ['Si oyes estática a tu espalda, no te gires: rueda.', 'Antes tenía despacho con vistas. Ahora tengo un bidón ardiendo. He mejorado.'],
  buhon: ['Ah. Dinero con piernas. Pasa, pasa.', 'Hoy tengo de todo menos explicaciones.'],
  sarg: ['¡Nunca te quites el flotador, recluta! ¡Ni en la bañera!', '¡La tormenta no te odia! ¡Solo te mide!'],
  buho: ['Estamos en huelga, pero de brazos cruzados bajo la túnica. Así no se nota.', 'El Ojo lo ve todo, pero no abre los correos.', 'Dicen que en lo alto de la pirámide hay una túnica olvidada. Yo no he dicho nada.'],
  mig: ['Se está bien con suelo debajo.', '¿Una partidita? Esta vez me pido no desaparecer.'],
};
export const PEDS = [
  ['¿Te suena tener hoy el mismo día que ayer?', 'Mi vecino tiene la cabeza cuadrada. Literal.', 'Bonita chaqueta. ¿No la llevabas también mañana?', 'He llamado a información y me han informado de mí.', 'Yo a Londres no voy, que está al final de la calle.', 'Son las 3:35. Otra vez.', 'Anoche soñé con un triángulo que me pedía el DNI.', '¿Has visto esa grieta en el cielo? El ayuntamiento dice que es decorativa.', 'Hay un tío que sube a los tejados con rampas de madera. La juventud.'],
  [{ skin: '#d9a07a', hair: 'long', hairC: '#3a241a', style: 'leather', top: '#8a3a2a', top2: '#b05a3a', pants: '#3a4a66' }, { skin: '#8a5a3c', hair: 'short', hairC: '#17131a', style: 'varsity', top: '#2f5d58', sleeve: '#f1e3c6', top2: '#f1e3c6', pants: '#2b2f3c' }, { skin: '#f0c8aa', hair: 'side', hairC: '#c9a05a', style: 'coat', top: '#4a5a7a', top2: '#3a4660', pants: '#2c2a30' }, { skin: '#c98a62', hair: 'bun', hairC: '#1b1418', style: 'track', top: '#b05a86', top2: '#f6e7cb', top3: '#F2B134', pants: '#b05a86' }, { skin: '#e2b48c', hair: 'bald', hairC: '#777', style: 'shirt', top: '#c9a36a', top2: '#5a4330', bare: 1, pants: '#5a5a62', acc: ['cap'], hatC: '#3a4a66', fat: 1.12 }, { skin: '#6a4430', hair: 'curly', hairC: '#17131a', style: 'track', top: '#F2B134', top2: '#1b1420', top3: '#D1402B', pants: '#2b2f3c', acc: ['shades'] }],
];
export const CHESS = [
  { q: 'Primera tanda. Tres jugadas de la máquina. ¿Cuál es ilegal?', o: [['Caballo de g1 a f3', 0], ['Alfil de c1 a c4', 1], ['Peón de e2 a e4', 0]], r: 'El alfil solo va en diagonal. La máquina dijo que «estaba explorando nuevas ideas».' },
  { q: 'Segunda. Esta es más fina.', o: [['Torre de a1 a a5, con la columna libre', 0], ['Dama de d1 a h5, con la diagonal libre', 0], ['Peón de d4 captura en d5', 1]], r: 'Los peones capturan en diagonal, no de frente. La máquina pidió perdón y lo volvió a hacer.' },
  { q: 'Última. Aquí cae todo el mundo.', o: [['Enroque corto estando en jaque', 1], ['Peón corona y pide un caballo', 0], ['Captura al paso justo después del salto', 0]], r: 'No se puede enrocar estando en jaque. La máquina enrocó, se comió su propia torre y cantó victoria.' },
];
