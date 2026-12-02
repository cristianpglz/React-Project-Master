import { useEffect, useRef, useState } from 'react';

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
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevCallback) prevCallback();
        createPlayer();
      };

      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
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