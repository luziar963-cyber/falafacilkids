import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  ShieldCheck,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {VideoManifestItem} from '../constants';

interface ProtectedVideoPlayerProps {
  video: VideoManifestItem;
  posterUrl: string;
  scope?: 'showcase' | 'member';
  onOpenOwnerUpload?: (slot: '1' | '2') => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const ProtectedVideoPlayer: React.FC<ProtectedVideoPlayerProps> = ({
  video,
  posterUrl,
  scope = 'showcase',
  onOpenOwnerUpload,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [isLoadingStream, setIsLoadingStream] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const requestSignedStream = useCallback(async (): Promise<string | null> => {
    setIsLoadingStream(true);
    setStreamError(null);
    try {
      const response = await fetch('/api/media/session', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({slot: video.slot, scope}),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {error?: string};
        throw new Error(data.error || 'Não foi possível iniciar o streaming protegido.');
      }
      const data = (await response.json()) as {streamUrl: string};
      setStreamUrl(data.streamUrl);
      return data.streamUrl;
    } catch (err) {
      setStreamError(err instanceof Error ? err.message : 'Erro ao carregar o vídeo.');
      return null;
    } finally {
      setIsLoadingStream(false);
    }
  }, [scope, video.slot]);

  // Refresh signed URL whenever owner replaces the video
  useEffect(() => {
    setStreamUrl(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [video.isOwnerVideo, scope]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleTogglePlay = async () => {
    const el = videoRef.current;
    if (!el) {
      return;
    }

    if (!streamUrl) {
      const url = await requestSignedStream();
      if (!url) {
        return;
      }
      el.src = url;
      el.load();
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    if (el.paused) {
      try {
        await el.play();
        setIsPlaying(true);
      } catch {
        // Token may have expired: renew signed URL seamlessly
        const freshUrl = await requestSignedStream();
        if (freshUrl && videoRef.current) {
          const targetEl = videoRef.current;
          const prevTime = Number.isFinite(targetEl.currentTime) ? targetEl.currentTime : 0;
          targetEl.src = freshUrl;
          targetEl.addEventListener(
            'loadedmetadata',
            () => {
              if (prevTime > 0 && prevTime < (targetEl.duration || Infinity)) {
                targetEl.currentTime = prevTime;
              }
            },
            {once: true},
          );
          targetEl.load();
          await targetEl.play().catch(() => {});
          setIsPlaying(true);
        }
      }
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (videoRef.current) {
      videoRef.current.currentTime = nextTime;
    }
  };

  const handleToggleMute = () => {
    if (!videoRef.current) {
      return;
    }
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleToggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    if (!document.fullscreenElement) {
      await container.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  };

  const blockContextAndDrag = (e: React.SyntheticEvent) => {
    e.preventDefault();
  };

  return (
    <article className="flex flex-col rounded-2xl bg-white border border-[#D4E3F7] shadow-[0_12px_32px_rgba(15,41,66,0.06)] overflow-hidden">
      {/* Player Stage */}
      <div
        ref={containerRef}
        onContextMenu={blockContextAndDrag}
        onDragStart={blockContextAndDrag}
        className="video-protected relative aspect-video w-full bg-[#0D2137] overflow-hidden select-none"
      >
        <video
          ref={videoRef}
          poster={posterUrl}
          playsInline
          preload="none"
          controls={false}
          controlsList="nodownload noplaybackrate"
          disablePictureInPicture
          onContextMenu={blockContextAndDrag}
          onDragStart={blockContextAndDrag}
          onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime ?? 0)}
          onLoadedMetadata={() => setDuration(videoRef.current?.duration ?? 0)}
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            if (streamUrl) {
              setStreamError('Não foi possível reproduzir este trecho protegido.');
              setIsPlaying(false);
            }
          }}
          className="h-full w-full object-cover pointer-events-none"
        />

        {/* Protective transparent surface blocking right-click / drag / direct video element access */}
        <button
          type="button"
          onClick={handleTogglePlay}
          onContextMenu={blockContextAndDrag}
          aria-label={isPlaying ? `Pausar ${video.title}` : `Reproduzir ${video.title}`}
          className="absolute inset-0 z-10 flex items-center justify-center bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D6FE9] focus-visible:ring-inset cursor-pointer"
        >
          {!isPlaying && (
            <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#1D6FE9] text-white shadow-[0_12px_28px_rgba(29,111,233,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95">
              {isLoadingStream ? (
                <span className="h-6 w-6 rounded-full border-2 border-white border-t-transparent animate-spin" />
              ) : (
                <Play className="h-7 w-7 sm:h-8 sm:w-8 fill-current ml-1" aria-hidden="true" />
              )}
            </span>
          )}
        </button>

        {/* Subtle gradient scrim for control legibility */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#09192C]/85 via-[#09192C]/40 to-transparent"
          aria-hidden="true"
        />

        {/* Custom accessible controls (No download button) */}
        <div
          onContextMenu={blockContextAndDrag}
          className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 text-white"
        >
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pausar vídeo' : 'Reproduzir vídeo'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-5 w-5 fill-current ml-0.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex flex-1 items-center gap-2 min-w-0">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={duration ? currentTime : 0}
              onChange={handleSeek}
              aria-label={`Progresso do ${video.title}`}
              className="h-1.5 w-full cursor-pointer accent-[#38BDF8] rounded-lg bg-white/30"
            />
            <span className="text-xs font-medium tabular-nums text-white/90 whitespace-nowrap shrink-0">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Ativar som' : 'Silenciar som'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-white/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Metadata & Protected Status Bar (Clean unboxed typography) */}
      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#3B5570]">
          <div className="flex items-center gap-2">
            <span>{video.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#1D6FE9]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Streaming protegido
            </span>
          </div>
          {!video.isOwnerVideo && onOpenOwnerUpload && (
            <button
              type="button"
              onClick={() => onOpenOwnerUpload(video.slot)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D6FE9] hover:text-[#155BC4] underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Enviar Vídeo {video.slot} do proprietário
            </button>
          )}
        </div>

        <div>
          <h3 className="text-lg sm:text-xl font-bold text-[#0F2942] leading-snug">
            {video.title}
          </h3>
          <p className="mt-1.5 text-sm text-[#3B5570] leading-relaxed">{video.subtitle}</p>
        </div>

        {streamError && (
          <p className="text-xs font-medium text-[#B91C1C]" role="alert">
            {streamError}
          </p>
        )}

        {!video.isOwnerVideo && (
          <p className="text-xs text-[#4B647D] leading-relaxed">
            Prévia ilustrativa em reprodução enquanto o arquivo original do Vídeo {video.slot} ainda não foi enviado pelo proprietário.
          </p>
        )}
      </div>
    </article>
  );
};
