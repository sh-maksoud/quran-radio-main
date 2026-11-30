import { useEffect, useRef, useState } from 'react';
import { HARAMAIN } from '../data/stations';
import { PlayIcon } from './Icons';

const KaabaArt = () => (
  <svg viewBox="0 0 200 120" className="art" aria-hidden="true">
    <path d="M0 120V88q50-14 100-14t100 14v32z" fill="rgba(255,255,255,.08)" />
    <path d="M70 44l30-12 30 12v52l-30 10-30-10z" fill="#111" />
    <path d="M100 32l30 12-30 10-30-10z" fill="#2a2a2a" />
    <path d="M70 58l30 10 30-10v6l-30 10-30-10z" fill="#d9b45a" />
    <path d="M100 68v36" stroke="#000" strokeWidth="1" />
  </svg>
);

const DomeArt = () => (
  <svg viewBox="0 0 200 120" className="art" aria-hidden="true">
    <path d="M0 120V92q50-12 100-12t100 12v28z" fill="rgba(255,255,255,.08)" />
    <rect x="72" y="74" width="56" height="30" fill="#e9e1cf" />
    <path d="M72 76c0-24 12-36 28-40 16 4 28 16 28 40z" fill="#1f8a52" />
    <path d="M100 36v-12" stroke="#d9b45a" strokeWidth="3" />
    <circle cx="100" cy="21" r="4" fill="#d9b45a" />
    <rect x="40" y="40" width="8" height="64" fill="#e9e1cf" />
    <path d="M38 40l6-14 6 14z" fill="#d9b45a" />
    <rect x="152" y="40" width="8" height="64" fill="#e9e1cf" />
    <path d="M150 40l6-14 6 14z" fill="#d9b45a" />
  </svg>
);

// تحميل YouTube IFrame API مرة واحدة
let ytPromise;
const loadYT = () => {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (!ytPromise) {
    ytPromise = new Promise((resolve, reject) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prev) prev();
        resolve(window.YT);
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => {
        ytPromise = null;
        reject(new Error('yt'));
      };
      document.head.appendChild(tag);
    });
  }
  return ytPromise;
};

// بيشغّل الفيديو برقمه، ولو الرقم اتغيّر أو فشل يحوّل للبث المباشر الحالي للقناة
const LivePlayer = ({ item }) => {
  const holder = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    if (fallback || !item.videoId) return undefined;
    let player;
    let cancelled = false;
    const mount = document.createElement('div');
    holder.current.appendChild(mount);
    loadYT()
      .then((YT) => {
        if (cancelled) return;
        player = new YT.Player(mount, {
          width: '100%',
          height: '100%',
          videoId: item.videoId,
          playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
          events: { onError: () => setFallback(true) },
        });
      })
      .catch(() => !cancelled && setFallback(true));
    return () => {
      cancelled = true;
      try { player?.destroy(); } catch { /* ignore */ }
      mount.remove();
    };
  }, [item, fallback]);

  if (fallback || !item.videoId) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/live_stream?channel=${item.channelId}&autoplay=1&playsinline=1`}
        title={`بث مباشر — ${item.name}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }
  return <div className="yt-holder" ref={holder} />;
};

const Haramain = ({ onWatch, radioActive }) => {
  const [active, setActive] = useState(null);

  // لو الإذاعة اشتغلت نقفل الفيديو علشان الصوتين ما يتداخلوش
  useEffect(() => {
    if (radioActive) setActive(null);
  }, [radioActive]);

  const watch = (id) => {
    onWatch();
    setActive(id);
  };

  return (
    <section id="live" className="section">
      <div className="section-head reveal">
        <h2 className="h2-only">البث المباشر من الحرمين الشريفين</h2>
      </div>

      <div className="haramain">
        {HARAMAIN.map((h) => (
          <article key={h.id} className={`live-card reveal live-${h.id}`}>
            <div className="live-frame">
              {active === h.id ? (
                <LivePlayer item={h} />
              ) : (
                <button type="button" className="live-poster" onClick={() => watch(h.id)} aria-label={`شاهد البث المباشر من ${h.name}`}>
                  {h.id === 'makkah' ? <KaabaArt /> : <DomeArt />}
                  <span className="live-badge"><span className="live-dot" /> مباشر</span>
                  <span className="poster-play"><PlayIcon /></span>
                  <span className="poster-text">
                    <strong>{h.name}</strong>
                    <small>{h.city}</small>
                  </span>
                </button>
              )}
            </div>
            <div className="live-meta">
              <span>{h.channel}</span>
              <span className="live-links">
                {active === h.id && (
                  <button type="button" className="link-btn" onClick={() => setActive(null)}>إغلاق</button>
                )}
                <a href={`https://www.youtube.com/channel/${h.channelId}/live`} target="_blank" rel="noreferrer">
                  فتح على يوتيوب ↗
                </a>
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Haramain;
