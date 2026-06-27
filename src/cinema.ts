/** Número de filas de la sala de cine. */
const ROWS = 8;

/** Número de columnas (asientos por fila). */
const COLS = 10;

/** Tipo para la matriz de asientos: 0 = disponible, 1 = ocupado. */
export type SeatMatrix = number[][];

/**
 * Crea una matriz bidimensional que representa la sala.
 * Todos los asientos inician disponibles (0) salvo que se pase un estado inicial.
 */
export function initializeSeats(initialState?: SeatMatrix): SeatMatrix {
  if (initialState) {
    return initialState.map((row) => [...row]);
  }

  const seats: SeatMatrix = [];
  for (let row = 0; row < ROWS; row++) {
    const rowSeats: number[] = [];
    for (let col = 0; col < COLS; col++) {
      rowSeats.push(0);
    }
    seats.push(rowSeats);
  }
  return seats;
}

/**
 * Imprime la sala en consola con L (libre) y X (ocupado),
 * incluyendo números de fila y columna para identificar cada posición.
 */
export function displaySeats(seats: SeatMatrix): void {
  const header = "    " + Array.from({ length: COLS }, (_, col) => String(col).padStart(2)).join(" ");
  console.log(header);
  console.log("    " + "─".repeat(COLS * 3));

  for (let row = 0; row < seats.length; row++) {
    let line = String(row).padStart(2) + "  ";
    for (let col = 0; col < seats[row].length; col++) {
      const symbol = seats[row][col] === 1 ? "X" : "L";
      line += symbol.padStart(2) + " ";
    }
    console.log(line);
  }

  console.log("");
  console.log("L = Disponible   X = Ocupado");
}

/**
 * Reserva un asiento en la fila y columna indicadas.
 * Valida límites y disponibilidad antes de marcarlo como ocupado (1).
 */
export function reserveSeat(
  seats: SeatMatrix,
  row: number,
  col: number
): { success: boolean; message: string } {
  if (row < 0 || row >= seats.length || col < 0 || col >= seats[0].length) {
    return {
      success: false,
      message: `Reserva fallida: la posición (${row}, ${col}) está fuera de la sala.`,
    };
  }

  if (seats[row][col] === 1) {
    return {
      success: false,
      message: `Reserva fallida: el asiento (${row}, ${col}) ya está ocupado.`,
    };
  }

  seats[row][col] = 1;
  return {
    success: true,
    message: `Reserva confirmada: asiento (${row}, ${col}) reservado correctamente.`,
  };
}

/**
 * Cuenta cuántos asientos están ocupados y cuántos disponibles en toda la sala.
 */
export function countSeats(seats: SeatMatrix): { occupied: number; available: number } {
  let occupied = 0;
  let available = 0;

  for (let row = 0; row < seats.length; row++) {
    for (let col = 0; col < seats[row].length; col++) {
      if (seats[row][col] === 1) {
        occupied++;
      } else {
        available++;
      }
    }
  }

  return { occupied, available };
}

/**
 * Busca el primer par de asientos libres contiguos en horizontal (misma fila).
 * Devuelve las posiciones [fila, columnaInicio] y [fila, columnaFin], o null si no hay pares.
 */
export function findAdjacentPair(
  seats: SeatMatrix
): { row: number; col1: number; col2: number } | null {
  for (let row = 0; row < seats.length; row++) {
    for (let col = 0; col < seats[row].length - 1; col++) {
      if (seats[row][col] === 0 && seats[row][col + 1] === 0) {
        return { row, col1: col, col2: col + 1 };
      }
    }
  }
  return null;
}

/** Estado parcialmente ocupado basado en el diagrama del proyecto. */
export function getPartiallyOccupiedSeats(): SeatMatrix {
  return initializeSeats([
    [0, 1, 0, 0, 1, 1, 0, 0, 1, 0],
    [1, 0, 0, 1, 0, 0, 1, 1, 0, 1],
    [0, 0, 1, 0, 1, 0, 0, 0, 1, 0],
    [0, 1, 0, 0, 0, 1, 1, 0, 0, 1],
    [1, 0, 0, 1, 1, 0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0, 1, 0, 0, 1, 1],
    [0, 1, 0, 0, 1, 0, 1, 0, 0, 0],
    [1, 0, 0, 1, 0, 0, 0, 1, 1, 0],
  ]);
}

/** Estado casi lleno: solo asientos sueltos, sin pares contiguos horizontales. */
export function getAlmostFullSeats(): SeatMatrix {
  return initializeSeats([
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
  ]);
}

/** Estado completamente lleno: todos los asientos ocupados. */
export function getFullSeats(): SeatMatrix {
  const seats = initializeSeats();
  for (let row = 0; row < seats.length; row++) {
    for (let col = 0; col < seats[row].length; col++) {
      seats[row][col] = 1;
    }
  }
  return seats;
}
