PÁGINA DE NAVIDAD (HTML ESTÁTICO)

Cómo se ve:
1. Intro tipo película (empieza sola): Polo Norte -> la cámara se acerca a la casa de Papá Noel -> se abre la puerta.
2. Sala: Papá Noel a la derecha junto a una librería, árbol con 4 regalos a la izquierda.
   - Los 3 primeros que abra sueltan squishies, una cocinita de juguete y un unicornio de
     peluche (en orden aleatorio). El ÚLTIMO, sea cual sea, siempre es el código de Robux
     (con botón para copiarlo).
   - Textos de los regalos: SYMBOLIC en script.js.
   - A los 25 s aparece una pista; si al minuto no ha abierto ninguno, los regalos brillan.
   - Al tocar la librería, la cámara se acerca y queda solo la librería (botón "Volver a la sala").
     De cerca se pueden tocar:
       · 3 libros especiales. El LIBRO I ya se abre: es un libro de páginas que se pasan
         (flechas, deslizando el dedo o con las teclas ← →). Su contenido está en libros.js
         y sus fotos van en libros/1/ (ver libros/1/LEEME.txt).
         El LIBRO II es un álbum: 51 fotos y 1 video (video1.mp4) de libros/2/ en orden
         aleatorio (cambia cada vez que se abre), 2 por página; la foto larga (larga.jpg) va
         sola y se desliza arriba/abajo. Mientras suena el video, la música de fondo se pausa.
         Al tocar cualquier foto se ve en grande.
         El LIBRO III es tu carta de Navidad tipo cuento: 14 páginas, cada una con un dibujito
         (BOOKS[3] en libros.js; el campo `dibujo` elige cuál, los dibujos están en DOODLES en script.js).
       · El portarretrato dorado (2ª repisa) brilla suavemente; al tocarlo se ve en grande
         la foto libros/3/foto.jpg en un marco dorado.
       · La flor de Pascua (repisa de arriba) brilla; al tocarla saltan dos peluches
         (la princesita Sofía y Olaf) que se quedan en la repisa para siempre
         (se guarda en el navegador). Para volver a probarlo: index.html?reiniciar
       · 2 cajones abajo que se abren y cierran. Del cajón 1 sale una grabadora antigua
         que reproduce music/grabacion.m4a (la música de fondo se pausa mientras suena).
         Del cajón 2 sale un reproductor MP3 rosado con "Found Love" (We the Lion) y la letra
         en español que va avanzando con la canción: audio en cancion/found-love.mp3 y la letra
         en cancion/letra.js (formato [m:ss] línea).
   - SÓTANO SECRETO: cada toque a la chimenea muestra un numerito (si para de tocar, vuelve a 0).
     Al llegar a 67 toques seguidos la chimenea se corre, aparece un pasillo secreto y se baja
     a un sótano en perspectiva: foco colgando, escalera, lucecitas en la pared, neón de corazón,
     un mueble grande con repisas (libros, capibara, hiedra, arbolito, carrito, fotos, reloj) con
     la tele en el centro (en la repisa de arriba a la izquierda hay un libro rojo "ARCHIVO" que
     brilla: abre el archivo de recuerdos con todas las cartas; están en archivo/ y la lista en
     archivo.js), planta grande, lámpara de pie, puf con cojín, un ratoncito blanco, una mesita de estar con tazas de chocolate,
     galletas, vela, florerito y portarretratos, y una mesita con tocadiscos + un cajón con 3 discos.
     También hay una tele antigua: al tocarla se prende (estática) con "Si la vida te da
     mandarinas" y se ve en grande reproduciendo videos/mandarinas.mp4 (la música de fondo
     se pausa). El video se cambia en TV_VIDEO en script.js. Al tocar un disco suena
     su música (la música de fondo se pausa). Canciones: discos/1, discos/2, discos/3 y la
     lista en discos.js. Para ir directo: index.html#sotano
   - EASTER EGG: un unicornio chiquito se asoma de vez en cuando detrás de la chimenea
     (en celular, por encima de la librería). Al tocarlo sale trotando hasta Papá Noel y
     después pasea solo por el piso si no lo tocan (a veces se detiene a olfatear).
     Aparece una barra para darle de comer, hacerle mimos, jugar y hacerlo dormir.
     Con 5 cuidados se llena su medidor de cariño 💖. Papá Noel a veces da la pista:
     "Creo que alguien chiquito se esconde por aquí… 🤫".

Sonido: music/navidad.mp3 (música) y music/fogata.mp3 (fogata, más bajito) suenan en loop.
(El navegador solo deja sonar la música después del primer toque en la pantalla.)

Para revisar la intro en un segundo exacto: index.html?t=5
Para ir directo a la sala: index.html#sala
Para ir directo a la librería: index.html#libreria
Para ir directo al libro 1: index.html#libro-1
Para ir directo al álbum: index.html#libro-2
Para ir directo a la carta del libro III: index.html#libro-3

En celular todo se ve en HORIZONTAL: index.html manda a celular.html, que muestra la página
girada si el celular está vertical (funciona aunque la rotación esté bloqueada). Al abrir sale
un aviso "Gira tu celular" que desaparece solo. En Android, con el primer toque se pone en
pantalla completa horizontal. (Sube también celular.html.)

Publicar en GitHub Pages:
1. Sube TODO el contenido de esta carpeta a la raíz de un repositorio.
2. Settings > Pages > Deploy from a branch > main > /root > Save.
