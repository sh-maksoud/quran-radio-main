import { useMemo, useState } from 'react';
import StationCard from './StationCard';
import { RECITERS } from '../data/reciters';
import useReveal from '../hooks/useReveal';

// توحيد الحروف علشان البحث يلاقي "أحمد" لو اتكتبت "احمد"
const normalize = (s = '') =>
  s
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase()
    .trim();

const RadioDirectory = ({ current, status, onToggle }) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalize(query);
    return q ? RECITERS.filter((r) => normalize(r.name).includes(q)) : RECITERS;
  }, [query]);

  useReveal([]);

  return (
    <section id="reciters" className="section">
      <div className="section-head reveal">
        <h2>إذاعات القراء <span className="count">{RECITERS.length}</span></h2>
        <input
          type="search"
          className="search"
          placeholder="ابحث باسم القارئ…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="ابحث باسم القارئ"
        />
      </div>

      <>
          {filtered.length === 0 ? (
            <div className="notice">لا توجد نتائج لهذا البحث.</div>
          ) : (
            <div className="grid reciters-box" tabIndex={-1}>
              {filtered.map((r, i) => (
                <StationCard
                  key={r.id}
                  compact
                  index={i}
                  station={r}
                  active={current?.id === r.id}
                  status={status}
                  onToggle={onToggle}
                />
              ))}
            </div>
          )}
          {filtered.length > 8 && <p className="scroll-hint">↕ اسحب داخل القائمة لرؤية باقي القراء</p>}
      </>
    </section>
  );
};

export default RadioDirectory;
