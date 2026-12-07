import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiUsers, FiSearch, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';
import { getTeamMembers, createTeamMember, updateTeamMember, deleteTeamMember } from '@/api/team';
import { TeamCard } from '@/components/team/TeamCard';
import { TeamProfileModal } from '@/components/team/TeamProfileModal';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const EASE = [0.22, 1, 0.36, 1];
const TABS = [
  { id: 'current', label: 'Current', hint: 'The people running ACIT right now.' },
  { id: 'legacy', label: 'Legacy', hint: 'Past teams. The club stands on what they built.' },
];

function CardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col items-center rounded-3xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-6 pb-8">
      <div className="mb-5 mt-1 h-28 w-28 animate-pulse rounded-full bg-[var(--acit-border)]" />
      <div className="h-4 w-28 animate-pulse rounded bg-[var(--acit-border)]" />
      <div className="mt-3 h-5 w-20 animate-pulse rounded-full bg-[var(--acit-border)]/70" />
      <div className="mt-4 h-3 w-36 animate-pulse rounded bg-[var(--acit-border)]/60" />
      <div className="mt-2 h-3 w-24 animate-pulse rounded bg-[var(--acit-border)]/60" />
    </div>
  );
}

export function Team() {
  const { user } = useAuth();
  const [type, setType] = useState('current');
  const [members, setMembers] = useState([]);
  const [status, setStatus] = useState('loading'); 
  const [query, setQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingMember, setViewingMember] = useState(null);
  const req = useRef(0);

  const canEdit = user?.role === 'admin'|| user?.role === 'president';

  const fetchMembers = useCallback(async () => {
    const id = ++req.current;
    setStatus('loading');
    try {
      const data = await getTeamMembers(type);
      if (id !== req.current) return;
      setMembers(data.data || data);
      setStatus('ready');
    } catch (err) {
      if (id !== req.current) return;
      setStatus('error');
      toast.error(err.message || 'Could not load the team');
    }
  }, [type]);

  useEffect(() => { setQuery(''); fetchMembers(); }, [fetchMembers]);

  const openCreate = () => { setEditingItem(null); setIsModalOpen(true); };
  const openEdit = (member) => { setEditingItem(member); setIsModalOpen(true); };

  const handleSave = async (data) => {
    try {
      const payload = { ...data, type };
      if (editingItem?._id) await updateTeamMember(editingItem._id, payload);
      else await createTeamMember(payload);
      toast.success(editingItem ? 'Updated' : 'Created');
      setIsModalOpen(false);
      setEditingItem(null);
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this member?')) return;
    try {
      await deleteTeamMember(id);
      toast.success('Deleted');
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete');
    }
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => `${m.name} ${m.position}`.toLowerCase().includes(q));
  }, [members, query]);

  const tab = TABS.find((t) => t.id === type);

  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 font-mono text-sm tracking-widest text-acit-teal">// the humans</p>
          <h1 className="font-heading text-4xl font-bold md:text-5xl">Meet the Team</h1>
          <p className="mt-3 max-w-xl text-[var(--acit-muted)]">{tab.hint}</p>
        </div>
        {canEdit && (
          <Button variant="primary" onClick={openCreate}>
            <FiPlus /> Add Member
          </Button>
        )}
      </motion.div>

      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Team type" className="inline-flex items-center gap-1 rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] p-1">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={type === t.id} onClick={() => setType(t.id)} className={`relative rounded-full px-6 py-2 text-sm font-medium transition-colors ${type === t.id ? 'text-white' : 'text-[var(--acit-muted)] hover:text-[var(--acit-text)]'}`}>
              {type === t.id && <motion.span layoutId="team-toggle" className="absolute inset-0 rounded-full bg-acit-teal" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {status === 'ready' && <span className="font-mono text-xs text-[var(--acit-muted)]">{shown.length} {shown.length === 1 ? 'member' : 'members'}</span>}
          {status === 'ready' && members.length > 8 && (
            <label className="relative">
              <span className="sr-only">Search team</span>
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--acit-muted)]" size={14} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or role" className="w-52 rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] py-2 pl-9 pr-4 text-sm outline-none transition-colors placeholder:text-[var(--acit-muted)] focus:border-acit-teal" />
            </label>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {status === 'loading' ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4" role="status" aria-label="Loading team">
            {Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)}
          </motion.div>
        ) : status === 'error' ? (
          <motion.div key="error" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-3xl border border-red-500/30 bg-red-500/5 py-16 text-center">
            <FiAlertCircle size={40} className="mx-auto mb-4 text-red-400" />
            <p className="mb-1 font-semibold">We could not load the team.</p>
            <p className="mb-6 text-sm text-[var(--acit-muted)]">Check your connection and try again.</p>
            <Button variant="outline" onClick={fetchMembers}><FiRefreshCw /> Try again</Button>
          </motion.div>
        ) : members.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-20 text-center text-[var(--acit-muted)]">
            <FiUsers size={48} className="mx-auto mb-4 opacity-30" />
            <p>No {type} members yet.</p>
            {canEdit && <p className="mt-2 text-sm">Use “Add Member” to add the first one.</p>}
          </motion.div>
        ) : shown.length === 0 ? (
          <motion.div key="nomatch" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-20 text-center text-[var(--acit-muted)]">
            <FiSearch size={40} className="mx-auto mb-4 opacity-30" />
            <p>Nobody matches “{query}”.</p>
          </motion.div>
        ) : (
          <motion.div key={type} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((m, i) => (
              <div key={m._id} className="group/admin relative">
                <TeamCard member={m} index={i} onClick={setViewingMember} />
                {canEdit && (
                  // visible on touch screens and on keyboard focus too, not only on hover
                  <div className="absolute left-2 top-2 z-20 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover/admin:opacity-100 [@media(hover:none)]:opacity-100">
                    <button aria-label={`Edit ${m.name}`} onClick={(e) => { e.stopPropagation(); openEdit(m); }} className="rounded bg-black/60 p-1.5 text-blue-400 hover:bg-blue-500/30"><FiEdit2 size={14} /></button>
                    <button aria-label={`Delete ${m.name}`} onClick={(e) => { e.stopPropagation(); handleDelete(m._id); }} className="rounded bg-black/60 p-1.5 text-red-400 hover:bg-red-500/30"><FiTrash2 size={14} /></button>
                  </div>
                )}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AdminModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingItem(null); }} type="team" initialData={editingItem} onSave={handleSave} />
      <TeamProfileModal member={viewingMember} isOpen={!!viewingMember} onClose={() => setViewingMember(null)} />
    </div>
  );
}