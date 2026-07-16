import { useCallback, useEffect, useRef, useState } from "react";

export interface UsePictureInPictureReturn {
  isPipSupported: boolean;
  isPipActive: boolean;
  enterPip: () => Promise<void>;
  exitPip: () => Promise<void>;
  togglePip: () => Promise<void>;
  setVideoRef: (el: HTMLVideoElement | null) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

export function usePictureInPicture(): UsePictureInPictureReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPipSupported, setIsPipSupported] = useState(false);
  const [isPipActive, setIsPipActive] = useState(false);
  const isPipActiveRef = useRef(false);

  const onEnterRef = useRef(() => {
    isPipActiveRef.current = true;
    setIsPipActive(true);
  });

  const onLeaveRef = useRef(() => {
    isPipActiveRef.current = false;
    setIsPipActive(false);
  });

  useEffect(() => {
    setIsPipSupported(document.pictureInPictureEnabled);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (!document.hidden && document.pictureInPictureElement) {
        document.exitPictureInPicture().catch(() => {});
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const setVideoRef = useCallback((el: HTMLVideoElement | null) => {
    if (videoRef.current) {
      videoRef.current.removeEventListener("enterpictureinpicture", onEnterRef.current);
      videoRef.current.removeEventListener("leavepictureinpicture", onLeaveRef.current);
    }

    videoRef.current = el;

    if (el) {
      el.addEventListener("enterpictureinpicture", onEnterRef.current);
      el.addEventListener("leavepictureinpicture", onLeaveRef.current);
    }
  }, []);

  const enterPip = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !isPipSupported) return;

    try {
      await video.requestPictureInPicture();
    } catch {
      // User denied PiP or API unavailable — silent
    }
  }, [isPipSupported]);

  const exitPip = useCallback(async () => {
    if (!document.pictureInPictureElement) return;

    try {
      await document.exitPictureInPicture();
    } catch {
      // already exited
    }
  }, []);

  const togglePip = useCallback(async () => {
    if (isPipActiveRef.current) {
      await exitPip();
    } else {
      await enterPip();
    }
  }, [enterPip, exitPip]);

  return { isPipSupported, isPipActive, enterPip, exitPip, togglePip, setVideoRef, videoRef };
}
