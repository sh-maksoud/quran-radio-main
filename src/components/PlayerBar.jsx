import { PlayIcon, PauseIcon, VolumeIcon, MoonIcon, Spinner, Equalizer } from './Icons';

const STATUS_TEXT = {
  loading: 'جارٍ الاتصال بالبث…',
  playing: 'يُبث الآن مباشرة',
  paused: 'اضغط للاستماع',
  error: 'الإذاعة لا تستجيب الآن — اضغط للمحاولة مرة أخرى',
  idle: '',
};

const SLEEP_OPTIONS = [0, 15, 30, 45, 60, 90];

const fmt = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const PlayerBar = ({ station, status, onToggle, volume, setVolume, muted, setMuted, sleep, setSleep, sleepLeft }) => {
  if (!station) return null;
  const busy = status === 'playing' || status === 'loading';

  return (
    <div className={`player-bar is-${status}`} role="region" aria-label="المشغّل">
      <div className="progress" aria-hidden="true" />
      <div className="container player-inner">
        <button type="button" className="big-play" onClick={() => onToggle()} aria-label={busy ? 'إيقاف' : 'تشغيل'}>
          {status === 'loading' ? <Spinner /> : busy ? <PauseIcon /> : <PlayIcon />}
        </button>

        <div className="now">
          <div className="now-title">
            {status === 'playing' && <Equalizer />}
            <span>{station.name}</span>
          </div>
          <div className={`now-status ${status === 'error' ? 'error-text' : ''}`} aria-live="polite">
            {STATUS_TEXT[status]}
            {sleep > 0 && sleepLeft > 0 && <span className="sleep-left"> · يتوقف بعد {fmt(sleepLeft)}</span>}
          </div>
        </div>

        <div className="controls">
          <label className="sleep" title="مؤقّت النوم">
            <MoonIcon />
            <select value={sleep} onChange={(e) => setSleep(Number(e.target.value))} aria-label="مؤقّت النوم">
              {SLEEP_OPTIONS.map((m) => (
                <option key={m} value={m}>{m === 0 ? 'مؤقّت النوم' : `إيقاف بعد ${m} دقيقة`}</option>
              ))}
            </select>
          </label>
          <div className="volume">
            <button type="button" className="icon-btn" onClick={() => setMuted(!muted)} aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}>
              <VolumeIcon muted={muted || volume === 0} />
            </button>
            <input
              type="range" min="0" max="1" step="0.05"
              value={muted ? 0 : volume}
              style={{ '--val': `${(muted ? 0 : volume) * 100}%` }}
              onChange={(e) => { setVolume(Number(e.target.value)); if (muted) setMuted(false); }}
              aria-label="مستوى الصوت"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerBar;
