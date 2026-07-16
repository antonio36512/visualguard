import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

let instance: FaceLandmarker | null = null;

export async function createFaceLandmarker(): Promise<FaceLandmarker> {
  if (instance) return instance;

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm",
  );

  instance = await FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
      delegate: "GPU",
    },
    runningMode: "VIDEO",
    numFaces: 1,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: false,
  });

  return instance;
}

export function detectFace(
  landmarker: FaceLandmarker,
  video: HTMLVideoElement,
  timestamp: number,
): { landmarks: import("@mediapipe/tasks-vision").NormalizedLandmark[][] | null; faceCount: number } {
  const result = landmarker.detectForVideo(video, timestamp);

  if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
    return { landmarks: null, faceCount: 0 };
  }

  return { landmarks: result.faceLandmarks, faceCount: result.faceLandmarks.length };
}
