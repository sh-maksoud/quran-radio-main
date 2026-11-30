import { useCallback, useEffect, useRef, useState } from 'react';

// مهلات إعادة المحاولة لو السيرفر ما ردّش (سيرفرات الإذاعات بتقع ثواني وترجع)
const RETRY_DELAYS = [1000, 2500, 5000];

// مشغّل صوت واحد للموقع كله — عمرها ما تشتغل إذاعتين مع بعض
// status: idle | loading | playing | paused | error
export default function useRadio(volume) {
  const audioRef = useRef(null);
  if (!audioRef.current && typeof Audio !== 'undefined') {
    audioRef.current = new Audio();
    audioRef.current.preload = 'none';
  }

  const [station, setStation] = useState(null);
  const [status, setStatus] = useState('idle');
  const stationRef = useRef(null);
  const wantPlayRef = useRef(false); // المستخدم عايز يسمع (مش داس إيقاف)
  const retryRef = useRef(0);
  const timerRef = useRef(null);
  const loadRef = useRef(null);

  const load = useCallback((st) => {
    const audio = audioRef.current;
    clearTimeout(timerRef.current);
    setStatus('loading');
    // رقم في آخر الرابط علشان المتصفح ما يشغّلش نسخة قديمة من البث
    const sep = st.url.includes('?') ? '&' : '?';
    audio.src = `${st.url}${sep}t=${Date.now()}`;
    audio.play().catch((err) => {
      if (err?.name === 'NotAllowedError') {
        wantPlayRef.current = false;
        setStatus('paused');
      }
      // باقي الأخطاء بيتعامل معاها حدث error تحت
    });
  }, []);
  loadRef.current = load;

  const scheduleRetry = useCallback(() => {
    if (!wantPlayRef.current || !stationRef.current) return;
    if (retryRef.current >= RETRY_DELAYS.length) {
      wantPlayRef.current = false;
      audioRef.current?.removeAttribute('src');
      setStatus('error');
      return;
    }
    const delay = RETRY_DELAYS[retryRef.current];
    retryRef.current += 1;
    setStatus('loading');
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => loadRef.current?.(stationRef.current), delay);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;
    let stallTimer;
    const on = {
      playing: () => {
        retryRef.current = 0;
        clearTimeout(stallTimer);
        setStatus('playing');
      },
      waiting: () => {
        setStatus('loading');
        // لو البث وقف أكتر من 12 ثانية نعيد الاتصال
        clearTimeout(stallTimer);
        stallTimer = setTimeout(() => wantPlayRef.current && scheduleRetry(), 12000);
      },
      pause: () => {
        if (!wantPlayRef.current) setStatus(stationRef.current ? 'paused' : 'idle');
      },
      ended: () => scheduleRetry(), // البث المباشر مش المفروض يخلص — نعيد الاتصال
      error: () => {
        if (audio.getAttribute('src')) scheduleRetry();
      },
    };
    Object.entries(on).forEach(([ev, fn]) => audio.addEventListener(ev, fn));
    return () => {
      clearTimeout(stallTimer);
      Object.entries(on).forEach(([ev, fn]) => audio.removeEventListener(ev, fn));
    };
  }, [scheduleRetry]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const start = useCallback(
    (st) => {
      if (!audioRef.current || !st) return;
      stationRef.current = st;
      wantPlayRef.current = true;
      retryRef.current = 0;
      setStation(st);
      load(st);
      if ('mediaSession' in navigator && window.MediaMetadata) {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: st.name,
          artist: 'إذاعة القرآن الكريم',
          album: 'بث مباشر',
        });
      }
    },
    [load],
  );

  // إيقاف البث فعلاً (مش pause بس) علشان ما يفضلش يسحب إنترنت
  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    wantPlayRef.current = false;
    clearTimeout(timerRef.current);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    setStatus(stationRef.current ? 'paused' : 'idle');
  }, []);

  const toggle = useCallback(
    (st) => {
      const target = st || stationRef.current;
      if (!target) return;
      const same = stationRef.current?.id === target.id;
      if (same && wantPlayRef.current) stop();
      else start(target);
    },
    [start, stop],
  );

  // لو النت رجع بعد ما فصل، نكمّل تشغيل
  useEffect(() => {
    const onOnline = () => {
      if (wantPlayRef.current && stationRef.current) {
        retryRef.current = 0;
        loadRef.current?.(stationRef.current);
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler('play', () => stationRef.current && start(stationRef.current));
      navigator.mediaSession.setActionHandler('pause', stop);
      navigator.mediaSession.setActionHandler('stop', stop);
    } catch {
      /* متصفح قديم */
    }
  }, [start, stop]);

  useEffect(() => () => stop(), [stop]);

  return { station, status, toggle, stop, start };
}
