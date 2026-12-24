// El archivo de recuerdos (libro especial del mueble del sótano).
// Cada carpeta es una carta: sus páginas están en archivo/<carpeta>/01.jpg, 02.jpg…
// (o una sola imagen con `imagen`). `de`: 'mio' = de mí para ti, 'tuyo' = de ti para mí.
const ARCHIVE = [
  { titulo: '¡Mira esto primero!', sub: 'Para Tiffany', carpeta: 'archivo/mira-esto-primero', paginas: 8, de: 'mio', color: '#ffd6e1' },
  // la hoja 1 del PDF original está en blanco, así que se salta
  { titulo: 'Tu cumpleaños', sub: 'Una semana antes · 19/05', carpeta: 'archivo/cumple-titi', paginas: 14, omitir: [1], de: 'mio', color: '#c9a7ff' },
  { titulo: 'Mi tortita', sub: 'Para tus 20 🎂', imagen: 'archivo/mi-tortita.jpg', de: 'mio', color: '#a8d8ff' },
  { titulo: 'Tu cartita', sub: '"Todavía no somos novios"', imagen: 'archivo/tu-cartita.jpg', de: 'tuyo', color: '#ffe08a' },
  { titulo: 'Mi cumpleaños', sub: 'Jupa de asteroide', carpeta: 'archivo/cumple-nico', paginas: 3, de: 'tuyo', color: '#b8f0d0' },
  { titulo: 'Para mi aliancista', sub: 'Para el niño más lindo 💙', carpeta: 'archivo/nino-mas-lindo', paginas: 4, de: 'tuyo', color: '#a8d8ff' },
  { titulo: 'Nuestro primer mes', sub: '06.07 – 13.07', carpeta: 'archivo/primer-mes', paginas: 10, de: 'mio', color: '#ffb3c7' }
];
