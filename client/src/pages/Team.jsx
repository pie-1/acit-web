import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiLoader, FiPlus, FiEdit2, FiTrash2, FiUsers } from 'react-icons/fi';
import { getTeamMembers, createTeamMember, updateTeamMember, deleteTeamMember } from '@/api/team';
import { TeamCard } from '@/components/team/TeamCard';
import { TeamProfileModal } from '@/components/team/TeamProfileModal';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

export function Team() {
  const { user } = useAuth();
  const [type, setType] = useState('current');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingMember, setViewingMember] = useState(null);

  const canEdit = user?.role === 'admin';

  const fetchMembers = () => {
    setLoading(true);
    getTeamMembers(type)
      .then((data) => setMembers(data.data || data))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMembers(); }, [type]);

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
    await deleteTeamMember(id);
    toast.success('Deleted');
    fetchMembers();
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-20">
      <div className="flex justify-between items-center mb-10">
        <div>
          <p className="font-mono text-sm tracking-widest text-acit-teal mb-2">// the humans</p>
          <h1 className="text-4xl font-heading font-bold">Meet the Team</h1>
        </div>
        {canEdit && (
          <Button variant="primary" onClick={openCreate}>
            <FiPlus /> Add Member
          </Button>
        )}
      </div>

      <div className="flex justify-center mb-10">
        <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)]">
          {['current', 'legacy'].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`relative px-6 py-2 rounded-full text-sm font-medium transition-colors ${type === t ? 'text-white' : 'text-[var(--acit-muted)] hover:text-[var(--acit-text)]'}`}
            >
              {type === t && <motion.span layoutId="team-toggle" className="absolute inset-0 rounded-full bg-acit-teal" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />}
              <span className="relative capitalize">{t}</span>
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><FiLoader className="animate-spin text-acit-teal" size={32} /></div>
      ) : members.length === 0 ? (
        <div className="text-center py-20 text-[var(--acit-muted)]">
          <FiUsers size={48} className="mx-auto mb-4 opacity-30" />
          <p>No {type} members yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {members.map((m, i) => (
            <div key={m._id} className="relative group">
              <TeamCard member={m} index={i} onClick={setViewingMember} />
              {canEdit && (
                <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <button
                    onClick={(e) => { e.stopPropagation(); openEdit(m); }}
                    className="p-1.5 rounded bg-black/60 text-blue-400 hover:bg-blue-500/30"
                  >
                    <FiEdit2 size={14} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(m._id); }}
                    className="p-1.5 rounded bg-black/60 text-red-400 hover:bg-red-500/30"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingItem(null); }}
        type="team"
        initialData={editingItem}
        onSave={handleSave}
      />

      <TeamProfileModal
        member={viewingMember}
        isOpen={!!viewingMember}
        onClose={() => setViewingMember(null)}
      />
    </div>
  );
}