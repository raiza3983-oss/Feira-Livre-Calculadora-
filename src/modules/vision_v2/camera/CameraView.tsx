import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { CURSO_DB, buscarTermoCurso } from "../../../cursoDatabase";

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

export interface CameraFocusInfo {
  width?: number;
  height?: number;
  focusMode?: string;
}

export interface CameraViewHandle {
  start: () => Promise<void>;
  stop: () => void;
  refocus: () => Promise<boolean>;
  getVideo: () => HTMLVideoElement | null;
}

interface CameraViewProps {
  className?: string;
  facingMode?: "user" | "environment";
  autoStart?: boolean;
  onReady?: () => void;
  onError?: (error: Error) => void;
  onStatusChange?: (running: boolean) => void;
  onFocusInfo?: (info: CameraFocusInfo) => void;
}

type ExtendedCapabilities = MediaTrackCapabilities & {
  focusMode?: string[];
};

type ExtendedConstraintSet = MediaTrackConstraintSet & {
  focusMode?: string;
};

async function applyContinuousFocus(track: MediaStreamTrack): Promise<string | undefined> {
  try {
    const capabilities = track.getCapabilities?.() as ExtendedCapabilities | undefined;
    const modes = capabilities?.focusMode;
    if (Array.isArray(modes) && modes.includes("continuous")) {
      const constraint: ExtendedConstraintSet = { focusMode: "continuous" };
      await track.applyConstraints({ advanced: [constraint] });
      return "continuous";
    }
    if (Array.isArray(modes) && modes.length > 0) {
      const preferred = modes[0];
      const constraint: ExtendedConstraintSet = { focusMode: preferred };
      await track.applyConstraints({ advanced: [constraint] });
      return preferred;
    }
  } catch {
    // Dispositivo não suporta ajuste programático de focusMode
  }
  return undefined;
}

async function openHDStream(facingMode: "user" | "environment"): Promise<MediaStream> {
  const tentativas: MediaTrackConstraints[] = [
    {
      facingMode,
      width: { ideal: 1920, min: 1280 },
      height: { ideal: 1080, min: 720 },
    },
    {
      facingMode,
      width: { ideal: 1280 },
      height: { ideal: 720 },
    },
    {
      facingMode,
    },
  ];

  let ultimoErro: unknown = null;
  for (const videoConstraint of tentativas) {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: videoConstraint,
      });
    } catch (err) {
      ultimoErro = err;
    }
  }
  throw ultimoErro instanceof Error ? ultimoErro : new Error(String(ultimoErro));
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
      onFocusInfo,
    },
    ref
  ) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const activeFacingRef = useRef<"user" | "environment" | null>(null);
    const requestIdRef = useRef<number>(0);
    const mountedRef = useRef<boolean>(true);
    const [running, setRunning] = useState(false);

    const onReadyRef = useRef(onReady);
    const onErrorRef = useRef(onError);
    const onStatusChangeRef = useRef(onStatusChange);
    const onFocusInfoRef = useRef(onFocusInfo);

    onReadyRef.current = onReady;
    onErrorRef.current = onError;
    onStatusChangeRef.current = onStatusChange;
    onFocusInfoRef.current = onFocusInfo;

    const stop = useCallback(() => {
      requestIdRef.current += 1;
      activeFacingRef.current = null;

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setRunning(false);
      onStatusChangeRef.current?.(false);
    }, []);

    const refocus = useCallback(async (): Promise<boolean> => {
      const track = streamRef.current?.getVideoTracks()[0];
      if (!track || track.readyState !== "live") return false;

      try {
        const capabilities = track.getCapabilities?.() as ExtendedCapabilities | undefined;
        const modes = capabilities?.focusMode;
        if (!Array.isArray(modes) || modes.length === 0) {
          return false;
        }

        if (modes.includes("single-shot")) {
          const singleShot: ExtendedConstraintSet = { focusMode: "single-shot" };
          await track.applyConstraints({ advanced: [singleShot] });
          await new Promise((resolve) => setTimeout(resolve, 300));
        }

        const applied = await applyContinuousFocus(track);
        const settings = track.getSettings?.();
        onFocusInfoRef.current?.({
          width: settings?.width,
          height: settings?.height,
          focusMode: applied,
        });
        return Boolean(applied);
      } catch {
        return false;
      }
    }, []);

    const resolvedFacing: "user" | "environment" =
      facingMode === "user" ? "user" : "environment";

    const start = useCallback(async () => {
      const hasLiveTrack = streamRef.current
        ?.getTracks()
        .some((track) => track.readyState === "live");

      if (hasLiveTrack && activeFacingRef.current === resolvedFacing) {
        setRunning(true);
        onStatusChangeRef.current?.(true);
        return;
      }

      const reqId = ++requestIdRef.current;

      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Câmera indisponível neste navegador.");
        }

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
          activeFacingRef.current = null;
        }

        const stream = await openHDStream(resolvedFacing);

        if (!mountedRef.current || requestIdRef.current !== reqId) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        activeFacingRef.current = resolvedFacing;

        const videoTrack = stream.getVideoTracks()[0];
        const appliedFocusMode = videoTrack
          ? await applyContinuousFocus(videoTrack)
          : undefined;

        if (!mountedRef.current || requestIdRef.current !== reqId) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch (playErr: any) {
            if (playErr?.name !== "AbortError") {
              throw playErr;
            }
          }
        }

        if (!mountedRef.current || requestIdRef.current !== reqId) {
          return;
        }

        const settings = videoTrack?.getSettings?.();
        onFocusInfoRef.current?.({
          width: settings?.width,
          height: settings?.height,
          focusMode: appliedFocusMode,
        });

        setRunning(true);
        onStatusChangeRef.current?.(true);
        onReadyRef.current?.();
      } catch (err: any) {
        if (!mountedRef.current || requestIdRef.current !== reqId) {
          return;
        }
        setRunning(false);
        onStatusChangeRef.current?.(false);
        onErrorRef.current?.(err instanceof Error ? err : new Error(String(err)));
      }
    }, [resolvedFacing]);

    useImperativeHandle(
      ref,
      () => ({
        start,
        stop,
        refocus,
        getVideo() {
          return videoRef.current;
        },
      }),
      [start, stop, refocus]
    );

    useEffect(() => {
      mountedRef.current = true;
      if (autoStart) {
        start();
      } else {
        stop();
      }

      return () => {
        mountedRef.current = false;
        requestIdRef.current += 1;
        activeFacingRef.current = null;
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
      };
    }, [autoStart, start, stop]);

    return (
      <div
        className={`relative overflow-hidden rounded-2xl bg-black ${className}`}
        data-curso-nome={CURSO_DB.nome}
        data-curso-termo={traduzirTermoCurso("component")}
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          onClick={() => {
            if (running) {
              void refocus();
            }
          }}
          className="w-full h-full object-contain cursor-pointer"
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
