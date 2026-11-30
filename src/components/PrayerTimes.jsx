import { useEffect, useMemo, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

// method 5 = الهيئة المصرية العامة للمساحة، method 4 = أم القرى (مكة)
const CITIES = {
  cairo: { name: 'القاهرة', q: 'city=Cairo&country=Egypt&method=5' },
  makkah: { name: 'مكة المكرمة', q: 'city=Makkah&country=Saudi%20Arabia&method=4' },
};

const PRAYERS = [
  ['Fajr', 'الفجر'],
  ['Sunrise', 'الشروق'],
  ['Dhuhr', 'الظهر'],
  ['Asr', 'العصر'],
  ['Maghrib', 'المغرب'],
  ['Isha', 'العشاء'],
];

const toMin = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

// "16:55" ← "4:55 م"
const to12 = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h < 12 ? 'ص' : 'م';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${suffix}`;
};

// الوقت الحالي بالثواني في توقيت المدينة نفسها (مش توقيت جهاز المستخدم)
const nowInTz = (tz) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t) => Number(parts.find((p) => p.type === t)?.value || 0);
  return get('hour') * 3600 + get('minute') * 60 + get('second');
};

const fmtLeft = (sec) => {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const todayKey = () => new Date().toLocaleDateString('en-CA');

const PrayerTimes = () => {
  const [city, setCity] = useLocalStorage('qr:city', 'cairo');
  const [cache, setCache] = useLocalStorage('qr:prayers', {});
  const [state, setState] = useState('loading');
  const [, tick] = useState(0);

  const key = `${city}-${todayKey()}`;
  const data = cache[key];

  useEffect(() => {
    if (data) {
      setState('ready');
      return undefined;
    }
    const ctrl = new AbortController();
    setState('loading');
    fetch(`https://api.aladhan.com/v1/timingsByCity?${CITIES[city].q}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((j) => {
        const d = j.data;
        const entry = {
          timings: d.timings,
          tz: d.meta.timezone,
          hijri: `${d.date.hijri.day} ${d.date.hijri.month.ar} ${d.date.hijri.year} هـ`,
        };
        // نحتفظ بيوم النهارده بس علشان التخزين ما يكبرش
        setCache((c) => ({ ...Object.fromEntries(Object.entries(c).filter(([k]) => k.endsWith(todayKey()))), [key]: entry }));
        setState('ready');
      })
      .catch((e) => e.name !== 'AbortError' && setState('error'));
    return () => ctrl.abort();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // تحديث العدّاد كل ثانية
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const next = useMemo(() => {
    if (!data) return null;
    const now = nowInTz(data.tz);
    const list = PRAYERS.filter(([k]) => k !== 'Sunrise');
    for (const [k, label] of list) {
      const at = toMin(data.timings[k]) * 60;
      if (at > now) return { k, label, left: at - now };
    }
    // بعد العشاء: الفجر بكرة
    return { k: 'Fajr', label: 'الفجر', left: 86400 - now + toMin(data.timings.Fajr) * 60 };
  }, [data, Math.floor(Date.now() / 1000)]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="prayers reveal" aria-label="مواقيت الصلاة">
      <div className="prayers-head">
        <div>
          <strong>مواقيت الصلاة</strong>
          {data && <span className="hijri">{data.hijri}</span>}
        </div>
        <div className="city-switch" role="tablist">
          {Object.entries(CITIES).map(([id, c]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={city === id}
              className={city === id ? 'is-on' : ''}
              onClick={() => setCity(id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {state === 'error' && !data ? (
        <p className="prayers-msg">تعذّر تحميل المواقيت — تأكد من الاتصال بالإنترنت.</p>
      ) : (
        <>
          <div className="prayer-list">
            {PRAYERS.map(([k, label]) => (
              <div key={k} className={`prayer ${next?.k === k ? 'is-next' : ''} ${!data ? 'is-loading' : ''}`}>
                <span className="p-name">{label}</span>
                <span className="p-time">{data ? to12(data.timings[k]) : '—'}</span>
              </div>
            ))}
          </div>
          {next && (
            <p className="next-prayer">
              الصلاة القادمة: <b>{next.label}</b> بعد <span className="countdown">{fmtLeft(next.left)}</span>
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default PrayerTimes;
