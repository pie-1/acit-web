import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export function EventCalendar({ events = [], onDateClick }) {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));

  const days = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dayEvents = events.filter((e) => {
        const eDate = new Date(e.date);
        return eDate.toDateString() === date.toDateString();
      });
      cells.push({ date, events: dayEvents });
    }
    return cells;
  }, [currentMonth, events]);

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));

  return (
    <div className="rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-6">
      <div className="flex justify-between items-center mb-6">
        <button onClick={prevMonth} className="p-2 hover:bg-[var(--acit-bg)] rounded-lg"><FiChevronLeft /></button>
        <h3 className="font-heading font-bold text-lg">
          {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </h3>
        <button onClick={nextMonth} className="p-2 hover:bg-[var(--acit-bg)] rounded-lg"><FiChevronRight /></button>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="text-center text-xs font-bold text-[var(--acit-muted)] uppercase py-2">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((cell, i) => {
          if (!cell) return <div key={i} className="aspect-square" />;
          const isToday = cell.date.toDateString() === today.toDateString();
          const hasEvents = cell.events.length > 0;

          return (
            <button
              key={i}
              onClick={() => onDateClick?.(cell.date)}
              className={`aspect-square rounded-lg border p-1 text-left transition-colors ${
                isToday ? 'border-acit-teal bg-acit-teal/10' : 'border-[var(--acit-border)] hover:border-acit-teal/50'
              }`}
            >
              <div className={`text-xs font-medium ${isToday ? 'text-acit-teal' : ''}`}>{cell.date.getDate()}</div>
              {hasEvents && (
                <div className="mt-1 space-y-0.5">
                  {cell.events.slice(0, 2).map((e) => (
                    <div key={e._id} className="text-[9px] truncate px-1 rounded bg-acit-teal/20 text-acit-teal">{e.title}</div>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}