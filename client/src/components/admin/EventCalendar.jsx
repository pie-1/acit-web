import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight, FiMapPin, FiClock, FiCalendar } from 'react-icons/fi';

const EASE = [0.22, 1, 0.36, 1];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const startOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const timeOf = (iso) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || (d.getHours() === 0 && d.getMinutes() === 0)) return '';
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};

export function EventCalendar({ events = [], onDateClick, onEventClick }) {
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);
  const [dir, setDir] = useState(1);
  const gridRef = useRef(null);

  const days = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      cells.push({ date, events: events.filter((e) => sameDay(new Date(e.date), date)) });
    }
    return cells;
  }, [currentMonth, events]);

  const monthCount = days.reduce((n, c) => n + (c ? c.events.length : 0), 0);
  const selectedEvents = selected ? events.filter((e) => sameDay(new Date(e.date), selected)).sort((a, b) => new Date(a.date) - new Date(b.date)) : [];

  const goTo = (delta) => {
    setDir(delta);
    const next = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1);
    setCurrentMonth(next);
    setSelected(null);
  };
  const goToday = () => {
    setDir(today > currentMonth ? 1 : -1);
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelected(today);
  };
  const isThisMonth = currentMonth.getFullYear() === today.getFullYear() && currentMonth.getMonth() === today.getMonth();

  const pick = (date) => { setSelected(date); onDateClick?.(date); };

   const onKeyDown = (e) => {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const cur = Number(e.target.dataset?.day);
    if (!delta || !cur) return;
    const el = gridRef.current?.querySelector(`[data-day="${cur + delta}"]`);
    if (el) { e.preventDefault(); el.focus(); }
  };

  const monthKey = `${currentMonth.getFullYear()}-${currentMonth.getMonth()}`;

  return (
    <div className="rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h3 key={monthKey} initial={{ opacity: 0, y: 8 * dir }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 * dir }} transition={{ duration: 0.2 }} className="truncate font-heading text-lg font-bold sm:text-xl">
              {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </motion.h3>
          </AnimatePresence>
          <p className="font-mono text-[11px] text-[var(--acit-muted)]">{monthCount === 0 ? 'no events this month' : `${monthCount} event${monthCount === 1 ? '' : 's'} this month`}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {!isThisMonth && <button onClick={goToday} className="mr-1 rounded-lg border border-[var(--acit-border)] px-3 py-1.5 text-xs font-medium text-acit-teal transition-colors hover:border-acit-teal">Today</button>}
          <button onClick={() => goTo(-1)} aria-label="Previous month" className="rounded-lg p-2 transition-colors hover:bg-[var(--acit-bg)]"><FiChevronLeft /></button>
          <button onClick={() => goTo(1)} aria-label="Next month" className="rounded-lg p-2 transition-colors hover:bg-[var(--acit-bg)]"><FiChevronRight /></button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
        {DAYS.map((d) => (
          <div key={d} className="py-2 text-center text-[10px] font-bold uppercase tracking-wider text-[var(--acit-muted)] sm:text-xs">
            <span className="sm:hidden">{d[0]}</span><span className="hidden sm:inline">{d}</span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={monthKey} ref={gridRef} onKeyDown={onKeyDown} initial={{ opacity: 0, x: 24 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 * dir }} transition={{ duration: 0.25, ease: EASE }} className="grid grid-cols-7 gap-1.5 sm:gap-2" role="grid" aria-label={currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}>
          {days.map((cell, i) => {
            if (!cell) return <div key={i} className="aspect-square" aria-hidden />;
            const { date, events: evs } = cell;
            const isToday = sameDay(date, today);
            const isSel = selected && sameDay(date, selected);
            const past = startOf(date) < startOf(today);
            const has = evs.length > 0;
            return (
              <button
                key={i}
                data-day={date.getDate()}
                onClick={() => pick(date)}
                aria-pressed={!!isSel}
                aria-label={`${date.toLocaleDateString('default', { weekday: 'long', day: 'numeric', month: 'long' })}${has ? `, ${evs.length} event${evs.length > 1 ? 's' : ''}` : ''}`}
                className={`relative aspect-square rounded-lg border p-1 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-acit-teal sm:p-1.5 ${
                  isSel ? 'border-acit-teal bg-acit-teal/15 shadow-[0_0_0_1px_var(--color-acit-teal,#0F8A85)]' : isToday ? 'border-acit-teal/70 bg-acit-teal/10' : 'border-[var(--acit-border)] hover:border-acit-teal/50 hover:bg-[var(--acit-bg)]'
                } ${past && !has && !isSel ? 'opacity-55' : ''}`}
              >
                <span className={`text-xs font-medium ${isToday || isSel ? 'text-acit-teal' : ''}`}>{date.getDate()}</span>
                {/* phones: dots. larger screens: the first titles */}
                {has && (
                  <>
                    <span className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-0.5 sm:hidden">
                      {evs.slice(0, 3).map((e, k) => <span key={k} className="h-1 w-1 rounded-full bg-acit-teal" />)}
                    </span>
                    <span className="mt-1 hidden space-y-0.5 sm:block">
                      {evs.slice(0, 2).map((e) => <span key={e._id} className="block truncate rounded bg-acit-teal/20 px-1 text-[9px] text-acit-teal">{e.title}</span>)}
                      {evs.length > 2 && <span className="block px-1 text-[9px] text-[var(--acit-muted)]">+{evs.length - 2} more</span>}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      <div className="mt-5 border-t border-[var(--acit-border)] pt-4" aria-live="polite">
        <p className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--acit-muted)]">
          <FiCalendar size={13} />
          {selected ? selected.toLocaleDateString('default', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Pick a day'}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul key={selected ? selected.toDateString() : 'none'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-2">
            {selected && selectedEvents.length === 0 && <li className="text-sm text-[var(--acit-muted)]">Nothing planned on this day.</li>}
            {!selected && <li className="text-sm text-[var(--acit-muted)]">Select a date to see what is happening.</li>}
            {selectedEvents.map((e) => (
              <li key={e._id}>
                <button onClick={() => onEventClick?.(e)} className="group flex w-full items-start gap-3 rounded-xl border border-[var(--acit-border)] bg-[var(--acit-bg)] p-3 text-left transition-colors hover:border-acit-teal/50">
                  <span aria-hidden className="mt-1 h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-acit-teal to-[#D35400]" />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold transition-colors group-hover:text-acit-teal">{e.title}</span>
                    <span className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-[var(--acit-muted)]">
                      {timeOf(e.date) && <span className="inline-flex items-center gap-1"><FiClock size={11} />{timeOf(e.date)}</span>}
                      {e.location && <span className="inline-flex items-center gap-1"><FiMapPin size={11} />{e.location}</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}