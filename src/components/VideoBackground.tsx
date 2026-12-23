import { useEffect, useRef } from 'react';

/**
 * Source given in the brief. Kept as the first source tried.
 */
const BRIEF_VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzzbokvigwjottwixh07lwa1p/hf_20260826_041744_63efcd78-bf7d-4039-99e2-2461e8a61903.mp4';

/**
 * Bundled fallback used when the remote source cannot be fetched.
 * Same role, same crop: a slow dark field that can be scrubbed.
 */
const FALLBACK_VIDEO_SRC = `${import.meta.env.BASE_URL}hero-fallback.mp4`;

const SENSITIVITY = 0.8;

export default function VideoBackground() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let prevX: number | null = null;
    let targetTime = 0;
    let seeking = false;

    const clamp = (value: number) =>
      Math.max(0, Math.min(video.duration || 0, value));

    const seekToTarget = () => {
      if (!video.duration || Number.isNaN(video.duration)) return;
      const next = clamp(targetTime);
      if (Math.abs(video.currentTime - next) < 0.005) return;
      seeking = true;
      video.currentTime = next;
    };

    const onSeeked = () => {
      seeking = false;
      // The pointer kept moving while the browser was seeking: queue the next seek.
      if (Math.abs(video.currentTime - clamp(targetTime)) > 0.02) seekToTarget();
    };

    const onLoadedMetadata = () => {
      targetTime = video.currentTime;
    };

    const onMove = (clientX: number) => {
      if (prevX === null) {
        prevX = clientX;
        return;
      }
      const delta = clientX - prevX;
      prevX = clientX;
      if (!video.duration || Number.isNaN(video.duration)) return;
      targetTime = clamp(
        targetTime + (delta / window.innerWidth) * SENSITIVITY * video.duration
      );
      if (!seeking) seekToTarget();
    };

    const onMouseMove = (event: MouseEvent) => onMove(event.clientX);
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) onMove(touch.clientX);
    };
    const onTouchEnd = () => {
      prevX = null;
    };

    // iOS will not render a frame for a seek on a video that has never been
    // played. Prime it on the first user gesture (muted, so no sound) - this is
    // not autoplay: nothing plays until the visitor touches the page.
    let primed = false;
    const prime = () => {
      if (primed) return;
      primed = true;
      const played = video.play();
      if (played && typeof played.then === 'function') {
        played.then(() => video.pause()).catch(() => {});
      }
    };

    // If the brief's source is unavailable, fall back to the bundled clip
    // instead of leaving an empty black hero.
    const onError = () => {
      if (!video.currentSrc.includes('hero-fallback')) {
        video.src = FALLBACK_VIDEO_SRC;
        video.load();
      }
    };

    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('pointerdown', prime, { once: true });
    window.addEventListener('touchstart', prime, { once: true, passive: true });

    return () => {
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('pointerdown', prime);
      window.removeEventListener('touchstart', prime);
    };
  }, []);

  return (
    <video
      ref={videoRef}
      className="fixed inset-0 z-0 h-full w-full object-cover [object-position:70%_center]"
      style={{ backgroundColor: '#0a0a0c' }}
      src={BRIEF_VIDEO_SRC}
      muted
      playsInline
      preload="auto"
    />
  );
}
