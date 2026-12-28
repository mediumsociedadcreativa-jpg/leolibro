// =====================================================
// DATOS DEL LIBRO: es lo único que cambias en cada libro
// =====================================================

// Cada bloque { } es un episodio.
// "segundo" indica cuándo entra cada imagen.
// Ejemplo: minuto 2:10 = segundo 130
// El texto de cada episodio va en su archivo .txt

const episodios = [
  {
    nombre: "En una mirada profunda",
    audio: "audios/episodio-01.mp3",
    ilustraciones: [
      { segundo: 0, imagen: "imagenes/episodio-01-a.svg" },
      { segundo: 7, imagen: "imagenes/episodio-01-b.svg" },
      { segundo: 14, imagen: "imagenes/episodio-01-c.svg" }
    ],
    texto: "textos/episodio-01.txt"
  },
  {
    nombre: "La cicatriz que nunca se dibujó",
    audio: "audios/episodio-02.mp3",
    ilustraciones: [
      { segundo:   0, imagen: "imagenes/episodio-02-d.png" },
      { segundo:  10, imagen: "imagenes/episodio-02-b.png" },
      { segundo:  27, imagen: "imagenes/episodio-02-c.png" },
      { segundo:  57, imagen: "imagenes/episodio-02-d.png" },
      { segundo:  60, imagen: "imagenes/episodio-02-r.png" },
      { segundo: 122, imagen: "imagenes/episodio-02-f.png" },
      { segundo: 131, imagen: "imagenes/episodio-02-z.png" }
    ],
    texto: "textos/episodio-02.txt"
  },

  {
    nombre: "Ecos del cambio",
    audio: "audios/episodio-03.mp3",
    ilustraciones: [
      { segundo:   0, imagen: "imagenes/episodio-03-a.png" },
      { segundo: 105, imagen: "imagenes/episodio-02-r.png" },
      { segundo: 152, imagen: "imagenes/episodio-03-z.png" }
    ],
    texto: "textos/episodio-03.txt"
  },

  {
    nombre: "La historia del tío Toño",
    audio: "audios/episodio-03.mp3",
    ilustraciones: [
      { segundo: 0, imagen: "imagenes/episodio-03-a.svg" },
      { segundo: 7, imagen: "imagenes/episodio-03-b.svg" },
      { segundo: 14, imagen: "imagenes/episodio-03-c.svg" }
    ],
    texto: "textos/episodio-03.txt"
  },

  {
    nombre: "La cadena invisible",
    audio: "audios/episodio-03.mp3",
    ilustraciones: [
      { segundo: 0, imagen: "imagenes/episodio-03-a.svg" },
      { segundo: 7, imagen: "imagenes/episodio-03-b.svg" },
      { segundo: 14, imagen: "imagenes/episodio-03-c.svg" }
    ],
    texto: "textos/episodio-03.txt"
  },

  {
    nombre: "Fui tocada... pero no alcanzada",
    audio: "audios/episodio-03.mp3",
    ilustraciones: [
      { segundo: 0, imagen: "imagenes/episodio-03-a.svg" },
      { segundo: 7, imagen: "imagenes/episodio-03-b.svg" },
      { segundo: 14, imagen: "imagenes/episodio-03-c.svg" }
    ],
    texto: "textos/episodio-03.txt"
  },

  {
    nombre: "En la grieta de la piedra.",
    audio: "audios/episodio-03.mp3",
    ilustraciones: [
      { segundo: 0, imagen: "imagenes/episodio-03-a.svg" },
      { segundo: 7, imagen: "imagenes/episodio-03-b.svg" },
      { segundo: 14, imagen: "imagenes/episodio-03-c.svg" }
    ],
    texto: "textos/episodio-03.txt"
  }

];

// =====================================================
// FUNCIONAMIENTO: de aquí para abajo no cambies nada
// =====================================================
const audio = document.getElementById("audio");
const ilustracion = document.getElementById("ilustracion");
const lineas = document.getElementById("lineas");
const lista = document.getElementById("episodios");
let actual = episodios[0];
let bloques = [];

// Divide un texto largo en partes que caben en dos líneas
function partir(texto) {
  const partes = [""];
  texto.split(/\s+/).filter(Boolean).forEach(palabra => {
    const ultima = partes[partes.length - 1];
    if (ultima && (ultima + " " + palabra).length > 100) {
      partes.push(palabra);
    } else {
      partes[partes.length - 1] = (ultima + " " + palabra).trim();
    }
  });
  return partes;
}

// Lee el archivo .txt y reconoce las marcas [minuto:segundo]
async function leerTexto(episodio) {
  bloques = [];
  lineas.textContent = "";
  try {
    const respuesta = await fetch(episodio.texto);
    if (!respuesta.ok) throw new Error();
    const trozos = (await respuesta.text()).split(/\[(\d+):(\d\d)\]/);
    if (episodio !== actual) return;
    bloques = [{ segundo: 0, partes: partir(trozos[0]) }];
    for (let i = 1; i < trozos.length; i += 3) {
      const segundo = Number(trozos[i]) * 60 + Number(trozos[i + 1]);
      bloques.push({ segundo: segundo, partes: partir(trozos[i + 2]) });
    }
    actualizar();
  } catch (error) {
    lineas.textContent = "No se pudo abrir el texto.";
  }
}

// Reparte el texto según el avance del audio
function mostrarTexto() {
  if (!bloques.length) return;
  const tiempo = audio.currentTime;
  let i = bloques.length - 1;
  while (i > 0 && bloques[i].segundo > tiempo) i--;
  const bloque = bloques[i];
  const fin = bloques[i + 1] ? bloques[i + 1].segundo : audio.duration;
  const avance = (tiempo - bloque.segundo) / (fin - bloque.segundo) || 0;
  let letras = avance * bloque.partes.join("").length;
  let n = 0;
  while (n < bloque.partes.length - 1 && letras >= bloque.partes[n].length) {
    letras -= bloque.partes[n].length;
    n++;
  }
  lineas.textContent = bloque.partes[n];
}

// Busca lo que corresponde al segundo en que va el audio
function segun(listado, tiempo) {
  return listado.filter(item => item.segundo <= tiempo).pop() || listado[0];
}

// Actualiza la ilustración y las dos líneas
function actualizar() {
  const imagen = segun(actual.ilustraciones, audio.currentTime).imagen;
  if (ilustracion.getAttribute("src") !== imagen) {
    ilustracion.src = imagen;
  }
  mostrarTexto();
}

// Carga un episodio
function cargar(numero) {
   document.querySelector(".reproductor").hidden = false;
  actual = episodios[numero];
  document.getElementById("titulo-episodio").textContent =
    `Episodio ${numero + 1}. ${actual.nombre}`;
  audio.src = actual.audio;
  leerTexto(actual);
  actualizar();
  [...lista.children].forEach((boton, i) => {
    boton.classList.toggle("sonando", i === numero);
  });
}

// Crea la lista de episodios
episodios.forEach((episodio, i) => {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = `Episodio ${i + 1}: ${episodio.nombre} ▶`;
  boton.onclick = () => {
    cargar(i);
    audio.play().catch(() => {});
  };
  lista.appendChild(boton);
});

audio.ontimeupdate = actualizar;

// Cambio de pestaña
document.querySelectorAll(".pestanas button").forEach(boton => {
  boton.onclick = () => {
    document.querySelectorAll(".pestanas button").forEach(otro => {
      otro.classList.toggle("activa", otro === boton);
      document.getElementById(otro.dataset.panel).hidden = otro !== boton;
    });
  };
});

// Al entrar se muestra la portada, sin episodio seleccionado
ilustracion.src = "imagenes/portada.png";
document.getElementById("titulo-episodio").textContent = "Elige un episodio";
document.querySelector(".reproductor").hidden = true;
