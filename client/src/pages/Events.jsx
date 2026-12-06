import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FiPlus, FiCalendar, FiList, FiEdit2, FiTrash2, FiClock, FiMapPin, 
  FiLoader, FiChevronLeft, FiChevronRight, FiCamera 
} from 'react-icons/fi';
import { getEvents, createEvent, updateEvent, deleteEvent } from '@/api/events';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

export function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [prefillDate, setPrefillDate] = useState(null);

  const canEdit = ['admin', 'member', 'president', 'event_lead'].includes(user?.role);

  const fetchEvents = () => {
    setLoading(true);
    getEvents()
      .then((d) => setEvents(d.data || d))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const openCreate = () => {
    setEditingItem(null);
    setPrefillDate(null);
    setIsModalOpen(true);
  };

  const openEdit = (event) => {
    setEditingItem(event);
    setPrefillDate(null);
    setIsModalOpen(true);
  };

  const openCreateOnDate = (date) => {
    setEditingItem(null);
    setPrefillDate(date.toISOString());
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    try {
      if (editingItem?._id) {
        await updateEvent(editingItem._id, data);
        toast.success('Event updated');
      } else {
        await createEvent(data);
        toast.success('Event created');
      }
      setIsModalOpen(false);
      setEditingItem(null);
      setPrefillDate(null);
      fetchEvents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving event');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    await deleteEvent(id);
    toast.success('Deleted');
    fetchEvents();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <FiLoader className="animate-spin text-acit-teal" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-20">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
        <div>
          <p className="font-mono text-sm tracking-widest text-acit-teal mb-2">// events hub</p>
          <h1 className="text-4xl font-heading font-bold">Events</h1>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => setView(v => v === 'list' ? 'calendar' : 'list')}>
            {view === 'list' ? <FiCalendar /> : <FiList />} {view === 'list' ? 'Calendar' : 'List'}
          </Button>
          <Link to="/gallery">
            <Button variant="outline" size="sm">
              <FiCamera /> Gallery
            </Button>
          </Link>
          {canEdit && (
            <Button variant="primary" size="sm" onClick={openCreate}>
              <FiPlus /> Add Event
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {view === 'list' ? (
        <div className="space-y-4">
          {events.length === 0 && (
            <p className="text-center py-20 text-[var(--acit-muted)]">No events yet.</p>
          )}
          {events.map(e => (
            <motion.div
              key={e._id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-5 border border-[var(--acit-border)] rounded-xl bg-[var(--acit-surface)] flex justify-between items-start group hover:border-acit-teal/30 transition-colors"
            >
              <div className="flex-1">
                <h3 className="font-bold text-lg">{e.title}</h3>
                <p className="text-sm text-[var(--acit-muted)] mb-2 line-clamp-2">{e.description}</p>
                <div className="flex flex-wrap gap-4 text-xs text-[var(--acit-muted)]">
                  <span className="flex items-center gap-1"><FiCalendar size={12} /> {new Date(e.date).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><FiClock size={12} /> {e.time}</span>
                  <span className="flex items-center gap-1"><FiMapPin size={12} /> {e.location}</span>
                </div>
              </div>
              {canEdit && (
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                  <button onClick={() => openEdit(e)} className="p-2 text-blue-400 hover:bg-blue-400/10 rounded">
                    <FiEdit2 />
                  </button>
                  <button onClick={() => handleDelete(e._id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded">
                    <FiTrash2 />
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      ) : (
        <ReactiveCalendar events={events} onCreateOnDate={openCreateOnDate} />
      )}

      {/* Event Modal */}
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

/* ─── Reactive Calendar ─── */
function ReactiveCalendar({ events, onCreateOnDate }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(null);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const dayEvents = events.filter(e => new Date(e.date).toDateString() === date.toDateString());
    cells.push({ date, events: dayEvents });
  }

  const prevMonth = () => setCurrentMonth(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(year, month + 1, 1));

  const selectedEvents = selectedDate
    ? events.filter(e => new Date(e.date).toDateString() === selectedDate.toDateString())
    : [];

  return (
    <>
      <div className="rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-6">
        <div className="flex justify-between items-center mb-6">
          <button onClick={prevMonth} className="p-2 hover:bg-[var(--acit-bg)] rounded-lg transition-colors">
            <FiChevronLeft />
          </button>
          <h3 className="font-heading font-bold text-lg">
            {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h3>
          <button onClick={nextMonth} className="p-2 hover:bg-[var(--acit-bg)] rounded-lg transition-colors">
            <FiChevronRight />
          </button>
        </div>
        
        <div className="grid grid-cols-7 gap-2 mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="text-center text-xs font-bold text-[var(--acit-muted)] uppercase py-2">
              {d}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 gap-2">
          {cells.map((cell, i) => {
            if (!cell) return <div key={i} />;
            const isToday = cell.date.toDateString() === today.toDateString();
            const hasEvents = cell.events.length > 0;
            return (
              <button
                key={i}
                onClick={() => setSelectedDate(cell.date)}
                className={`aspect-square rounded-lg border p-1 text-left transition-all hover:border-acit-teal/60 ${
                  isToday ? 'border-acit-teal bg-acit-teal/10' : 'border-[var(--acit-border)]'
                } ${hasEvents ? 'hover:bg-acit-teal/5' : ''}`}
              >
                <div className={`text-xs font-medium ${isToday ? 'text-acit-teal' : 'text-[var(--acit-muted)]'}`}>
                  {cell.date.getDate()}
                </div>
                {hasEvents && (
                  <div className="mt-1 space-y-0.5">
                    <div className="text-[9px] truncate px-1 rounded bg-acit-teal/20 text-acit-teal font-medium">
                      {cell.events.length} event{cell.events.length > 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day detail modal */}
      {selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedDate(null)}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--acit-surface)] rounded-2xl border border-[var(--acit-border)] max-w-md w-full p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-heading font-bold text-xl">
                  {selectedDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h3>
                <p className="text-sm text-[var(--acit-muted)]">
                  {selectedEvents.length} event{selectedEvents.length !== 1 ? 's' : ''}
                </p>
              </div>
              <button onClick={() => setSelectedDate(null)} className="text-[var(--acit-muted)] hover:text-red-400 text-xl">
                ✕
              </button>
            </div>
            
            {selectedEvents.length === 0 ? (
              <div className="text-center py-6 text-[var(--acit-muted)]">
                <p className="mb-4">Nothing scheduled.</p>
                {onCreateOnDate && (
                  <Button variant="outline" size="sm" onClick={() => { setSelectedDate(null); onCreateOnDate(selectedDate); }}>
                    <FiPlus /> Add event on this day
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {selectedEvents.map((e) => (
                  <div key={e._id} className="p-3 rounded-lg bg-[var(--acit-bg)] border border-[var(--acit-border)]">
                    <h4 className="font-bold text-sm">{e.title}</h4>
                    <p className="text-xs text-[var(--acit-muted)] mt-1">{e.time} · {e.location}</p>
                    {e.description && (
                      <p className="text-xs text-[var(--acit-muted)] mt-2 line-clamp-2">{e.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </>
  );
}