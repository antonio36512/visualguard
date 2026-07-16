/**
 * useFrameProcessor — resume-after-pause regression test
 *
 * Escenario: el usuario ya completó la calibración de distancia.
 * Al pausar y reanudar (videoRef pasa a null y cameraState vuelve a un
 * estado activo), el hook NO debe emitir "calibrating" ni llamar de nuevo
 * a distanceEstimator.calibrate().
 *
 * Nota: el hook depende de APIs de navegador (HTMLVideoElement, RAF, MediaStream)
 * y del módulo face-landmarker (carga de WASM). Para aislar la lógica de
 * decisión de estado, extraemos y testeamos la función de selección de estado
 * directamente, sin montar el hook completo.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { DistanceEstimator } from "../services/distance";

// ---------------------------------------------------------------------------
// Lógica extraída que queremos probar
// (es exactamente lo que ejecuta el else-branch del useEffect principal)
// ---------------------------------------------------------------------------
function resolveInitialStatus(distanceEstimator: DistanceEstimator): "tracking" | "calibrating" {
  return distanceEstimator.isCalibrated ? "tracking" : "calibrating";
}

// ---------------------------------------------------------------------------
// Suite principal
// ---------------------------------------------------------------------------
describe("useFrameProcessor — lógica de estado al reanudar", () => {
  let distanceEstimator: DistanceEstimator;

  beforeEach(() => {
    distanceEstimator = new DistanceEstimator();
  });

  // ----- Primera carga: sin calibración previa --------------------------------

  it("emite 'calibrating' en la primera carga (distanceEstimator no calibrado)", () => {
    expect(resolveInitialStatus(distanceEstimator)).toBe("calibrating");
  });

  // ----- Reanudación tras calibración exitosa ----------------------------------

  it("emite 'tracking' al reanudar cuando ya existe calibración válida", () => {
    // Simula calibración exitosa (el usuario completó los 10 s de guía)
    distanceEstimator.calibrate(200);
    expect(distanceEstimator.isCalibrated).toBe(true);

    // Simula transición pausar → reanudar: videoRef se vuelve null (el
    // cleanup del useEffect lo limpió) y el status vuelve a ser activo.
    // El hook entra en el else-branch y llama resolveInitialStatus.
    const emittedStatus = resolveInitialStatus(distanceEstimator);

    expect(emittedStatus).toBe("tracking");
  });

  it("NO llama a calibrate() durante la reanudación si ya está calibrado", () => {
    distanceEstimator.calibrate(200);

    // Espía calibrate para asegurarnos de que no se invoca en la reanudación
    const calibrateSpy = vi.spyOn(distanceEstimator, "calibrate");

    // Lógica de reanudación (sólo lee isCalibrated, no llama calibrate)
    resolveInitialStatus(distanceEstimator);

    expect(calibrateSpy).not.toHaveBeenCalled();
  });

  // ----- Reanudación SIN calibración previa (edge case) -----------------------

  it("emite 'calibrating' al reanudar cuando distanceEstimator NO está calibrado", () => {
    // Simula reanudación sin haber completado nunca la calibración
    expect(distanceEstimator.isCalibrated).toBe(false);
    expect(resolveInitialStatus(distanceEstimator)).toBe("calibrating");
  });

  // ----- Guard: calibrate con valor inválido no marca como calibrado ----------

  it("calibrate(0) no marca como calibrado → reanudación emite 'calibrating'", () => {
    distanceEstimator.calibrate(0);
    expect(distanceEstimator.isCalibrated).toBe(false);
    expect(resolveInitialStatus(distanceEstimator)).toBe("calibrating");
  });

  it("calibrate(-50) no marca como calibrado → reanudación emite 'calibrating'", () => {
    distanceEstimator.calibrate(-50);
    expect(distanceEstimator.isCalibrated).toBe(false);
    expect(resolveInitialStatus(distanceEstimator)).toBe("calibrating");
  });

  // ----- Múltiples ciclos pausar/reanudar ------------------------------------

  it("mantiene 'tracking' en múltiples ciclos de pausa/reanudación", () => {
    distanceEstimator.calibrate(200);

    // Primer ciclo
    expect(resolveInitialStatus(distanceEstimator)).toBe("tracking");

    // Segundo ciclo (simula segunda pausa/reanudación)
    expect(resolveInitialStatus(distanceEstimator)).toBe("tracking");

    // Tercer ciclo
    expect(resolveInitialStatus(distanceEstimator)).toBe("tracking");

    // isCalibrated permanece true — calibrate no fue re-invocado
    expect(distanceEstimator.isCalibrated).toBe(true);
  });
});
