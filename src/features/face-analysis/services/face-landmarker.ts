import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

let instance: FaceLandmarker | null = null;

// Canvas persistente para extraer ImageData sin WebGL
let offscreenCanvas: HTMLCanvasElement | null = null;
let offscreenCtx: CanvasRenderingContext2D | null = null;

export async function createFaceLandmarker(): Promise<FaceLandmarker> {
  if (instance) return instance;

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm",
  );

  instance = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
      delegate: "CPU",
    },
    runningMode: "VIDEO",
    numFaces: 1,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: false,
  });

  return instance;
}

/**
 * Convierte el frame del video a ImageData (ruta software, sin WebGL)
 * y lo pasa a detectForVideo para evitar el error de glActiveTexture
 * cuando WebGL no está disponible en el entorno.
 */
function videoToImageData(video: HTMLVideoElement): ImageData | null {
  const w = video.videoWidth;
  const h = video.videoHeight;

  if (!w || !h) return null;

  if (!offscreenCanvas || offscreenCanvas.width !== w || offscreenCanvas.height !== h) {
    offscreenCanvas = document.createElement("canvas");
    offscreenCanvas.width = w;
    offscreenCanvas.height = h;
    offscreenCtx = offscreenCanvas.getContext("2d", { willReadFrequently: true });
  }

  if (!offscreenCtx) return null;

  offscreenCtx.drawImage(video, 0, 0, w, h);
  return offscreenCtx.getImageData(0, 0, w, h);
}

export function detectFace(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  timestamp: number,
): { landmarks: import("@mediapipe/tasks-vision").NormalizedLandmark[][] | null; faceCount: number } {
  const imageData = videoToImageData(video);

  if (!imageData) {
    return { landmarks: null, faceCount: 0 };
  }

  const result = landmarker.detectForVideo(imageData, timestamp);

  if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
    return { landmarks: null, faceCount: 0 };
  }

  return { landmarks: result.faceLandmarks, faceCount: result.faceLandmarks.length };
}
