import {
  countSeats,
  findAdjacentPair,
  getAlmostFullSeats,
  getFullSeats,
  getPartiallyOccupiedSeats,
  initializeSeats,
  reserveSeat,
  type SeatMatrix,
} from "./cinema";

/** Matriz actual de la sala (0 = libre, 1 = ocupado). */
let seats: SeatMatrix = getPartiallyOccupiedSeats();

/** Par resaltado como JSON: [fila, columna1, columna2] o cadena vacía si no hay. */
let highlightedPairJson = "";

/** Indica si los botones del mapa ya tienen listeners conectados. */
let seatMapBound = false;

/** Clase de cuadrícula compartida entre encabezado de columnas y filas de asientos. */
const SEAT_GRID_CLASS = "grid grid-cols-[1.5rem_repeat(10,2.5rem)] items-center gap-x-1.5";

/**
 * Carga un nuevo estado de sala desde una matriz y limpia el resaltado de pares.
 */
function loadSeats(newSeats: SeatMatrix): void {
  seats = newSeats;
  highlightedPairJson = "";
  renderAll(true);
}

/**
 * Guarda el par contiguo a resaltar usando formato JSON simple.
 */
function setHighlightedPair(row: number, col1: number, col2: number): void {
  highlightedPairJson = JSON.stringify([row, col1, col2]);
}

/**
 * Lee el par resaltado desde JSON; devuelve null si no hay par activo.
 */
function getHighlightedPair(): number[] | null {
  if (!highlightedPairJson) {
    return null;
  }
  return JSON.parse(highlightedPairJson) as number[];
}

/**
 * Actualiza los contadores de asientos ocupados y disponibles en la interfaz.
 */
function updateStats(): void {
  const counts = countSeats(seats);
  const occupiedEl = document.querySelector<HTMLElement>("#stat-occupied");
  const availableEl = document.querySelector<HTMLElement>("#stat-available");

  if (occupiedEl) {
    occupiedEl.textContent = String(counts.occupied);
  }
  if (availableEl) {
    availableEl.textContent = String(counts.available);
  }
}

/**
 * Muestra un mensaje de feedback para la operación realizada.
 */
function showMessage(text: string, isError: boolean): void {
  const messageEl = document.querySelector<HTMLElement>("#message");
  if (!messageEl) {
    return;
  }

  messageEl.textContent = text;
  messageEl.classList.toggle("border-red-300", isError);
  messageEl.classList.toggle("bg-red-50", isError);
  messageEl.classList.toggle("text-red-800", isError);
  messageEl.classList.toggle("border-emerald-300", !isError);
  messageEl.classList.toggle("bg-emerald-50", !isError);
  messageEl.classList.toggle("text-emerald-800", !isError);
}

/**
 * Devuelve las clases Tailwind según el estado del asiento.
 */
function getSeatClasses(row: number, col: number, occupied: boolean): string {
  const pair = getHighlightedPair();
  const isHighlighted =
    pair !== null && pair[0] === row && (col === pair[1] || col === pair[2]);

  const base =
    "flex h-10 w-10 items-center justify-center rounded-lg border-2 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

  if (occupied) {
    return `${base} cursor-not-allowed border-red-400 bg-red-500 text-white`;
  }

  if (isHighlighted) {
    return `${base} cursor-pointer border-amber-400 bg-amber-300 text-amber-950 ring-2 ring-amber-500 ring-offset-1`;
  }

  return `${base} cursor-pointer border-emerald-400 bg-emerald-400 text-emerald-950 hover:bg-emerald-300`;
}

/**
 * Actualiza un botón de asiento existente sin recrear el DOM.
 */
function updateSeatButton(button: HTMLButtonElement, row: number, col: number): void {
  const occupied = seats[row][col] === 1;
  button.className = getSeatClasses(row, col, occupied);
  button.textContent = occupied ? "X" : "L";
  button.disabled = occupied;
  button.setAttribute(
    "aria-label",
    occupied
      ? `Fila ${row}, columna ${col}, ocupado`
      : `Fila ${row}, columna ${col}, disponible`
  );
}

/**
 * Construye el mapa completo cuando cambia el escenario (80 asientos nuevos).
 */
function buildSeatMap(): void {
  const mapEl = document.querySelector<HTMLElement>("#seat-map");
  if (!mapEl) {
    return;
  }

  mapEl.replaceChildren();

  for (let row = 0; row < seats.length; row++) {
    const rowEl = document.createElement("div");
    rowEl.className = SEAT_GRID_CLASS;
    rowEl.setAttribute("data-seat-row", "");
    rowEl.setAttribute("role", "row");

    const rowLabel = document.createElement("span");
    rowLabel.className = "text-right text-xs font-semibold text-slate-500";
    rowLabel.textContent = String(row);
    rowEl.appendChild(rowLabel);

    for (let col = 0; col < seats[row].length; col++) {
      const seatBtn = document.createElement("button");
      seatBtn.type = "button";
      seatBtn.setAttribute("data-seat-col", "");
      seatBtn.setAttribute("data-row", String(row));
      seatBtn.setAttribute("data-col", String(col));
      seatBtn.setAttribute("role", "gridcell");
      updateSeatButton(seatBtn, row, col);
      rowEl.appendChild(seatBtn);
    }

    mapEl.appendChild(rowEl);
  }
}

/**
 * Actualiza los asientos existentes en el DOM sin reconstruir la cuadrícula.
 */
function renderSeatMap(rebuild = false): void {
  const mapEl = document.querySelector<HTMLElement>("#seat-map");
  if (!mapEl) {
    return;
  }

  const seatButtons = mapEl.querySelectorAll<HTMLButtonElement>("[data-seat-col]");

  if (rebuild || seatButtons.length !== seats.length * seats[0].length) {
    buildSeatMap();
    return;
  }

  for (let i = 0; i < seatButtons.length; i++) {
    const button = seatButtons[i];
    const row = Number(button.dataset.row);
    const col = Number(button.dataset.col);
    updateSeatButton(button, row, col);
  }
}

/**
 * Reserva un asiento al hacer clic y actualiza la vista.
 */
function handleSeatClick(row: number, col: number): void {
  const result = reserveSeat(seats, row, col);
  showMessage(result.message, !result.success);

  if (result.success) {
    highlightedPairJson = "";
  }

  renderAll();
}

/**
 * Busca y resalta el primer par de asientos contiguos disponibles.
 */
function handleFindPair(): void {
  const pair = findAdjacentPair(seats);

  if (!pair) {
    highlightedPairJson = "";
    showMessage("No hay asientos contiguos disponibles en la sala.", true);
    renderSeatMap();
    return;
  }

  setHighlightedPair(pair.row, pair.col1, pair.col2);
  showMessage(
    `Par contiguo encontrado: fila ${pair.row}, columnas ${pair.col1} y ${pair.col2}.`,
    false
  );
  renderSeatMap();
}

/**
 * Conecta clics en la cuadrícula mediante delegación de eventos (un solo listener).
 */
function bindSeatMap(): void {
  if (seatMapBound) {
    return;
  }

  const mapEl = document.querySelector<HTMLElement>("#seat-map");
  if (!mapEl) {
    return;
  }

  mapEl.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement) || !target.hasAttribute("data-seat-col")) {
      return;
    }

    if (target.disabled) {
      return;
    }

    const row = Number(target.dataset.row);
    const col = Number(target.dataset.col);
    handleSeatClick(row, col);
  });

  seatMapBound = true;
}

/**
 * Vuelve a dibujar estadísticas y mapa de asientos.
 */
function renderAll(rebuild = false): void {
  updateStats();
  renderSeatMap(rebuild);
}

/**
 * Conecta los controles de escenario y acciones con sus manejadores.
 */
function bindControls(): void {
  const scenarios: Array<[string, () => SeatMatrix]> = [
    ["btn-empty", () => initializeSeats()],
    ["btn-partial", () => getPartiallyOccupiedSeats()],
    ["btn-almost-full", () => getAlmostFullSeats()],
    ["btn-full", () => getFullSeats()],
  ];

  for (let i = 0; i < scenarios.length; i++) {
    const [id, getSeats] = scenarios[i];
    const btn = document.querySelector<HTMLButtonElement>(`#${id}`);
    if (btn) {
      btn.addEventListener("click", () => {
        loadSeats(getSeats());
        showMessage("Escenario cargado. Haz clic en un asiento libre (L) para reservar.", false);
      });
    }
  }

  const findPairBtn = document.querySelector<HTMLButtonElement>("#btn-find-pair");
  if (findPairBtn) {
    findPairBtn.addEventListener("click", handleFindPair);
  }
}

/**
 * Inicializa la interfaz web del gestor de asientos.
 */
export function initWebUI(): void {
  bindControls();
  bindSeatMap();
  renderAll(true);
}
