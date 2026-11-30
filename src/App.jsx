import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import StationCard from './components/StationCard';
import RadioDirectory from './components/RadioDirectory';
import Haramain from './components/Haramain';
import PlayerBar from './components/PlayerBar';
import PrayerTimes from './components/PrayerTimes';
import useLocalStorage from './hooks/useLocalStorage';
import useRadio from './hooks/useRadio';
import useTheme from './hooks/useTheme';
import useReveal from './hooks/useReveal';
import { FEATURED_STATIONS } from './data/stations';
import './App.css';

function App() {
  const [theme, toggleTheme] = useTheme();
  const [volume, setVolume] = useLocalStorage('qr:volume', 0.8);
  const [muted, setMuted] = useState(false);
  const [lastStation, setLastStation] = useLocalStorage('qr:last', null);
  const [sleep, setSleep] = useState(0);
  const [sleepEnd, setSleepEnd] = useState(0);
  const [now, setNow] = useState(Date.now());

  const { station, status, toggle, stop } = useRadio(muted ? 0 : volume);
  const shown = station || lastStation;
  useReveal([]);

  const play = useCallback(
    (st) => {
      const target = st || shown;
      if (!target) return;
      setLastStation({ id: target.id, name: target.name, url: target.url });
      toggle(target);
    },
    [shown, toggle, setLastStation],
  );

  // مؤقّت النوم
  useEffect(() => {
    setSleepEnd(sleep > 0 ? Date.now() + sleep * 60000 : 0);
  }, [sleep]);

  useEffect(() => {
    if (!sleepEnd) return undefined;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= sleepEnd) {
        stop();
        setSleep(0);
      }
    }, 1000);
    return () => clearInterval(t);
  }, [sleepEnd, stop]);

  // المسافة = تشغيل/إيقاف
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space') return;
      const tag = (e.target.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select', 'button', 'a'].includes(tag)) return;
      e.preventDefault();
      play();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [play]);

  useEffect(() => {
    document.title =
      status === 'playing' && station ? `▶ ${station.name} | إذاعة القرآن الكريم` : 'إذاعة القرآن الكريم — بث مباشر';
  }, [status, station]);

  const radioActive = status === 'playing' || status === 'loading';

  return (
    <div className={`app ${shown ? 'has-player' : ''}`} id="top">
      <Header theme={theme} onToggleTheme={toggleTheme} />

      <main className="container">
        <PrayerTimes />

        <section id="featured" className="section first">
          <div className="section-head reveal">
            <h2>الإذاعات</h2>
          </div>
          <div className="grid grid-wide">
            {FEATURED_STATIONS.map((s, i) => (
              <StationCard key={s.id} index={i} station={s} active={station?.id === s.id} status={status} onToggle={play} />
            ))}
          </div>
        </section>

        <RadioDirectory current={station} status={status} onToggle={play} />

        <Haramain onWatch={stop} radioActive={radioActive} />
      </main>

      <Footer />

      <PlayerBar
        station={shown}
        status={station ? status : 'paused'}
        onToggle={() => play()}
        volume={volume}
        setVolume={setVolume}
        muted={muted}
        setMuted={setMuted}
        sleep={sleep}
        setSleep={setSleep}
        sleepLeft={sleepEnd ? sleepEnd - now : 0}
      />
    </div>
  );
}

export default App;
