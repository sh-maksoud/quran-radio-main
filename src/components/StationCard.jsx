import { PlayIcon, PauseIcon, Equalizer, Spinner } from './Icons';

const StationCard = ({ station, active, status, onToggle, compact = false, index = 0 }) => {
  const playing = active && status === 'playing';
  const loading = active && status === 'loading';
  const error = active && status === 'error';

  return (
    <button
      type="button"
      className={`station pop ${active ? 'is-active' : ''} ${playing ? 'is-playing' : ''} ${compact ? 'is-compact' : ''}`}
      style={{ '--i': index % 12 }}
      onClick={() => onToggle(station)}
      aria-label={playing || loading ? `إيقاف ${station.name}` : `تشغيل ${station.name}`}
      aria-pressed={playing}
    >
      <span className="station-play" aria-hidden="true">
        {loading ? <Spinner /> : playing ? <PauseIcon /> : <PlayIcon />}
      </span>
      <span className="station-body">
        <span className="station-title">{station.name}</span>
        {error ? (
          <span className="station-desc error-text">لا تستجيب الآن — اضغط للمحاولة</span>
        ) : (
          !compact && station.badge && <span className="station-desc">{station.badge}</span>
        )}
      </span>
      {playing && <Equalizer />}
      {!compact && !playing && <span className="live-tag"><span className="live-dot" /> مباشر</span>}
    </button>
  );
};

export default StationCard;
