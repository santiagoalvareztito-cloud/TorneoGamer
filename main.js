const participantes = [
  { id: 1, nombre: "Equipo Alpha", juego: "RTS", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
  { id: 2, nombre: "Equipo Nexus", juego: "MOBA", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
  { id: 3, nombre: "Equipo Vanguard", juego: "Shooter", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 },
  { id: 4, nombre: "Equipo Titan", juego: "RTS", pj: 0, pg: 0, pe: 0, pp: 0, pts: 0 }
];

const buscarInput = document.getElementById("buscarEquipo");
const filtroSelect = document.getElementById("filtroJuego");
const cuerpoTabla = document.getElementById("cuerpoTabla");
const formPartida = document.getElementById("formPartida");
const selectA = document.getElementById("equipoA");
const selectB = document.getElementById("equipoB");
const inputPtsA = document.getElementById("puntajeA");
const inputPtsB = document.getElementById("puntajeB");
const alertaPartida = document.getElementById("alertaPartida");

function cargarSelects() {
  selectA.innerHTML = "";
  selectB.innerHTML = "";

  participantes.forEach((p) => {
    const optA = document.createElement("option");
    optA.value = p.id;
    optA.textContent = `${p.nombre} (${p.juego})`;

    const optB = document.createElement("option");
    optB.value = p.id;
    optB.textContent = `${p.nombre} (${p.juego})`;

    selectA.appendChild(optA);
    selectB.appendChild(optB);
  });

  if (participantes.length > 1) {
    selectB.selectedIndex = 1;
  }
}

function renderizarTabla() {
  const texto = buscarInput.value.trim().toLowerCase();
  const juego = filtroSelect.value;

  const filtrados = participantes
    .filter((p) => {
      const coincideNombre = p.nombre.toLowerCase().includes(texto);
      const coincideJuego = juego === "TODOS" || p.juego === juego;
      return coincideNombre && coincideJuego;
    })
    .sort((a, b) => b.pts - a.pts || b.pg - a.pg);

  cuerpoTabla.innerHTML = "";

  if (filtrados.length === 0) {
    cuerpoTabla.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted">No hay resultados con ese filtro.</td>
      </tr>
    `;
    return;
  }

  filtrados.forEach((p, index) => {
    const fila = document.createElement("tr");
    if (index === 0) fila.classList.add("fila-destacada");
    fila.innerHTML = `
      <td>${index + 1}</td>
      <td>${p.nombre}</td>
      <td>${p.juego}</td>
      <td>${p.pj}</td>
      <td>${p.pg}</td>
      <td>${p.pe}</td>
      <td>${p.pp}</td>
      <td><strong>${p.pts}</strong></td>
    `;
    cuerpoTabla.appendChild(fila);
  });
}

function mostrarAlerta(mensaje, tipo) {
  alertaPartida.innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
}

formPartida.addEventListener("submit", (e) => {
  e.preventDefault();

  const idA = Number(selectA.value);
  const idB = Number(selectB.value);
  const ptsA = Number(inputPtsA.value);
  const ptsB = Number(inputPtsB.value);

  if (idA === idB) {
    mostrarAlerta("Error: el Participante A y el Participante B deben ser distintos.", "danger");
    return;
  }

  if (Number.isNaN(ptsA) || Number.isNaN(ptsB) || ptsA < 0 || ptsB < 0) {
    mostrarAlerta("Error: los puntajes deben ser números iguales o mayores a 0.", "danger");
    return;
  }

  const eqA = participantes.find((p) => p.id === idA);
  const eqB = participantes.find((p) => p.id === idB);

  eqA.pj += 1;
  eqB.pj += 1;

  if (ptsA > ptsB) {
    eqA.pg += 1;
    eqA.pts += 3;
    eqB.pp += 1;
  } else if (ptsB > ptsA) {
    eqB.pg += 1;
    eqB.pts += 3;
    eqA.pp += 1;
  } else {
    eqA.pe += 1;
    eqB.pe += 1;
    eqA.pts += 1;
    eqB.pts += 1;
  }

  renderizarTabla();
  mostrarAlerta(
    `Partida registrada: ${eqA.nombre} (${ptsA}) vs ${eqB.nombre} (${ptsB}).`,
    "success"
  );
});

buscarInput.addEventListener("input", renderizarTabla);
filtroSelect.addEventListener("change", renderizarTabla);

cargarSelects();
renderizarTabla();
