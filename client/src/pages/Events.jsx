import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiCalendar, FiList, FiEdit2, FiTrash2, FiClock, FiMapPin, FiChevronLeft, FiChevronRight, FiCamera, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import { getEvents, createEvent, updateEvent, deleteEvent } from '@/api/events';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const sameDay = (a, b) => dayStart(a).getTime() === dayStart(b).getTime();
const clockOf = (e) => {
  if (e.time) return e.time;
  const d = new Date(e.date);
  return Number.isNaN(d.getTime()) || (d.getHours() === 0 && d.getMinutes() === 0) ? '' : d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
};
const whenLabel = (date, today) => {
  const diff = Math.round((dayStart(date) - dayStart(today)) / 864e5);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff > 1 && diff <= 14) return `In ${diff} days`;
  return '';
};

const outlineBtn = 'inline-flex items-center gap-2 rounded-lg border border-[var(--acit-border)] px-3.5 py-2 text-sm font-medium text-[var(--acit-text)] transition-colors hover:border-acit-teal/60 hover:text-acit-teal';
const adminIcon = 'rounded-lg p-2 transition-colors';
const adminWrap = 'flex shrink-0 gap-1 self-start opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100';

function DateBlock({ date, muted }) {
  const d = new Date(date);
  return (
    <div className={`w-16 shrink-0 self-start rounded-xl border border-[var(--acit-border)] bg-[var(--acit-bg)] py-2 text-center ${muted ? 'opacity-70' : ''}`}>
      <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-acit-teal">{d.toLocaleString('default', { month: 'short' })}</div>
      <div className="font-heading text-2xl font-bold leading-none">{d.getDate()}</div>
      <div className="mt-1 text-[10px] uppercase tracking-wider text-[var(--acit-muted)]">{DAYS[d.getDay()]}</div>
    </div>
  );
}

function Meta({ e }) {
  const clock = clockOf(e);
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--acit-muted)]">
      {clock && <span className="inline-flex items-center gap-1.5"><FiClock size={12} />{clock}</span>}
      {e.location && <span className="inline-flex items-center gap-1.5"><FiMapPin size={12} />{e.location}</span>}
    </div>
  );
}

function AdminActions({ e, onEdit, onDelete }) {
  return (
    <div className={adminWrap}>
      <button aria-label={`Edit ${e.title}`} onClick={() => onEdit(e)} className={`${adminIcon} text-blue-400 hover:bg-blue-400/10`}><FiEdit2 size={15} /></button>
      <button aria-label={`Delete ${e.title}`} onClick={() => onDelete(e._id)} className={`${adminIcon} text-red-400 hover:bg-red-400/10`}><FiTrash2 size={15} /></button>
    </div>
  );
}

function EventRow({ e, today, canEdit, onEdit, onDelete, featured, past }) {
  const when = past ? '' : whenLabel(e.date, today);
  return (
    <article className={`group flex gap-4 rounded-2xl border p-4 transition-colors sm:gap-5 sm:p-5 ${featured ? 'border-acit-teal/50 bg-acit-teal/[0.06]' : 'border-[var(--acit-border)] bg-[var(--acit-surface)] hover:border-acit-teal/30'}`}>
      <DateBlock date={e.date} muted={past} />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          {featured && <span className="rounded-full bg-acit-teal px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-white">Next up</span>}
          {when && <span className="rounded-full border border-acit-teal/30 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-acit-teal">{when}</span>}
          {e.tag && <span className="rounded-full border border-[var(--acit-border)] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[var(--acit-muted)]">{e.tag}</span>}
        </div>
        <h3 className={`font-heading font-bold ${featured ? 'text-xl' : 'text-lg'} ${past ? 'text-[var(--acit-muted)]' : ''}`}>{e.title}</h3>
        {e.description && <p className={`mt-1 text-sm leading-relaxed text-[var(--acit-muted)] ${featured ? 'line-clamp-3' : 'line-clamp-2'}`}>{e.description}</p>}
        <Meta e={e} />
      </div>
      {canEdit && <AdminActions e={e} onEdit={onEdit} onDelete={onDelete} />}
    </article>
  );
}

function Skeleton() {
  return (
    <div role="status" aria-label="Loading events" className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} aria-hidden className="flex gap-5 rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-5">
          <div className="h-[84px] w-16 animate-pulse rounded-xl bg-[var(--acit-border)]" />
          <div className="flex-1 space-y-3 pt-1"><div className="h-5 w-1/2 animate-pulse rounded bg-[var(--acit-border)]" /><div className="h-3 w-3/4 animate-pulse rounded bg-[var(--acit-border)]/70" /><div className="h-3 w-1/3 animate-pulse rounded bg-[var(--acit-border)]/60" /></div>
        </div>
      ))}
    </div>
  );
}

export function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [status, setStatus] = useState('loading');
  const [view, setView] = useState('list');
  const [filter, setFilter] = useState('upcoming');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [prefillDate, setPrefillDate] = useState(null);

  const canEdit = ['admin', 'member', 'president', 'event_lead'].includes(user?.role);
  const today = useMemo(() => new Date(), []);

  const fetchEvents = useCallback(() => {
    setStatus('loading');
    getEvents()
      .then((d) => { setEvents(d.data || d); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);
  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const openCreate = () => { setEditingItem(null); setPrefillDate(null); setIsModalOpen(true); };
  const openEdit = (event) => { setEditingItem(event); setPrefillDate(null); setIsModalOpen(true); };
  
   const openCreateOnDate = (date) => { 
    setEditingItem(null); 
    setPrefillDate(date.toISOString()); 
    setIsModalOpen(true); 
  };

  const handleSave = async (data) => {
    try {
      if (editingItem?._id) { await updateEvent(editingItem._id, data); toast.success('Event updated'); }
      else { await createEvent(data); toast.success('Event created'); }
      setIsModalOpen(false); setEditingItem(null); setPrefillDate(null);
      fetchEvents();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving event'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try { await deleteEvent(id); toast.success('Deleted'); fetchEvents(); }
    catch (err) { toast.error(err.response?.data?.message || 'Could not delete'); }
  };

  const { upcoming, past } = useMemo(() => {
    const t = dayStart(today);
    const sorted = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
    return { upcoming: sorted.filter((e) => dayStart(e.date) >= t), past: sorted.filter((e) => dayStart(e.date) < t).reverse() };
  }, [events, today]);

  const shown = filter === 'upcoming' ? upcoming : filter === 'past' ? past : [...upcoming, ...past];

  const groups = useMemo(() => {
    const out = [];
    shown.forEach((e) => {
      const key = new Date(e.date).toLocaleString('default', { month: 'long', year: 'numeric' });
      const last = out[out.length - 1];
      if (last && last.key === key) last.items.push(e); else out.push({ key, items: [e] });
    });
    return out;
  }, [shown]);

  const filters = [
    { id: 'upcoming', label: 'Upcoming', n: upcoming.length },
    { id: 'past', label: 'Past', n: past.length },
    { id: 'all', label: 'All', n: events.length },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 font-mono text-sm tracking-widest text-acit-teal">// events hub</p>
          <h1 className="font-heading text-4xl font-bold md:text-5xl">Events</h1>
          <p className="mt-3 max-w-xl text-[var(--acit-muted)]">Workshops, hack nights and meetups. Come for the talk, stay for the chaos.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/gallery" className={outlineBtn}><FiCamera size={15} /> Gallery</Link>
          {canEdit && <Button variant="primary" size="sm" onClick={openCreate}><FiPlus /> Add Event</Button>}
        </div>
      </header>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--acit-border)] pb-5">
        <div role="tablist" aria-label="Events view" className="inline-flex rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] p-1">
          {[{ id: 'list', label: 'List', icon: FiList }, { id: 'calendar', label: 'Calendar', icon: FiCalendar }].map(({ id, label, icon: Icon }) => (
            <button key={id} role="tab" aria-selected={view === id} onClick={() => setView(id)} className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${view === id ? 'bg-acit-teal text-white' : 'text-[var(--acit-muted)] hover:text-[var(--acit-text)]'}`}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {view === 'list' && status === 'ready' && (
          <div role="group" aria-label="Filter events" className="flex gap-2">
            {filters.map((f) => (
              <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${filter === f.id ? 'border-acit-teal bg-acit-teal/15 text-acit-teal' : 'border-[var(--acit-border)] text-[var(--acit-muted)] hover:border-acit-teal/50 hover:text-[var(--acit-text)]'}`}>
                {f.label} <span className="ml-1 font-mono opacity-70">{f.n}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {status === 'loading' ? <Skeleton /> : status === 'error' ? (
        <div className="rounded-3xl border border-red-500/30 bg-red-500/5 py-16 text-center">
          <FiAlertCircle size={40} className="mx-auto mb-4 text-red-400" />
          <p className="mb-1 font-semibold">We could not load the events.</p>
          <p className="mb-6 text-sm text-[var(--acit-muted)]">Check your connection and try again.</p>
          <Button variant="outline" onClick={fetchEvents}><FiRefreshCw /> Try again</Button>
        </div>
      ) : view === 'list' ? (
        shown.length === 0 ? (
          <div className="py-20 text-center text-[var(--acit-muted)]">
            <FiCalendar size={44} className="mx-auto mb-4 opacity-30" />
            <p>{filter === 'upcoming' ? 'Nothing planned yet. Check back soon.' : filter === 'past' ? 'No past events.' : 'No events yet.'}</p>
            {filter === 'upcoming' && past.length > 0 && <button onClick={() => setFilter('past')} className="mt-3 text-sm font-medium text-acit-teal hover:underline">See past events</button>}
          </div>
        ) : (
          <div className="space-y-8">
            {groups.map((g) => (
              <section key={g.key} aria-label={g.key}>
                <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-[var(--acit-muted)]">{g.key}</h2>
                <div className="space-y-3">
                  {g.items.map((e) => (
                    <EventRow key={e._id} e={e} today={today} canEdit={canEdit} onEdit={openEdit} onDelete={handleDelete} featured={filter !== 'past' && e._id === upcoming[0]?._id} past={dayStart(e.date) < dayStart(today)} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )
      ) : (
        <CalendarView events={events} today={today} canEdit={canEdit} onCreateOnDate={openCreateOnDate} onEdit={openEdit} onDelete={handleDelete} />
      )}

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingItem(null); setPrefillDate(null); }}
        type="event"
        initialData={editingItem}
        prefill={prefillDate ? { date: prefillDate } : null}
        onSave={handleSave}
      />
    </div>
  );
}

function CalendarView({ events, today, canEdit, onCreateOnDate, onEdit, onDelete }) {
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(today);

  const year = month.getFullYear();
  const m = month.getMonth();
  const firstDay = new Date(year, m, 1).getDay();
  const daysInMonth = new Date(year, m + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, m, d);
    cells.push({ date, events: events.filter((e) => sameDay(e.date, date)) });
  }
  const monthCount = cells.reduce((n, c) => n + (c ? c.events.length : 0), 0);
  const dayEvents = selected ? events.filter((e) => sameDay(e.date, selected)).sort((a, b) => new Date(a.date) - new Date(b.date)) : [];
  const onThisMonth = year === today.getFullYear() && m === today.getMonth();

  const go = (delta) => { setMonth(new Date(year, m + delta, 1)); setSelected(null); };
  const goToday = () => { setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(today); };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-xl font-bold">{month.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
            <p className="font-mono text-[11px] text-[var(--acit-muted)]">{monthCount ? `${monthCount} event${monthCount > 1 ? 's' : ''}` : 'no events'} this month</p>
          </div>
          <div className="flex items-center gap-1">
            {!onThisMonth && <button onClick={goToday} className="mr-1 rounded-lg border border-[var(--acit-border)] px-3 py-1.5 text-xs font-medium text-acit-teal hover:border-acit-teal">Today</button>}
            <button onClick={() => go(-1)} aria-label="Previous month" className="rounded-lg p-2 hover:bg-[var(--acit-bg)]"><FiChevronLeft /></button>
            <button onClick={() => go(1)} aria-label="Next month" className="rounded-lg p-2 hover:bg-[var(--acit-bg)]"><FiChevronRight /></button>
          </div>
        </div>

        <div className="mb-1.5 grid grid-cols-7 gap-1.5 sm:gap-2">
          {DAYS.map((d) => <div key={d} className="py-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-[var(--acit-muted)] sm:text-xs"><span className="sm:hidden">{d[0]}</span><span className="hidden sm:inline">{d}</span></div>)}
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {cells.map((c, i) => {
            if (!c) return <div key={i} />;
            const isToday = sameDay(c.date, today);
            const isSel = selected && sameDay(c.date, selected);
            const has = c.events.length > 0;
            return (
              <button key={i} onClick={() => setSelected(c.date)} aria-pressed={!!isSel}
                aria-label={`${c.date.toLocaleDateString('default', { weekday: 'long', day: 'numeric', month: 'long' })}${has ? `, ${c.events.length} event${c.events.length > 1 ? 's' : ''}` : ''}`}
                className={`relative flex aspect-square flex-col rounded-lg border p-1.5 text-left transition-colors sm:aspect-auto sm:h-[84px] sm:p-2 ${isSel ? 'border-acit-teal bg-acit-teal/15' : isToday ? 'border-acit-teal/60 bg-acit-teal/[0.07]' : 'border-[var(--acit-border)] hover:border-acit-teal/50 hover:bg-[var(--acit-bg)]'}`}>
                <span className={`text-xs font-semibold ${isToday || isSel ? 'text-acit-teal' : ''}`}>{c.date.getDate()}</span>
                {has && (
                  <>
                    <span className="mt-auto flex gap-0.5 sm:hidden">{c.events.slice(0, 3).map((e) => <span key={e._id} className="h-1.5 w-1.5 rounded-full bg-acit-teal" />)}</span>
                    <span className="mt-1 hidden min-w-0 sm:block">
                      <span className="block truncate rounded bg-acit-teal/20 px-1.5 py-0.5 text-[10px] font-medium text-acit-teal">{c.events[0].title}</span>
                      {c.events.length > 1 && <span className="mt-0.5 block px-1 text-[10px] text-[var(--acit-muted)]">+{c.events.length - 1} more</span>}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <aside aria-live="polite" className="h-fit rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-5 lg:sticky lg:top-24">
        <p className="font-mono text-[11px] uppercase tracking-widest text-acit-teal">{selected ? (sameDay(selected, today) ? 'Today' : selected.toLocaleDateString('default', { weekday: 'long' })) : 'Agenda'}</p>
        <h3 className="mb-4 font-heading text-xl font-bold">{selected ? selected.toLocaleDateString('default', { day: 'numeric', month: 'long' }) : 'Pick a day'}</h3>
        {!selected ? <p className="text-sm text-[var(--acit-muted)]">Select a date to see what is happening.</p> : dayEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--acit-border)] py-8 text-center text-sm text-[var(--acit-muted)]">
            <p>Nothing scheduled.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {dayEvents.map((e) => (
              <li key={e._id} className="group flex gap-3 rounded-xl border border-[var(--acit-border)] bg-[var(--acit-bg)] p-3">
                <span aria-hidden className="w-1 shrink-0 rounded-full bg-gradient-to-b from-acit-teal to-[#D35400]" />
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold leading-snug">{e.title}</h4>
                  <Meta e={e} />
                  {e.description && <p className="mt-2 line-clamp-2 text-xs text-[var(--acit-muted)]">{e.description}</p>}
                </div>
                {canEdit && <AdminActions e={e} onEdit={onEdit} onDelete={onDelete} />}
              </li>
            ))}
          </ul>
        )}

        {canEdit && selected && (
          <button
            onClick={() => onCreateOnDate(selected)}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-acit-teal/40 bg-acit-teal/5 px-3 py-2 text-sm font-medium text-acit-teal transition-colors hover:border-acit-teal hover:bg-acit-teal/10"
          >
            <FiPlus size={14} /> Add an event on this day
          </button>
        )}
      </aside>
    </div>
  );
}