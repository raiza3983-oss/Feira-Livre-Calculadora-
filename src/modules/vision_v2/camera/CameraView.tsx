import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface CameraViewHandle {
  start: () => Promise<void>;
  stop: () => void;
  getVideo: () => HTMLVideoElement | null;
}

interface CameraViewProps {
  className?: string;
  facingMode?: "user" | "environment";
  autoStart?: boolean;
  onReady?: () => void;
  onError?: (error: Error) => void;
  onStatusChange?: (running: boolean) => void;
}

const CameraView = forwardRef<CameraViewHandle, CameraViewProps>(
  (
    {
      className = "",
      facingMode = "environment",
      autoStart = false,
      onReady,
      onError,
      onStatusChange,
    },
    ref
  ) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [running, setRunning] = useState(false);

    const stop = useCallback(() => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setRunning(false);
      onStatusChange?.(false);
    }, [onStatusChange]);

    const start = useCallback(async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Câmera indisponível neste navegador.");
        }

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode,
          },
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        setRunning(true);
        onStatusChange?.(true);
        onReady?.();
      } catch (err: any) {
        setRunning(false);
        onStatusChange?.(false);
        onError?.(err instanceof Error ? err : new Error(String(err)));
      }
    }, [facingMode, onError, onReady, onStatusChange]);

    useImperativeHandle(
      ref,
      () => ({
        start,
        stop,
        getVideo() {
          return videoRef.current;
        },
      }),
      [start, stop]
    );

    useEffect(() => {
      if (autoStart) {
        start();
      }
      return () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };
    }, [autoStart, start]);

    return (
      <div className={`relative overflow-hidden rounded-2xl bg-black ${className}`}>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />

        {!running && (
          <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-200 bg-slate-950/75">
            Câmera desligada
          </div>
        )}
      </div>
    );
  }
);

CameraView.displayName = "CameraView";

export default CameraView;
