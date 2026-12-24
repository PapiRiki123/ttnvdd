// Contenido de los libros de la librería.
// Las fotos de cada página van en libros/<número de libro>/01.jpg, 02.jpg, 03.jpg…
// (la página 1 usa 01.jpg, la página 2 usa 02.jpg, etc.). Si falta una foto, se ve un recuadro de "foto pendiente".
const BOOKS = {
  1: {
    etiqueta: 'LIBRO I',
    titulo: 'Nuestro año a la distancia',
    subtitulo: 'Desde el 14 de enero de 2026',
    intro: 'Un recopilatorio de todo lo que vivimos este año, aunque estuviéramos lejos.',
    paginas: [
      {
        titulo: '14 de enero de 2026',
        texto: [
          '¿Cómo estaba yo? Apático con la vida. Si bien tenía más amigos que ahora, venía de un año un poco feo, y cuando empezó este pasaron cosas que hicieron que decayera un poco. Un día instalé una aplicación para perder el tiempo, sin saber que te encontraría ahí metidita.',
          'Si bien nos conocimos antes, fue el 14 que nos pasamos el Instagram y comenzamos a hablar de verdad, casi de milagro, pues yo ya iba a quitar la app porque todo me aburría.'
        ]
      },
      {
        titulo: 'Cosas que no hacía con nadie',
        texto: [
          'Aún recuerdo la primera conversación, que no podía ser de otra cosa que de música. Nos contamos nuestros gustos y, si bien toda conversación cuando conoces a alguien empieza así, yo sentía algo raro: como si no te hubiese acabado de conocer, sino como si fueras una conocida de hace tiempo.',
          'Pasó el tiempo y poco a poco comenzamos a hacer cosas que, al menos yo, no hacía con nadie: vimos una peli, comenzamos a jugar Roblox… Poco a poco fui conociendo más tus gustos y empezaste a contarme un poquito de tus problemas.',
          'Siento que fue ahí donde comencé a desarrollar un gusto por ti, al ver cómo los afrontabas. Que me contaras cómo te sentías, por alguna razón, me gustaba escucharlo, cuando yo soy una persona a la que le aburre la gente y sus temas. Contigo no me pasó.'
        ]
      },
      {
        titulo: 'Un poquito de distancia',
        texto: [
          'Pasó el tiempo y nos distanciamos un poco. Yo me metí a la universidad, al inglés y a un curso externo, mientras tú entraste a tu nuevo salón, donde tenías miedo de no conocer a la gente o de no tener muchos amigos; incluso querías cambiarte de salón para estar con los que conocías. Te dejaban un montón de tareaaas, pero poco a poco fuimos volviendo a hablar.',
          'Llegó tu primera semana de exámenes y traté de estar ahí para ti, aunque no lo necesitaste: te fue muy bien, no fue tan difícil como la última y se te veía muy bien. Pero toda esa semana, al ver cómo la luchabas, a mí ya me gustabas muchísimo.'
        ]
      },
      {
        titulo: 'Mayo: tu cumpleaños',
        texto: [
          'Llegó mayo, el día de tu cumpleaños, y YO TENÍA QUE DARTE ALGO. No sabía bien qué dar; no soy de dar cosas, ni de recibir buenos comentarios de las cosas que doy, así que tenía miedo.',
          'También tenía miedo de que se me escapara algo en esa carta sobre que me gustabas, pues escribí muchas cosas de corazón. Incluso traté de escoger una canción que no tuviera nada que ver con amor; por eso, «Puente», de Cerati.'
        ]
      },
      {
        titulo: 'Julio: te lo dije',
        texto: [
          'Pasó el tiempito y me buscaste para decirme que habías conseguido trabajo. Se te veía tan orgullosa de ti misma y tan feliz de poder ayudar que, sinceramente, no pude evitar llorar un poco, porque sé lo que estabas pasando, al menos un poco. Verte así fue muy lindo para mí; es difícil encontrar personas que estén genuinamente felices por esas cosas. Ni siquiera yo estuve tan contento cuando conseguí el mío. Y fue eso lo que terminó de enamorarme de ti.',
          'Yo ya sentía demasiado por ti y no pude aguantar tanto. Llegó julio, me mandaste mi carta de cumpleaños, agarré mis pantalones y te dije que me gustabas tanto. Tenía miedo de que me mandaras a volar, pero tenía que hacerlo, ya no aguantaba. Y desde ahí empezamos a intentarlo.'
        ]
      },
      {
        titulo: 'Por ti',
        texto: [
          'Dos días después me llegó la entrevista de trabajo, la que, hasta antes de empezar contigo, estaba decidido a rechazar, porque no me sentía listo y mucho menos tenía una razón para esforzarme tanto. Pero tú me dijiste que tenía que hacerlo, que era una muy buena oportunidad, y decidí aceptarlo. No te lo dije mucho esos días, pero fue por ti que entré y que me esforcé en eso. Sentía que te lo debía, que te debía ser la mejor versión de mí.',
          'Pasó un tiempito y otra cosa que me enamoró por completo fue la carta que le hiciste a Ali. Fue tan hermoso ver una acción tan pura… Y si bien no terminó como querías, a mí me cautivó. Me molestó también, pero me encantó, y dije dentro de mí que quisiera ser como tú, en ese y en muchos aspectos más. Con este tipo de cosas te fui conociendo muchísimo más.'
        ]
      },
      {
        titulo: 'Aprobaste mate',
        texto: [
          'Llegó tu última semana de exámenes, la más difícil, donde te vi mucho más estresada; encima tuvimos que hablar menos por temas x. Pero siempre traté de estar cuando me necesitabas. Te soy sincero: desde antes de que empezara yo ya tenía el presentimiento de que ibas a salir de todo eso, y así pasó.',
          'Llegó el día en que me dijiste que habías aprobado mate, y todo Aruma vio mi cara de alegría cuando lo leí. Traté de no lagrimear, porque solo tú me puedes ver así. De verdad, me llenó tanto leer eso.'
        ]
      },
      {
        titulo: 'Hoy',
        texto: [
          'Actualmente siento que estoy en el mejor momento contigo: hablamos más, compartimos más, hasta dormimos juntos, y estoy muy feliz de eso, de poder estar para ti.',
          'Porque, si bien aún no lo puedo estar físicamente, me llena mucho saber que puedo estar para ti cuando te sientas mal. Y amo la manera en la que te hago reír cuando estás mal; sería feliz el resto de mi vida haciendo eso, ayudándote.'
        ]
      },
      {
        titulo: 'Lo que viene',
        texto: [
          'Quién sabe qué pasará de aquí a un tiempo, pero en el día a día yo soy muy feliz contigo, y voy a tratar de que tú lo seas conmigo, pase lo que pase, en las buenas y en las malas. Como me dijiste cuando éramos amigos: estamos el uno para el otro.',
          'Te quiero muchísimo, mi titi, de verdad. Espero que el otro año esté lleno de alegrías para nosotros, sobre todo para ti, porque lo mereces. Mereces lo mejor de este mundo, y que no te quepa duda de que pronto llegarán cosas lindas para ti. Tarde o temprano, pero llegarán. ❤️'
        ]
      }
    ]
  },

  // Álbum de fotos: se muestran en orden aleatorio, 2 por página.
  // `larga` es la foto larguísima: va sola en una página y se desliza hacia arriba y abajo.
  // Para agregar fotos, ponlas en libros/2/ y añade su nombre a la lista `fotos` (o `videos` si es video).
  2: {
    tipo: 'album',
    etiqueta: 'LIBRO II',
    titulo: 'Nuestro álbum',
    subtitulo: 'Momentos al azar',
    intro: 'Un montón de recuerdos nuestros, sin orden, como aparecen en la cabeza.',
    carpeta: 'libros/2',
    porPagina: 2,
    larga: 'larga.jpg',
    fotos: [
      '01.jpg', '02.jpg', '03.jpg', '04.jpg', '05.jpg', '06.jpg', '07.jpg', '08.jpg', '09.jpg', '10.jpg',
      '11.jpg', '12.jpg', '13.jpg', '14.png', '15.jpg', '16.jpg', '17.jpg', '18.jpg', '19.jpg', '20.jpg',
      '21.jpg', '22.jpg', '23.jpg', '24.jpg', '25.jpg', '26.jpg', '27.jpg', '28.jpg', '29.jpg', '30.jpg',
      '31.jpg', '32.jpg', '33.jpg', '34.jpg', '35.jpg', '36.jpg', '37.jpg', '38.jpg', '39.jpg', '40.jpg',
      '41.jpg', '42.jpg', '43.jpg', '44.jpg', '45.jpg', '46.jpg', '47.jpg', '48.jpg', '49.jpg', '50.jpg',
      '51.jpg'
    ],
    // Videos: se mezclan con las fotos y se reproducen al tocarlos
    videos: ['video1.mp4']
  },


  // Carta de Navidad tipo cuento: cada página tiene un dibujito (`dibujo`, se dibuja en script.js → DOODLES)
  // y sus párrafos (`texto`).
  3: {
    tipo: 'carta',
    etiqueta: 'LIBRO III',
    titulo: 'Para ti, en Navidad',
    subtitulo: 'Navidad 2026',
    intro: 'Una carta escrita en la madrugada, escuchando musiquita… para leer despacito.',
    paginas: [
      {
        dibujo: 'regalo',
        texto: [
          'Hola, mi amor. Hoy es NAVIDAAA, wow, qué alegría, deaa. No me gusta mucho celebrar esta fecha, y creo que pocas veces en mi vida he regalado algo, pero ya me conoces: algo tenía que darte.',
          'No es la graaaan cosa, pero pues, intenté meter la mayor cantidad de cositas en uno solo. En otras circunstancias te hubiera mandado otras cosas, como la otra vez, pero esa vez casi TE DA UN INFARTO.'
        ]
      },
      {
        dibujo: 'lapiz',
        texto: [
          'Pero ya. Cuando hago este tipo de cosas no lo hago para que me quieras, lo hago para que sepas que te quiero. Y de verdad, me gusta mucho pasar horas escribiendo cosas, o haciendo cosas, para ti.',
          'A veces pienso que llegará el día en el que ya no se me ocurrirán más cosas por hacerte, y me da cosita. Pero, hasta que llegue ese día, nunca me cansaré de darte algo, y mucho menos de decirte dentro de ellas lo que siento y veo en ti.'
        ]
      },
      {
        dibujo: 'sol',
        texto: [
          'Tal vez lo digo por milésima vez, pero me encantas, y me encanta quien soy ahora: así, medio cursi, con metas. Me siento querido, soy feliz.',
          'A pesar de todos los problemas que vengo pasando, de todo el cansancio y el estrés, yo soy feliz, por ti.'
        ]
      },
      {
        dibujo: 'montana',
        texto: [
          'Antes de ti no tenía nada que hacer, era flojo, no tenía tanto estrés, pero no era feliz. Me faltaba el porqué luchar, y lo encontré en ti.',
          'Ahora valoro mucho más lo que me llega, porque me esfuerzo por ello, y pronto me llegará lo que más anhelo últimamente, que eres tú.'
        ]
      },
      {
        dibujo: 'avion',
        texto: [
          'Como me hiciste prometértelo, yo iré, y te haré mía. BUENO, VÁMONOS CALMANDO.',
          'Pero, mi amor, entenderás también que yo no puedo quedarme sin conocer a la persona que sacó la mejor versión de mi vida: la versión más madura, más cariñosa, la más trabajadora y estudiosa, la más comunicativa, y la más feliz también.'
        ]
      },
      {
        dibujo: 'corona',
        texto: [
          'Mira todo lo que has causado en mí. Y no es por nada, es porque estoy tratando de llegar a ser lo que veo en ti: una muchacha de bien, que se esfuerza, que quiere ser algo en la vida, que no se quiere quedar dependiendo de los demás; una muchacha que se levanta y que consigue lo que quiere sola.',
          'De esa muchacha estoy enamorado, y estoy orgulloso de la mujer con la que he tenido la dicha de compartir todo este año.'
        ]
      },
      {
        dibujo: 'montanaRusa',
        texto: [
          'Con sus altos y bajos en nuestra relación, pero valorando cada momento, porque se fue construyendo una de las cosas más lindas que he tenido en mi vida.',
          'Y gracias a Dios, hoy por hoy, a pesar de todo lo que pasó, siento que estamos en un muy buen momento. Me esfuerzo para que así sea, y sé que tú lo haces igual.'
        ]
      },
      {
        dibujo: 'luna',
        texto: [
          'Es por eso que siempre busco darte algo, como agradecimiento, porque tal vez en llamada no me expreso como lo hago escribiendo, en la madrugada, escuchando musiquitaaa.',
          'Ya tú me conoces, y me conoces muy bien, posiblemente de las personas que más me conocen en esta vida, y aun así eliges quedarte.'
        ]
      },
      {
        dibujo: 'guante',
        texto: [
          'Sé que soy algo rarito, y especialito, y tonto, pero que decidas quedarte me hace sentir muy valorado, y espero que tú te sientas igual por mí.',
          'Y el día que no sientas eso, espero que me lo digas, para meterme un golpe y quererte el triple. Es lo que quiero, hasta que nos veamos y la que me meta el golpe seas tú (sí quiero).'
        ]
      },
      {
        dibujo: 'lagrimas',
        texto: [
          'Estoy tan feliz de poder pasar Navidad pensando en ti. Posiblemente tome algo, y tal vezzzz TE VUELVA A LLORAR. Es que soy tan sensible, aunque no parezca, jascdkladsc.',
          'Bueno, tú ya lo viste: si le dijeras a cualquier persona que conozco que lloro de alegría, no te creería. Siempre ando serio, emo, como tú, ajkksj.'
        ]
      },
      {
        dibujo: 'paris',
        texto: [
          'En verdad, te quiero mucho, y pase lo que pase, yo siempre estaré feliz de poder estar para ti, sea por lo que sea, en las buenas y más en las malas.',
          'Fue lo que prometimos, ehhh, algún día de esos en que éramos amigos y me decías JUPA DE PARÍS, o como cuando hacíamos videollamada antes de que te fueras al colegio, o como cuando jugábamos con la Camila.'
        ]
      },
      {
        dibujo: 'telefono',
        texto: [
          'Poco a poco fuiste formando parte de mi día a día, y hablarte ya era un modo de vivir. Hoy en día, poco a poco se está volviendo hábito llamarte, cosa que normalmente odio hacer con cualquier persona.',
          'Pero mírame: si no te llamo, me siento inquieto. Te necesito escuchar. Sabes que soy muy auditivo, y que hasta me encanta escucharte susurrar, y otras cositas, ejem, ejem.'
        ]
      },
      {
        dibujo: 'abrazo',
        texto: [
          'Creo que me estoy expresando mucho, y YA TE ABURRIÓ LEER TODO, pero que sepas que te quiero demasiado. Creo que todos a mi alrededor se dieron cuenta de que me siento tan feliz contigo, y me encanta eso: que todos vean cómo estoy por ti, y solo por ti, mi amor, por ninguna otra Z..... ya.',
          'Pasa una muy linda Navidad, tal vez aún no conmigo, pero que sepas que mi alma siempre está abrazando a la tuya. Siempre.'
        ]
      },
      {
        dibujo: 'corazon',
        texto: [
          'Te quiero mucho, mi princesita hermosa, la princesita de mi vida, que me salvó en un momento en que estaba tan amargado con la vida, y espero que siga siendo así.',
          'Significas tanto para mí, y no solo eso: ya eres parte de mi vida. De hoy en adelante solo seré mejor y mejor, y todo empezó por ti. <3'
        ]
      }
    ]
  }
};
