const CUPOS_MAXIMOS = 10;

const REGLAS_JUEGOS = {
  "Mobile Legends": { integrantes: 5 },
  "Dota 2": { integrantes: 5 },
  "Left 4 Dead": { integrantes: 4 },
  "Free Fire": { integrantes: 4 }
};

const equiposPorJuego = {
  "Mobile Legends": [],
  "Dota 2": [],
  "Left 4 Dead": [],
  "Free Fire": []
};

const historialPartidas = [];

const formEquipo = document.getElementById("formEquipo");
const nombreEquipoInput = document.getElementById("nombreEquipo");
const juegoEquipoSelect = document.getElementById("juegoEquipo");
const camposIntegrantesDiv = document.getElementById("camposIntegrantes");
const alertaEquipoDiv = document.getElementById("alertaEquipo");

const formPartida = document.getElementById("formPartida");
const juegoPartidaSelect = document.getElementById("juegoPartida");
const equipoASelect = document.getElementById("equipoA");
const equipoBSelect = document.getElementById("equipoB");
const puntajeAInput = document.getElementById("puntajeA");
const puntajeBInput = document.getElementById("puntajeB");
const alertaPartidaDiv = document.getElementById("alertaPartida");

const cuerpoTablaEquipos = document.getElementById("cuerpoTablaEquipos");
const cuerpoTablaResultados = document.getElementById("cuerpoTablaResultados");
const contenedorTablas = document.getElementById("contenedorTablas");

function mostrarAlerta(contenedor, mensaje, tipo = "danger") {
  if (!contenedor) {
    return;
  }
  contenedor.innerHTML = `
    <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
      ${mensaje}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    </div>
  `;
}

function renderCamposIntegrantes() {
  if (!juegoEquipoSelect || !camposIntegrantesDiv) {
    return;
  }

  const juego = juegoEquipoSelect.value;
  camposIntegrantesDiv.innerHTML = "";

  if (!juego || !REGLAS_JUEGOS[juego]) {
    return;
  }

  const cantidad = REGLAS_JUEGOS[juego].integrantes;
  for (let i = 1; i <= cantidad; i++) {
    const col = document.createElement("div");
    col.className = "col-md-6";
    col.innerHTML = `
      <label for="integrante${i}" class="form-label">Nombre completo - Integrante ${i}</label>
      <input
        type="text"
        id="integrante${i}"
        class="form-control integrante-input"
        placeholder="Nombre y apellido del integrante ${i}"
      />
    `;
    camposIntegrantesDiv.appendChild(col);
  }
}

function actualizarSelectsPartida() {
  if (!juegoPartidaSelect || !equipoASelect || !equipoBSelect) {
    return;
  }

  const juego = juegoPartidaSelect.value;
  const lista = equiposPorJuego[juego] || [];

  equipoASelect.innerHTML = "";
  equipoBSelect.innerHTML = "";

  if (lista.length === 0) {
    const opcionVaciaA = document.createElement("option");
    opcionVaciaA.value = "";
    opcionVaciaA.textContent = "No hay equipos registrados en este juego";
    equipoASelect.appendChild(opcionVaciaA);

    const opcionVaciaB = document.createElement("option");
    opcionVaciaB.value = "";
    opcionVaciaB.textContent = "No hay equipos registrados en este juego";
    equipoBSelect.appendChild(opcionVaciaB);
    return;
  }

  lista.forEach((eq) => {
    const optA = document.createElement("option");
    optA.value = eq.nombre;
    optA.textContent = eq.nombre;
    equipoASelect.appendChild(optA);

    const optB = document.createElement("option");
    optB.value = eq.nombre;
    optB.textContent = eq.nombre;
    equipoBSelect.appendChild(optB);
  });

  if (lista.length > 1) {
    equipoBSelect.selectedIndex = 1;
  }
}

function renderTablaEquipos() {
  if (!cuerpoTablaEquipos) {
    return;
  }

  const todosLosEquipos = Object.keys(REGLAS_JUEGOS).flatMap((juego) =>
    equiposPorJuego[juego].map((eq) => ({ ...eq, juego }))
  );

  if (todosLosEquipos.length === 0) {
    cuerpoTablaEquipos.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted">
          Aún no hay equipos registrados.
        </td>
      </tr>
    `;
    return;
  }

  cuerpoTablaEquipos.innerHTML = todosLosEquipos
    .map(
      (eq, index) => `
      <tr>
        <td>${index + 1}</td>
        <td><strong>${eq.nombre}</strong></td>
        <td>${eq.juego}</td>
        <td>${eq.integrantes.join(", ")}</td>
      </tr>
    `
    )
    .join("");
}

function renderTablaResultados() {
  if (!cuerpoTablaResultados) {
    return;
  }

  if (historialPartidas.length === 0) {
    cuerpoTablaResultados.innerHTML = `
      <tr>
        <td colspan="6" class="text-center text-muted">
          Aún no hay partidas registradas.
        </td>
      </tr>
    `;
    return;
  }

  cuerpoTablaResultados.innerHTML = historialPartidas
    .map(
      (p, index) => `
      <tr>
        <td>${index + 1}</td>
        <td>${p.juego}</td>
        <td><strong>${p.equipoA}</strong></td>
        <td><strong>${p.ptsA} - ${p.ptsB}</strong></td>
        <td><strong>${p.equipoB}</strong></td>
        <td>${p.resultado}</td>
      </tr>
    `
    )
    .join("");
}

function renderTablasPosiciones() {
  if (!contenedorTablas) {
    return;
  }

  contenedorTablas.innerHTML = "";

  Object.keys(REGLAS_JUEGOS).forEach((juego) => {
    const equipos = [...equiposPorJuego[juego]].sort((a, b) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      if (b.pg !== a.pg) return b.pg - a.pg;
      return a.nombre.localeCompare(b.nombre);
    });

    const bloque = document.createElement("div");
    bloque.className = "mb-4 tabla-juego";
    bloque.setAttribute("data-juego", juego);

    let filasHTML = "";
    if (equipos.length === 0) {
      filasHTML = `
        <tr>
          <td colspan="7" class="text-center text-muted">
            Aún no hay equipos registrados en ${juego} (0/${CUPOS_MAXIMOS} cupos usados).
          </td>
        </tr>
      `;
    } else {
      filasHTML = equipos
        .map(
          (eq, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>
              <strong>${eq.nombre}</strong>
              <div class="small text-muted">${eq.integrantes.join(", ")}</div>
            </td>
            <td>${eq.pj}</td>
            <td>${eq.pg}</td>
            <td>${eq.pe}</td>
            <td>${eq.pp}</td>
            <td><strong>${eq.pts}</strong></td>
          </tr>
        `
        )
        .join("");
    }

    bloque.innerHTML = `
      <h3 class="h5 mb-2">${juego} (${equiposPorJuego[juego].length}/${CUPOS_MAXIMOS} equipos)</h3>
      <div class="table-responsive">
        <table class="table table-bordered table-hover align-middle">
          <thead class="table-dark">
            <tr>
              <th>#</th>
              <th>Equipo e Integrantes</th>
              <th>PJ</th>
              <th>PG</th>
              <th>PE</th>
              <th>PP</th>
              <th>Pts</th>
            </tr>
          </thead>
          <tbody>
            ${filasHTML}
          </tbody>
        </table>
      </div>
    `;

    contenedorTablas.appendChild(bloque);
  });
}

if (formEquipo && nombreEquipoInput && juegoEquipoSelect) {
  formEquipo.addEventListener("submit", (e) => {
    e.preventDefault();

    const nombre = nombreEquipoInput.value.trim();
    const juego = juegoEquipoSelect.value;

    if (!juego || !REGLAS_JUEGOS[juego]) {
      mostrarAlerta(alertaEquipoDiv, "Debe seleccionar un juego para registrar el equipo.");
      return;
    }

    if (!nombre) {
      mostrarAlerta(alertaEquipoDiv, "Debe ingresar el nombre del equipo.");
      return;
    }

    if (equiposPorJuego[juego].length >= CUPOS_MAXIMOS) {
      mostrarAlerta(
        alertaEquipoDiv,
        `Los cupos se han acabado para ${juego} (máximo ${CUPOS_MAXIMOS} equipos registrados).`
      );
      return;
    }

    const cantidadRequerida = REGLAS_JUEGOS[juego].integrantes;
    const inputsIntegrantes = Array.from(document.querySelectorAll(".integrante-input"));

    if (inputsIntegrantes.length !== cantidadRequerida) {
      mostrarAlerta(alertaEquipoDiv, "Complete los campos de integrantes del juego seleccionado.");
      return;
    }

    const integrantes = [];
    for (let i = 0; i < inputsIntegrantes.length; i++) {
      const valor = inputsIntegrantes[i].value.trim();
      if (!valor) {
        mostrarAlerta(
          alertaEquipoDiv,
          `El nombre completo del integrante ${i + 1} es obligatorio para ${juego}.`
        );
        return;
      }
      integrantes.push(valor);
    }

    const duplicado = equiposPorJuego[juego].some(
      (eq) => eq.nombre.toLowerCase() === nombre.toLowerCase()
    );
    if (duplicado) {
      mostrarAlerta(alertaEquipoDiv, `Ya existe un equipo llamado "${nombre}" en ${juego}.`);
      return;
    }

    equiposPorJuego[juego].push({
      nombre,
      juego,
      integrantes,
      pj: 0,
      pg: 0,
      pe: 0,
      pp: 0,
      pts: 0
    });

    formEquipo.reset();
    if (camposIntegrantesDiv) {
      camposIntegrantesDiv.innerHTML = "";
    }
    actualizarSelectsPartida();
    renderTablaEquipos();
    renderTablasPosiciones();

    mostrarAlerta(
      alertaEquipoDiv,
      `Equipo "${nombre}" registrado en ${juego} (${equiposPorJuego[juego].length}/${CUPOS_MAXIMOS} cupos).`,
      "success"
    );
  });
}

if (formPartida && juegoPartidaSelect && equipoASelect && equipoBSelect && puntajeAInput && puntajeBInput) {
  formPartida.addEventListener("submit", (e) => {
    e.preventDefault();

    const juego = juegoPartidaSelect.value;
    const nombreA = equipoASelect.value;
    const nombreB = equipoBSelect.value;
    const ptsA = Number(puntajeAInput.value);
    const ptsB = Number(puntajeBInput.value);

    if (!nombreA || !nombreB) {
      mostrarAlerta(alertaPartidaDiv, "Debe haber equipos registrados en este juego para registrar una partida.");
      return;
    }

    if (nombreA === nombreB) {
      mostrarAlerta(alertaPartidaDiv, "Un equipo no puede enfrentarse contra sí mismo.");
      return;
    }

    if (Number.isNaN(ptsA) || Number.isNaN(ptsB) || ptsA < 0 || ptsB < 0) {
      mostrarAlerta(alertaPartidaDiv, "Los puntajes deben ser números iguales o mayores a 0.");
      return;
    }

    const equipoA = equiposPorJuego[juego].find((eq) => eq.nombre === nombreA);
    const equipoB = equiposPorJuego[juego].find((eq) => eq.nombre === nombreB);

    if (!equipoA || !equipoB) {
      mostrarAlerta(alertaPartidaDiv, "Ambos equipos deben pertenecer al mismo juego.");
      return;
    }

    equipoA.pj += 1;
    equipoB.pj += 1;

    let resultadoTexto = "";
    if (ptsA > ptsB) {
      equipoA.pg += 1;
      equipoA.pts += 3;
      equipoB.pp += 1;
      resultadoTexto = `Ganó ${nombreA}`;
    } else if (ptsB > ptsA) {
      equipoB.pg += 1;
      equipoB.pts += 3;
      equipoA.pp += 1;
      resultadoTexto = `Ganó ${nombreB}`;
    } else {
      equipoA.pe += 1;
      equipoB.pe += 1;
      equipoA.pts += 1;
      equipoB.pts += 1;
      resultadoTexto = "Empate";
    }

    historialPartidas.push({
      juego,
      equipoA: nombreA,
      equipoB: nombreB,
      ptsA,
      ptsB,
      resultado: resultadoTexto
    });

    puntajeAInput.value = 0;
    puntajeBInput.value = 0;
    renderTablaResultados();
    renderTablasPosiciones();

    mostrarAlerta(
      alertaPartidaDiv,
      `Partida de ${juego} registrada: ${nombreA} (${ptsA}) vs ${nombreB} (${ptsB}).`,
      "success"
    );
  });
}

if (juegoEquipoSelect) {
  juegoEquipoSelect.addEventListener("change", renderCamposIntegrantes);
}

if (juegoPartidaSelect) {
  juegoPartidaSelect.addEventListener("change", actualizarSelectsPartida);
}

actualizarSelectsPartida();
renderTablaEquipos();
renderTablaResultados();
renderTablasPosiciones();
