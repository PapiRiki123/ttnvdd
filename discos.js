// Los 3 discos del tocadiscos del sótano.
// Pon las canciones (mp3) en la carpeta de cada disco y agrégalas a `canciones` en el orden en que deben sonar.
// Ejemplo: { titulo: 'Die For You', archivo: 'discos/1/01.mp3' }
// Si una canción no está, el tocadiscos avisa y pasa a la siguiente.
const DISCS = [
  {
    titulo: 'Starboy',
    artista: 'The Weeknd',
    portada: 'discos/1.jpg',
    canciones: [
      { titulo: 'Die For You', archivo: 'discos/1/01.mp3' }
    ]
  },
  {
    titulo: 'Giveon',
    artista: 'Giveon',
    portada: 'discos/2.jpg',
    canciones: [
      { titulo: "Don't Leave", archivo: 'discos/2/01.mp3' }
    ]
  },
  {
    titulo: 'Bocanada',
    artista: 'Gustavo Cerati',
    portada: 'discos/3.jpg',
    canciones: [
      { titulo: 'Puente', archivo: 'discos/3/01.mp3' }
    ]
  }
];
