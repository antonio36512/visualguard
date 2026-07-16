export type CameraStatus =
  | "loading"
  | "permissionDenied"
  | "cameraUnavailable"
  | "calibrating"
  | "tracking"
  | "noFaceDetected"
  | "multipleFacesDetected"
  | "paused"
  | "error"
  | "stopped";

export interface CameraLoadingState {
  status: "loading";
}

export interface CameraPermissionDeniedState {
  status: "permissionDenied";
}

export interface CameraUnavailableState {
  status: "cameraUnavailable";
}

export interface CameraCalibratingState {
  status: "calibrating";
}

export interface CameraTrackingState {
  status: "tracking";
}

export interface CameraNoFaceDetectedState {
  status: "noFaceDetected";
}

export interface CameraMultipleFacesDetectedState {
  status: "multipleFacesDetected";
}

export interface CameraPausedState {
  status: "paused";
}

export interface CameraErrorState {
  status: "error";
  message: string;
}

export interface CameraStoppedState {
  status: "stopped";
}

export type CameraState =
  | CameraLoadingState
  | CameraPermissionDeniedState
  | CameraUnavailableState
  | CameraCalibratingState
  | CameraTrackingState
  | CameraNoFaceDetectedState
  | CameraMultipleFacesDetectedState
  | CameraPausedState
  | CameraErrorState
  | CameraStoppedState;
