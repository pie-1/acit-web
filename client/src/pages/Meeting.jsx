import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiExternalLink, FiLoader, FiBookOpen, FiCalendar, FiVideo } from 'react-icons/fi';
import { getMeetings, createMeeting, updateMeeting, deleteMeeting } from '@/api/meeting';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

export function Meeting() {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [prefill, setPrefill] = useState(null);

  const canEdit = ['admin', 'member', 'president', 'secretary', 'research_lead'].includes(user?.role);

  const fetchMeetings = () => {
    setLoading(true);
    getMeetings()
      .then((data) => setMeetings(data.data || data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMeetings(); }, []);

  const openCreateNote = () => {
    setEditingItem(null);
    setPrefill({ type: 'meeting_note' });
    setIsModalOpen(true);
  };

  const openCreateSchedule = () => {
    setEditingItem(null);
    setPrefill({ type: 'schedule' });
    setIsModalOpen(true);
  };

  const openCreateLink = () => {
    setEditingItem(null);
    setPrefill({ type: 'classroom_link' });
    setIsModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setPrefill(null);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    try {
      if (editingItem?._id) {
        await updateMeeting(editingItem._id, data);
        toast.success('Updated');
      } else {
        await createMeeting(data);
        toast.success('Created');
      }
      setIsModalOpen(false);
      setEditingItem(null);
      setPrefill(null);
      fetchMeetings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    await deleteMeeting(id);
    toast.success('Deleted');
    fetchMeetings();
  };

  const links = meetings.filter((r) => r.type === 'classroom_link');
  const schedules = meetings.filter((r) => r.type === 'schedule');
  const notes = meetings.filter((r) => r.type === 'meeting_note');

  if (loading) return <div className="flex justify-center py-20"><FiLoader className="animate-spin text-acit-teal" size={32} /></div>;

  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <div className="flex justify-between items-center mb-10 flex-wrap gap-4">
        <div>
          <p className="font-mono text-sm tracking-widest text-acit-teal mb-2">// the vault</p>
          <h1 className="text-4xl font-heading font-bold">Meeting & Resources</h1>
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={openCreateLink}>
              <FiVideo /> Add Link
            </Button>
            <Button variant="outline" onClick={openCreateSchedule}>
              <FiCalendar /> Schedule
            </Button>
            <Button variant="primary" onClick={openCreateNote}>
              <FiPlus /> Add Note
            </Button>
          </div>
        )}
      </div>

      {/* Links Section */}
      {links.length > 0 && (
        <div className="mb-10">
          <h2 className="font-heading text-2xl font-bold mb-4 flex items-center gap-2">
            <FiBookOpen className="text-acit-teal" /> Classroom & Meeting Links
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {links.map((l) => (
              <a
                key={l._id}
                href={l.link}
                target="_blank"
                rel="noreferrer"
                className="group p-5 rounded-xl border border-acit-teal/30 bg-acit-teal/5 hover:bg-acit-teal/10 transition-colors relative"
              >
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold">{l.title}</h3>
                  <FiExternalLink className="text-acit-teal group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
                <p className="text-xs text-[var(--acit-muted)] truncate">{l.link}</p>
                {canEdit && (
                  <div className="absolute top-2 right-10 flex gap-1 opacity-0 group-hover:opacity-100">
                    <button onClick={(e) => { e.preventDefault(); openEdit(l); }} className="p-1.5 text-blue-400 hover:bg-blue-400/20 rounded"><FiEdit2 size={14} /></button>
                    <button onClick={(e) => { e.preventDefault(); handleDelete(l._id); }} className="p-1.5 text-red-400 hover:bg-red-400/20 rounded"><FiTrash2 size={14} /></button>
                  </div>
                )}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Schedules Section */}
      {schedules.length > 0 && (
        <>
          <h2 className="font-heading text-2xl font-bold mb-4 flex items-center gap-2">
            <FiCalendar className="text-acit-orange" /> Scheduled Meetings
          </h2>
          <div className="space-y-3 mb-10">
            {schedules.map((s) => (
              <div key={s._id} className="p-4 border border-acit-orange/30 bg-acit-orange/5 rounded-xl flex justify-between group">
                <div>
                  <h3 className="font-bold">{s.title}</h3>
                  <p className="text-sm text-[var(--acit-muted)]">{s.content}</p>
                  <p className="text-xs text-acit-orange mt-2">
                    <FiCalendar className="inline mr-1" /> {new Date(s.date).toLocaleDateString()}
                  </p>
                </div>
                {canEdit && (
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100">
                    <button onClick={() => openEdit(s)} className="p-2 text-blue-400"><FiEdit2 /></button>
                    <button onClick={() => handleDelete(s._id)} className="p-2 text-red-400"><FiTrash2 /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Notes Section */}
      <h2 className="font-heading text-2xl font-bold mb-4">Meeting Notes</h2>
      {notes.length === 0 ? (
        <div className="text-center py-12 text-[var(--acit-muted)] border border-dashed border-[var(--acit-border)] rounded-xl">No notes yet.</div>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <div key={note._id} className="p-5 border border-[var(--acit-border)] rounded-xl bg-[var(--acit-surface)] flex justify-between group">
              <div>
                <h3 className="font-bold text-lg">{note.title}</h3>
                <p className="text-sm text-[var(--acit-muted)] mt-1 whitespace-pre-line">{note.content}</p>
                <p className="text-xs text-acit-orange mt-3">{new Date(note.date).toLocaleDateString()}</p>
              </div>
              {canEdit && (
                <div className="flex gap-2 opacity-0 group-hover:opacity-100">
                  <button onClick={() => openEdit(note)} className="p-2 text-blue-400"><FiEdit2 /></button>
                  <button onClick={() => handleDelete(note._id)} className="p-2 text-red-400"><FiTrash2 /></button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingItem(null); setPrefill(null); }}
        type="meeting"
        initialData={editingItem}
        prefill={prefill}
        onSave={handleSave}
      />
    </div>
  );
}