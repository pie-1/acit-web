// src/pages/FunZone.jsx
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiLoader, FiHeart, FiExternalLink, FiImage, FiPlus, FiTrash2 } from 'react-icons/fi';
import { FaGamepad } from 'react-icons/fa';
import { getMemes, createMeme, toggleMemeUpvote, deleteMeme, getGames, createGame, deleteGame } from '@/api/funzone';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const EASE = [0.22, 1, 0.36, 1];

export function FunZone() {
  const [tab, setTab] = useState('memes');
  const { user } = useAuth();
  const canEdit = ['admin', 'member'].includes(user?.role);

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mb-10">
        <p className="font-mono text-sm tracking-widest text-acit-teal mb-3">// neural playground</p>
        <h1 className="text-4xl md:text-5xl font-heading font-bold mb-4">Fun <span className="text-acit-teal">Zone</span></h1>
        <p className="text-[var(--acit-muted)] max-w-2xl">Memes, games, and chaos — the lighter side of ACIT.</p>
      </motion.div>

      <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] mb-8">
        {['memes', 'games'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`relative px-5 py-2 rounded-full text-sm font-medium transition-colors ${tab === t ? 'text-white' : 'text-[var(--acit-muted)] hover:text-[var(--acit-text)]'}`}>
            {tab === t && <motion.span layoutId="funzone-tab" className="absolute inset-0 rounded-full bg-acit-teal" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />}
            <span className="relative capitalize">{t}</span>
          </button>
        ))}
      </div>

      {tab === 'memes' ? <MemeWall user={user} canEdit={canEdit} /> : <GamesList canEdit={canEdit} />}
    </div>
  );
}

function MemeWall({ user, canEdit }) {
  const [memes, setMemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchMemes = () => {
    setLoading(true);
    getMemes().then((d) => setMemes(d.data || d)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchMemes(); }, []);

  const handleSave = async (data) => {
    try {
      await createMeme(data);
      toast.success('Meme posted');
      setIsModalOpen(false);
      fetchMemes();
    } catch { toast.error('Failed to post'); }
  };

  const handleUpvote = async (memeId) => {
    if (!user) return toast.error('Login to upvote');
    try {
      const res = await toggleMemeUpvote(memeId);
      setMemes((ms) => ms.map((m) => m._id === memeId ? { ...m, upvotes: Array(res.upvotes).fill(null), hasUpvoted: res.hasUpvoted } : m));
    } catch { toast.error('Could not upvote'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete meme?')) return;
    await deleteMeme(id);
    fetchMemes();
  };

  if (loading) return <div className="flex justify-center py-20"><FiLoader className="animate-spin text-acit-teal" size={32} /></div>;

  return (
    <>
      <div className="flex justify-end mb-4">
        {canEdit && <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}><FiPlus /> Post Meme</Button>}
      </div>
      {memes.length === 0 ? (
        <div className="text-center py-20 text-[var(--acit-muted)]"><FiImage size={48} className="mx-auto mb-4 opacity-30" /><p>No memes yet.</p></div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 [&>*]:mb-4">
          {memes.map((m, i) => {
            const upvoteCount = Array.isArray(m.upvotes) ? m.upvotes.length : m.upvotes || 0;
            return (
              <motion.div key={m._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="break-inside-avoid group relative rounded-xl overflow-hidden border border-[var(--acit-border)] bg-[var(--acit-surface)]">
                <img src={m.imageUrl} alt={m.title} className="w-full h-auto object-cover" loading="lazy" />
                {canEdit && (
                  <button onClick={() => handleDelete(m._id)} className="absolute top-2 right-2 p-1.5 rounded bg-black/60 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><FiTrash2 size={14} /></button>
                )}
                <div className="p-4">
                  <h3 className="font-heading font-semibold text-sm mb-2">{m.title}</h3>
                  <div className="flex items-center justify-between text-xs text-[var(--acit-muted)]">
                    <span>{m.author?.name || 'Anonymous'}</span>
                    <button onClick={() => handleUpvote(m._id)} className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg ${m.hasUpvoted ? 'text-acit-orange' : ''}`}>
                      <FiHeart size={14} fill={m.hasUpvoted ? 'currentColor' : 'none'} /> {upvoteCount}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
      <AdminModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} type="meme" onSave={handleSave} />
    </>
  );
}

function GamesList({ canEdit }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchGames = () => {
    setLoading(true);
    getGames().then((d) => setGames(d.data || d)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchGames(); }, []);

  const handleSave = async (data) => {
    try {
      await createGame(data);
      toast.success('Game added');
      setIsModalOpen(false);
      fetchGames();
    } catch { toast.error('Failed to add'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete game?')) return;
    await deleteGame(id);
    fetchGames();
  };

  if (loading) return <div className="flex justify-center py-20"><FiLoader className="animate-spin text-acit-teal" size={32} /></div>;

  return (
    <>
      <div className="flex justify-end mb-4">
        {canEdit && <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}><FiPlus /> Add Game</Button>}
      </div>
      {games.length === 0 ? (
        <div className="text-center py-20 text-[var(--acit-muted)]"><FaGamepad size={48} className="mx-auto mb-4 opacity-30" /><p>No games yet.</p></div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g, i) => (
            <motion.a key={g._id} href={g.url} target="_blank" rel="noreferrer" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="group relative rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] overflow-hidden">
              {g.imageUrl && <div className="aspect-video overflow-hidden"><img src={g.imageUrl} alt={g.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" /></div>}
              {canEdit && (
                <button onClick={(e) => { e.preventDefault(); handleDelete(g._id); }} className="absolute top-2 right-2 p-1.5 rounded bg-black/60 text-red-400 opacity-0 group-hover:opacity-100"><FiTrash2 size={14} /></button>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-heading font-bold group-hover:text-acit-teal">{g.name}</h3>
                  <FiExternalLink size={16} className="shrink-0 text-[var(--acit-muted)]" />
                </div>
                <p className="text-sm text-[var(--acit-muted)] mb-3 line-clamp-2">{g.description}</p>
                <span className="inline-block rounded-md bg-[var(--acit-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--acit-muted)]">{g.category}</span>
              </div>
            </motion.a>
          ))}
        </div>
      )}
      <AdminModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} type="game" onSave={handleSave} />
    </>
  );
}