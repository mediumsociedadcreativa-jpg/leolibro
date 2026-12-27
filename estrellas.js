// =====================================================
// ESTRELLAS: votos por episodio con Google Sheets
// =====================================================

// Dirección de tu hoja (termina en /exec)
const direccionHoja = "https://script.google.com/macros/s/AKfycbwJ9BfeDE8uxCQ5i2614jHab6k2vDa2HYatmrU2tGu2hCMTlaxCwMzCY1sEitgUKdCx3Q/exec";

// CAMBIAR en cada libro
const libroVotado = "Ola de cicatrices";

let elegido = null;
let voto = 0;
let conteos = {};

// Formulario debajo de la ilustración
document.getElementById("ilustracion").insertAdjacentHTML("afterend", `
  <form id="votar" hidden>
    <p>¿Cuántas estrellas le das a este episodio?</p>
    <div id="estrellas"></div>
    <button type="submit" disabled>Enviar</button>
  </form>
  <p id="gracias" role="status"></p>
`);

const formulario = document.getElementById("votar");
const gracias = document.getElementById("gracias");
const enviar = formulario.querySelector('[type="submit"]');

// La pestaña Reseñas ahora se llama Estrellas
document.querySelector('[data-panel="resenas"]').textContent = "Estrellas";
const panel = document.getElementById("resenas");

// Las cinco estrellas
for (let n = 1; n <= 5; n++) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.textContent = "★";
  boton.setAttribute("aria-label", n + " estrellas");
  boton.onclick = () => {
    voto = n;
    enviar.disabled = false;
    pintar();
  };
  document.getElementById("estrellas").appendChild(boton);
}

function pintar() {
  document.querySelectorAll("#estrellas button").forEach((boton, i) => {
    boton.classList.toggle("marcada", i < voto);
  });
}

// Para que un navegador no repita su voto por accidente
function clave() {
  return "voto|" + libroVotado + "|" + elegido;
}

function yaVoto() {
  try {
    return localStorage.getItem(clave()) !== null;
  } catch (error) {
    return false;
  }
}

function prepararVoto() {
  voto = 0;
  enviar.disabled = true;
  pintar();
  formulario.hidden = yaVoto();
  gracias.textContent = yaVoto() ? "Ya votaste este episodio. ¡Gracias!" : "";
}

// Portada: totales. Episodio: votos por cada estrella
function mostrarConteos() {
  panel.textContent = "";
  const sumar = lista => lista.reduce((a, b) => a + b, 0);
  const filas = [];
  if (elegido === null) {
    episodios.forEach(episodio => {
      const lista = conteos[episodio.nombre];
      if (lista) filas.push([episodio.nombre, sumar(lista)]);
    });
  } else if (conteos[elegido]) {
    for (let n = 5; n >= 1; n--) {
      filas.push(["★".repeat(n) + "☆".repeat(5 - n), conteos[elegido][n - 1]]);
    }
    filas.push(["Total", sumar(conteos[elegido])]);
  }
  if (!filas.length) {
    panel.textContent = "Todavía no hay votos.";
    return;
  }
  const tabla = document.createElement("table");
  filas.forEach(([nombre, votos]) => {
    const fila = tabla.insertRow();
    fila.insertCell().textContent = nombre;
    fila.insertCell().textContent = votos;
  });
  panel.appendChild(tabla);
}

async function leerConteos() {
  try {
    const respuesta = await fetch(direccionHoja + "?libro=" + encodeURIComponent(libroVotado));
    conteos = await respuesta.json();
    mostrarConteos();
  } catch (error) {
    panel.textContent = "No se pudieron cargar los votos.";
  }
}

formulario.onsubmit = async evento => {
  evento.preventDefault();
  const episodio = elegido;
  const llave = clave();
  const datos = new URLSearchParams();
  datos.set("libro", libroVotado);
  datos.set("episodio", episodio);
  datos.set("estrellas", voto);
  enviar.disabled = true;
  try {
    const respuesta = await fetch(direccionHoja, { method: "POST", body: datos });
    if (!(await respuesta.json()).ok) throw new Error();
    try {
      localStorage.setItem(llave, "1");
    } catch (error) {}
    if (episodio === elegido) {
      formulario.hidden = true;
      gracias.textContent = "¡Gracias por tu voto!";
    }
    leerConteos();
  } catch (error) {
    gracias.textContent = "No se pudo enviar. Intenta de nuevo.";
  }
  enviar.disabled = voto === 0;
};

// Cada vez que se elige un episodio
const cargarEpisodio = cargar;
cargar = numero => {
  cargarEpisodio(numero);
  elegido = actual.nombre;
  document.getElementById("titulo-episodio").textContent =
    "Episodio " + (numero + 1) + "\n" + actual.nombre;
  prepararVoto();
  mostrarConteos();
};

// Títulos de la lista en dos líneas
document.querySelectorAll("#episodios button").forEach((boton, i) => {
  boton.textContent = "Episodio " + (i + 1) + "\n" + episodios[i].nombre + "  ▶";
});

mostrarConteos();
leerConteos();
