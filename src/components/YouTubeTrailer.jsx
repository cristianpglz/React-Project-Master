import { useEffect, useRef, useState } from 'react';

const YOUTUBE_API_SCRIPT_URL = 'https://www.youtube.com/iframe_api';

/**
 * Incrusta el tráiler oficial mediante la API de YouTube IFrame Player.
 * Ventaja frente a un `<iframe>` plano: permite detectar errores `onError`
 * (vídeo borrado, privado o bloqueado por país) y ocultar el reproductor roto.
 */
export function YouTubeTrailer({ videoId, title }) {
  const containerRef = useRef(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    if (!videoId) return;

    let player;
    let cancelled = false;

    function createPlayer() {
      if (cancelled || !containerRef.current || !window.YT?.Player) return;

      // Creamos un nodo hijo imperativo porque YT.Player sustituye el elemento destino
      // por un <iframe>; así React conserva intacto su `containerRef` al desmontar.
      const mountNode = document.createElement('div');
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(mountNode);

      player = new window.YT.Player(mountNode, {
        width: '100%',
        height: '100%',
        videoId,
        playerVars: {
          cc_load_policy: 1,
          cc_lang_pref: 'es',
          hl: 'es',
          origin: window.location.origin,
        },
        events: {
          onError: () => {
            if (!cancelled) setHasError(true);
          },
        },
      });
    }

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const previousReadyCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (previousReadyCallback) previousReadyCallback();
        createPlayer();
      };

      if (!document.querySelector(`script[src="${YOUTUBE_API_SCRIPT_URL}"]`)) {
        const scriptTag = document.createElement('script');
        scriptTag.src = YOUTUBE_API_SCRIPT_URL;
        document.head.appendChild(scriptTag);
      }
    }

    return () => {
      cancelled = true;
      player?.destroy?.();
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, [videoId]);

  if (!videoId || hasError) return null;

  return (
    <>
      <h2 style={{ marginBottom: '0.75rem' }}>Tráiler oficial</h2>
      <div
        ref={containerRef}
        aria-label={title}
        style={{
          width: '100%',
          maxWidth: '720px',
          aspectRatio: '16 / 9',
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
        }}
      />
    </>
  );
}
