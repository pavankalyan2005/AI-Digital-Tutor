import { useEffect, useRef, useState, useCallback } from "react";
import { AlertTriangle, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";

interface YouTubeCoursePlayerProps {
  videoId: string;
  title?: string;
  startSeconds?: number;
  autoplay?: boolean;
  onPlayerReady?: (player: any) => void;
  onPlayerStateChange?: (state: number, player: any) => void;
  onPlayerInstance?: (player: any) => void;
}

const ytReadyCallbacks: Array<() => void> = [];
let ytScriptFailed = false;

function loadYouTubeIframeApi(onReady: () => void, onError: () => void) {
  if (typeof window === "undefined") return;
  if ((window as any).YT && (window as any).YT.Player) {
    onReady();
    return;
  }

  if (ytScriptFailed) {
    onError();
    return;
  }

  ytReadyCallbacks.push(onReady);

  const prevReady = (window as any).onYouTubeIframeAPIReady;
  if (!(window as any).__ytApiHooked) {
    (window as any).__ytApiHooked = true;
    (window as any).onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") {
        try {
          prevReady();
        } catch {}
      }
      while (ytReadyCallbacks.length > 0) {
        const cb = ytReadyCallbacks.shift();
        try {
          cb?.();
        } catch {}
      }
    };
  }

  if (!document.getElementById("youtube-iframe-api")) {
    const tag = document.createElement("script");
    tag.id = "youtube-iframe-api";
    tag.async = true;
    tag.src = "https://www.youtube.com/iframe_api";
    tag.onerror = () => {
      ytScriptFailed = true;
      onError();
    };
    document.body.appendChild(tag);
  }
}

export function YouTubeCoursePlayer({
  videoId,
  title = "Course Video",
  startSeconds = 0,
  autoplay = false,
  onPlayerReady,
  onPlayerStateChange,
  onPlayerInstance,
}: YouTubeCoursePlayerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const readyCallbackRef = useRef(onPlayerReady);
  const stateCallbackRef = useRef(onPlayerStateChange);
  const instanceCallbackRef = useRef(onPlayerInstance);

  readyCallbackRef.current = onPlayerReady;
  stateCallbackRef.current = onPlayerStateChange;
  instanceCallbackRef.current = onPlayerInstance;

  const [mode, setMode] = useState<"loading" | "yt_api" | "fallback_iframe" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const handleRetry = useCallback(() => {
    ytScriptFailed = false;
    setErrorMessage(null);
    setMode("loading");
    setRetryToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!videoId) {
      setMode("error");
      setErrorMessage("No valid YouTube video ID was provided for this lesson.");
      return;
    }

    let cancelled = false;
    let readyTimeout: ReturnType<typeof setTimeout> | null = null;
    setMode("loading");
    setErrorMessage(null);

    const destroyExisting = () => {
      if (playerRef.current && typeof playerRef.current.destroy === "function") {
        try {
          playerRef.current.destroy();
        } catch {}
      }
      playerRef.current = null;
      instanceCallbackRef.current?.(null);
      if (hostRef.current) {
        hostRef.current.innerHTML = "";
      }
    };

    const switchToIframeFallback = () => {
      if (cancelled) return;
      destroyExisting();
      setMode("fallback_iframe");
    };

    const mountYtApiPlayer = () => {
      if (cancelled || !hostRef.current) return;
      destroyExisting();

      const mountNode = document.createElement("div");
      mountNode.style.width = "100%";
      mountNode.style.height = "100%";
      hostRef.current.appendChild(mountNode);

      try {
        const origin =
          typeof window !== "undefined" && window.location.origin
            ? window.location.origin
            : "http://localhost";

        const player = new (window as any).YT.Player(mountNode, {
          width: "100%",
          height: "100%",
          videoId,
          playerVars: {
            autoplay: autoplay ? 1 : 0,
            modestbranding: 1,
            rel: 0,
            enablejsapi: 1,
            playsinline: 1,
            fs: 1,
            origin,
            start: startSeconds > 2 ? Math.floor(startSeconds) : 0,
          },
          events: {
            onReady: (event: any) => {
              if (cancelled) return;
              if (readyTimeout) clearTimeout(readyTimeout);
              setMode("yt_api");
              const iframeEl = hostRef.current?.querySelector("iframe");
              if (iframeEl) {
                iframeEl.setAttribute(
                  "allow",
                  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                );
                iframeEl.setAttribute("allowfullscreen", "true");
                iframeEl.style.width = "100%";
                iframeEl.style.height = "100%";
              }
              readyCallbackRef.current?.(event.target);
            },
            onStateChange: (event: any) => {
              if (cancelled) return;
              stateCallbackRef.current?.(event.data, event.target);
            },
            onError: (event: any) => {
              if (cancelled) return;
              if (readyTimeout) clearTimeout(readyTimeout);
              const code = Number(event?.data);
              if (code === 101 || code === 150 || code === 153) {
                setErrorMessage(
                  "The video owner restricted embedded playback or WebView verification failed. You can open it directly in YouTube."
                );
              } else if (code === 100) {
                setErrorMessage("This YouTube video is unavailable or has been removed.");
              } else {
                setErrorMessage(
                  "Unable to play this video here. Check your internet connection or device date & time."
                );
              }
              setMode("error");
            },
          },
        });

        playerRef.current = player;
        instanceCallbackRef.current?.(player);
      } catch {
        switchToIframeFallback();
      }
    };

    // If YT JS API doesn't become ready within 7 seconds, fall back cleanly to a standard responsive iframe embed
    readyTimeout = setTimeout(() => {
      if (!cancelled) {
        switchToIframeFallback();
      }
    }, 7000);

    loadYouTubeIframeApi(
      () => {
        if (!cancelled) mountYtApiPlayer();
      },
      () => {
        if (!cancelled) {
          if (readyTimeout) clearTimeout(readyTimeout);
          switchToIframeFallback();
        }
      }
    );

    return () => {
      cancelled = true;
      if (readyTimeout) clearTimeout(readyTimeout);
      destroyExisting();
    };
  }, [videoId, retryToken]);

  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
  const startParam = startSeconds > 2 ? `&start=${Math.floor(startSeconds)}` : "";
  const fallbackEmbedUrl = `https://www.youtube.com/embed/${encodeURIComponent(
    videoId
  )}?playsinline=1&fs=1&rel=0&modestbranding=1${autoplay ? "&autoplay=1" : ""}${startParam}`;

  return (
    <div className="video-aspect-box shadow-inner">
      {/* Managed host node for YT.Player API */}
      <div
        ref={hostRef}
        className="video-fill"
        style={{ display: mode === "fallback_iframe" || mode === "error" ? "none" : "block" }}
      />

      {/* Fallback standard YouTube iframe when YT.Player JS API is blocked/slow */}
      {mode === "fallback_iframe" && (
        <iframe
          src={fallbackEmbedUrl}
          title={title}
          className="video-fill"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          onError={() => {
            setErrorMessage(
              "Unable to reach YouTube. Check your Wi-Fi connection and ensure device date/time is set automatically."
            );
            setMode("error");
          }}
        />
      )}

      {/* Loading Indicator */}
      {mode === "loading" && (
        <div className="video-fill flex flex-col items-center justify-center bg-black/90 text-white z-10 pointer-events-none gap-2 px-4 text-center">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-xs sm:text-sm font-medium text-white/80">Loading video player...</p>
        </div>
      )}

      {/* Helpful Error Overlay */}
      {mode === "error" && (
        <div className="video-fill flex flex-col items-center justify-center bg-zinc-950/95 text-white z-20 p-4 sm:p-6 text-center gap-3">
          <div className="p-2.5 rounded-full bg-amber-500/15 text-amber-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="space-y-1 max-w-md">
            <p className="text-sm sm:text-base font-bold">Video Playback Unavailable</p>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {errorMessage || "Unable to load this YouTube video inside the player."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Button
              size="sm"
              variant="secondary"
              onClick={handleRetry}
              className="rounded-xl text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              Retry Video
            </Button>
            <a href={watchUrl} target="_blank" rel="noopener noreferrer">
              <Button
                size="sm"
                className="rounded-xl text-xs font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                Watch on YouTube
              </Button>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
