import {
  countSeats,
  displaySeats,
  findAdjacentPair,
  getAlmostFullSeats,
  getFullSeats,
  getPartiallyOccupiedSeats,
  initializeSeats,
  reserveSeat,
} from "./cinema";
import { initWebUI } from "./ui";

function printSection(title: string): void {
  console.log("\n" + "=".repeat(60));
  console.log(title);
  console.log("=".repeat(60));
}

function printSeatCounts(seats: number[][]): void {
  const counts = countSeats(seats);
  console.log(`Ocupados: ${counts.occupied}  |  Disponibles: ${counts.available}`);
}

function printAdjacentPairResult(seats: number[][]): void {
  const pair = findAdjacentPair(seats);
  if (pair) {
    console.log(
      `Par contiguo encontrado: fila ${pair.row}, columnas ${pair.col1} y ${pair.col2}`
    );
  } else {
    console.log("No hay asientos contiguos disponibles en la sala.");
  }
}

function runScenarioEmptyRoom(): void {
  printSection("Escenario 1: Sala vacía (todos los asientos disponibles)");
  const seats = initializeSeats();

  displaySeats(seats);
  printSeatCounts(seats);
  printAdjacentPairResult(seats);

  const result = reserveSeat(seats, 3, 4);
  console.log(result.message);
  displaySeats(seats);
}

function runScenarioPartiallyOccupied(): void {
  printSection("Escenario 2: Sala parcialmente ocupada");
  const seats = getPartiallyOccupiedSeats();

  displaySeats(seats);
  printSeatCounts(seats);
  printAdjacentPairResult(seats);

  console.log("\nIntentando reservar asiento ya ocupado (1, 0):");
  console.log(reserveSeat(seats, 1, 0).message);

  console.log("\nIntentando reservar asiento libre (3, 2):");
  console.log(reserveSeat(seats, 3, 2).message);
  displaySeats(seats);
}

function runScenarioAlmostFull(): void {
  printSection("Escenario 3: Sala casi llena (solo asientos sueltos)");
  const seats = getAlmostFullSeats();

  displaySeats(seats);
  printSeatCounts(seats);
  printAdjacentPairResult(seats);
}

function runScenarioCompletelyFull(): void {
  printSection("Escenario 4: Sala completamente llena");
  const seats = getFullSeats();

  displaySeats(seats);
  printSeatCounts(seats);
  printAdjacentPairResult(seats);

  console.log("\nIntentando reservar en sala llena (0, 0):");
  console.log(reserveSeat(seats, 0, 0).message);
}

function runConsoleDemo(): void {
  console.log("CINEMA SEAT MANAGER — Sistema de reserva de asientos");
  console.log("Sala: 8 filas × 10 asientos por fila\n");

  runScenarioEmptyRoom();
  runScenarioPartiallyOccupied();
  runScenarioAlmostFull();
  runScenarioCompletelyFull();

  console.log("\n" + "=".repeat(60));
  console.log("Pruebas completadas.");
  console.log("=".repeat(60));
}

if (typeof document !== "undefined") {
  initWebUI();
} else {
  runConsoleDemo();
}

export {};
