import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** The supplied ring video, without a frame or decorative container. */
export function SpinningFilm() {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const manuallyPaused = useRef(false);
  const syncRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => {
      if (!inView || document.hidden || reduced.matches || manuallyPaused.current) video.pause();
      else if (video.getAttribute("src")) void video.play().catch(() => setBlocked(true));
    };
    syncRef.current = sync;
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = !!entry?.isIntersecting;
        if (inView) setVisible(true);
        sync();
      },
      { threshold: 0.2 },
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      syncRef.current = null;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      video.pause();
    };
  }, []);
  useEffect(() => {
    if (visible) syncRef.current?.();
  }, [visible]);
  async function toggle() {
    const video = ref.current;
    if (!video) return;
    if (!video.paused) {
      manuallyPaused.current = true;
      video.pause();
    } else {
      manuallyPaused.current = false;
      setVisible(true);
      try {
        await video.play();
        setBlocked(false);
      } catch {
        setBlocked(true);
      }
    }
  }
  return (
    <div className="footer-spinning-film">
      <video
        ref={ref}
        src={visible ? "/media/rotating-ring.mp4" : undefined}
        muted
        loop
        playsInline
        preload={visible ? "auto" : "none"}
        aria-label="Rotating red ring"
        onContextMenu={(event) => event.preventDefault()}
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className="film-toggle"
        onClick={toggle}
        aria-label={playing ? "Pause spinning film" : "Play spinning film"}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
      {blocked && <span className="film-play-hint">Play film</span>}
    </div>
  );
}
