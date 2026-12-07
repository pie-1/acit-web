import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiHeart, FiExternalLink, FiImage, FiPlus, FiTrash2, FiX, FiAlertCircle, FiRefreshCw, FiEdit2 } from 'react-icons/fi';
import { FaGamepad } from 'react-icons/fa';
import { getMemes, createMeme, updateMeme, toggleMemeUpvote, deleteMeme, getGames, createGame, updateGame, deleteGame } from '@/api/funzone';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const EASE = [0.22, 1, 0.36, 1];
const countOf = (m) => (Array.isArray(m.upvotes) ? m.upvotes.length : m.upvotes || 0);

function Pills({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} onClick={() => onChange(o.id)} aria-pressed={value === o.id} className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${value === o.id ? 'border-acit-teal bg-acit-teal/15 text-acit-teal' : 'border-[var(--acit-border)] text-[var(--acit-muted)] hover:border-acit-teal/50 hover:text-[var(--acit-text)]'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ErrorBox({ what, onRetry }) {
  return (
    <div className="rounded-3xl border border-red-500/30 bg-red-500/5 py-14 text-center">
      <FiAlertCircle size={36} className="mx-auto mb-3 text-red-400" />
      <p className="mb-5 font-semibold">We could not load the {what}.</p>
      <Button variant="outline" size="sm" onClick={onRetry}><FiRefreshCw /> Try again</Button>
    </div>
  );
}

const adminBtn = 'absolute right-2 top-2 z-10 rounded bg-black/60 p-1.5 text-red-400 opacity-0 transition-opacity hover:bg-red-500/30 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100';
const editBtn = 'absolute right-10 top-2 z-10 rounded bg-black/60 p-1.5 text-blue-400 opacity-0 transition-opacity hover:bg-blue-500/30 focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100';

export function FunZone() {
  const [tab, setTab] = useState('memes');
  const { user } = useAuth();
  const canEdit = ['admin', 'member', 'president'].includes(user?.role);

  return (
    <div className="mx-auto max-w-7xl px-6 py-20">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mb-10">
        <p className="mb-3 font-mono text-sm tracking-widest text-acit-teal">// neural playground</p>
        <h1 className="mb-4 font-heading text-4xl font-bold md:text-5xl">Fun <span className="text-acit-teal">Zone</span></h1>
        <p className="max-w-2xl text-[var(--acit-muted)]">Memes, games, and chaos. The lighter side of ACIT.</p>
      </motion.div>

      <div role="tablist" aria-label="Fun Zone sections" className="mb-8 inline-flex items-center gap-1 rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] p-1">
        {['memes', 'games'].map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`relative rounded-full px-5 py-2 text-sm font-medium transition-colors ${tab === t ? 'text-white' : 'text-[var(--acit-muted)] hover:text-[var(--acit-text)]'}`}>
            {tab === t && <motion.span layoutId="funzone-tab" className="absolute inset-0 rounded-full bg-acit-teal" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />}
            <span className="relative capitalize">{t}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {tab === 'memes' ? <MemeWall user={user} canEdit={canEdit} /> : <GamesList canEdit={canEdit} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ───────────── memes ───────────── */
const SKELETON_H = [220, 300, 180, 260, 320, 200];

function Lightbox({ meme, onClose }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose();
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', esc); };
  }, [onClose]);
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={meme.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <button aria-label="Close" onClick={onClose} className="absolute right-4 top-4 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"><FiX size={20} /></button>
      <motion.figure initial={{ scale: 0.94, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} transition={{ duration: 0.3, ease: EASE }} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-3xl">
        <img src={meme.imageUrl} alt={meme.title} className="max-h-[78vh] w-auto rounded-xl object-contain" />
        <figcaption className="mt-3 text-center text-sm text-white/80">{meme.title} <span className="text-white/40">· {meme.author?.name || 'Anonymous'}</span></figcaption>
      </motion.figure>
    </motion.div>
  );
}

function MemeCard({ m, i, canEdit, onOpen, onUpvote, onDelete, onEdit }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const n = countOf(m);
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4), duration: 0.5, ease: EASE }} className="group relative break-inside-avoid overflow-hidden rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] transition-[border-color,box-shadow] hover:border-acit-teal/40 hover:shadow-[0_20px_50px_-30px_rgba(15,138,133,.5)]">
      <button onClick={() => onOpen(m)} aria-label={`Open ${m.title}`} className="relative block w-full cursor-zoom-in">
        {!loaded && !failed && <div aria-hidden className="aspect-[4/3] w-full animate-pulse bg-[var(--acit-border)]/60" />}
        {failed ? (
          <div className="grid aspect-[4/3] w-full place-items-center text-[var(--acit-muted)]"><FiImage size={32} className="opacity-40" /></div>
        ) : (
          <img src={m.imageUrl} alt={m.title} loading="lazy" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} className={`h-auto w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'absolute inset-0 opacity-0'}`} />
        )}
      </button>
      {canEdit && (
        <>
          <button aria-label={`Edit ${m.title}`} onClick={() => onEdit(m)} className={editBtn}><FiEdit2 size={14} /></button>
          <button aria-label={`Delete ${m.title}`} onClick={() => onDelete(m._id)} className={adminBtn}><FiTrash2 size={14} /></button>
        </>
      )}
      <div className="p-4">
        <h3 className="mb-2 font-heading text-sm font-semibold">{m.title}</h3>
        <div className="flex items-center justify-between text-xs text-[var(--acit-muted)]">
          <span className="truncate">{m.author?.name || 'Anonymous'}</span>
          <button onClick={() => onUpvote(m._id)} aria-pressed={!!m.hasUpvoted} aria-label={`Upvote, ${n} so far`} className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 transition-colors hover:bg-[var(--acit-bg)] ${m.hasUpvoted ? 'text-[#D35400]' : ''}`}>
            <motion.span key={String(!!m.hasUpvoted)} initial={{ scale: m.hasUpvoted ? 0.5 : 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 12 }} className="inline-flex">
              <FiHeart size={14} fill={m.hasUpvoted ? 'currentColor' : 'none'} />
            </motion.span>
            <span className="tabular-nums">{n}</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function MemeWall({ user, canEdit }) {
  const [memes, setMemes] = useState([]);
  const [status, setStatus] = useState('loading');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeme, setEditingMeme] = useState(null);
  const [sort, setSort] = useState('new');
  const [open, setOpen] = useState(null);

  const fetchMemes = useCallback(() => {
    setStatus('loading');
    getMemes().then((d) => { setMemes(d.data || d); setStatus('ready'); }).catch(() => setStatus('error'));
  }, []);
  useEffect(() => { fetchMemes(); }, [fetchMemes]);

  const handleSave = async (data) => {
    try {
      if (editingMeme) {
        await updateMeme(editingMeme._id, data);
        toast.success('Meme updated');
      } else {
        await createMeme(data);
        toast.success('Meme posted');
      }
      setIsModalOpen(false);
      setEditingMeme(null);
      fetchMemes();
    } catch { toast.error('Failed to save meme'); }
  };

  const openEdit = (meme) => {
    setEditingMeme(meme);
    setIsModalOpen(true);
  };

  const openCreate = () => {
    setEditingMeme(null);
    setIsModalOpen(true);
  };

  const handleUpvote = async (memeId) => {
    if (!user) return toast.error('Login to upvote');
    const before = memes;
    setMemes((ms) => ms.map((m) => (m._id === memeId ? { ...m, hasUpvoted: !m.hasUpvoted, upvotes: Array(Math.max(0, countOf(m) + (m.hasUpvoted ? -1 : 1))).fill(null) } : m)));
    try {
      const res = await toggleMemeUpvote(memeId);
      setMemes((ms) => ms.map((m) => (m._id === memeId ? { ...m, upvotes: Array(res.upvotes).fill(null), hasUpvoted: res.hasUpvoted } : m)));
    } catch {
      setMemes(before);
      toast.error('Could not upvote');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete meme?')) return;
    try { await deleteMeme(id); setMemes((ms) => ms.filter((m) => m._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Could not delete'); }
  };

  const list = useMemo(() => (sort === 'top' ? [...memes].sort((a, b) => countOf(b) - countOf(a)) : memes), [memes, sort]);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Pills label="Sort memes" value={sort} onChange={setSort} options={[{ id: 'new', label: 'Latest' }, { id: 'top', label: 'Most loved' }]} />
        {canEdit && <Button variant="primary" size="sm" onClick={openCreate}><FiPlus /> Post Meme</Button>}
      </div>

      {status === 'loading' ? (
        <div role="status" aria-label="Loading memes" className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {SKELETON_H.map((h, i) => <div key={i} aria-hidden style={{ height: h }} className="break-inside-avoid animate-pulse rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)]" />)}
        </div>
      ) : status === 'error' ? (
        <ErrorBox what="memes" onRetry={fetchMemes} />
      ) : list.length === 0 ? (
        <div className="py-20 text-center text-[var(--acit-muted)]"><FiImage size={48} className="mx-auto mb-4 opacity-30" /><p>No memes yet.{canEdit ? ' Be the first to post one.' : ''}</p></div>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
          {list.map((m, i) => <MemeCard key={m._id} m={m} i={i} canEdit={canEdit} onOpen={setOpen} onUpvote={handleUpvote} onDelete={handleDelete} onEdit={openEdit} />)}
        </div>
      )}

      <AnimatePresence>{open && <Lightbox meme={open} onClose={() => setOpen(null)} />}</AnimatePresence>
      
      <AdminModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingMeme(null); }} 
        type="meme" 
        initialData={editingMeme} 
        onSave={handleSave} 
      />
    </>
  );
}

/* ───────────── games ───────────── */
function GamesList({ canEdit }) {
  const [games, setGames] = useState([]);
  const [status, setStatus] = useState('loading');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [cat, setCat] = useState('all');

  const fetchGames = useCallback(() => {
    setStatus('loading');
    getGames().then((d) => { setGames(d.data || d); setStatus('ready'); }).catch(() => setStatus('error'));
  }, []);
  useEffect(() => { fetchGames(); }, [fetchGames]);

  const handleSave = async (data) => {
    try {
      if (editingGame) {
        await updateGame(editingGame._id, data);
        toast.success('Game updated');
      } else {
        await createGame(data);
        toast.success('Game added');
      }
      setIsModalOpen(false);
      setEditingGame(null);
      fetchGames();
    } catch { toast.error('Failed to save game'); }
  };

  const openEdit = (game) => {
    setEditingGame(game);
    setIsModalOpen(true);
  };

  const openCreate = () => {
    setEditingGame(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete game?')) return;
    try { await deleteGame(id); setGames((gs) => gs.filter((g) => g._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Could not delete'); }
  };

  const cats = useMemo(() => [...new Set(games.map((g) => g.category).filter(Boolean))], [games]);
  const list = cat === 'all' ? games : games.filter((g) => g.category === cat);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {cats.length > 1 ? <Pills label="Filter games" value={cat} onChange={setCat} options={[{ id: 'all', label: 'All' }, ...cats.map((c) => ({ id: c, label: c }))]} /> : <span />}
        {canEdit && <Button variant="primary" size="sm" onClick={openCreate}><FiPlus /> Add Game</Button>}
      </div>

      {status === 'loading' ? (
        <div role="status" aria-label="Loading games" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => <div key={i} aria-hidden className="h-64 animate-pulse rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)]" />)}
        </div>
      ) : status === 'error' ? (
        <ErrorBox what="games" onRetry={fetchGames} />
      ) : list.length === 0 ? (
        <div className="py-20 text-center text-[var(--acit-muted)]"><FaGamepad size={48} className="mx-auto mb-4 opacity-30" /><p>No games yet.</p></div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((g, i) => (
            <motion.a key={g._id} href={g.url} target="_blank" rel="noreferrer" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.4), duration: 0.5, ease: EASE }} whileHover={{ y: -4 }} className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] transition-[border-color,box-shadow] hover:border-acit-teal/50 hover:shadow-[0_20px_50px_-30px_rgba(15,138,133,.55)]">
              <div className="aspect-video overflow-hidden bg-gradient-to-br from-acit-teal/15 to-[#D35400]/15">
                {g.imageUrl ? <img src={g.imageUrl} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /> : <div className="grid h-full w-full place-items-center text-acit-teal/60"><FaGamepad size={40} /></div>}
              </div>
              {canEdit && (
                <>
                  <button aria-label={`Edit ${g.name}`} onClick={(e) => { e.preventDefault(); openEdit(g); }} className={editBtn}><FiEdit2 size={14} /></button>
                  <button aria-label={`Delete ${g.name}`} onClick={(e) => { e.preventDefault(); handleDelete(g._id); }} className={adminBtn}><FiTrash2 size={14} /></button>
                </>
              )}
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="font-heading font-bold transition-colors group-hover:text-acit-teal">{g.name}</h3>
                  <FiExternalLink size={16} className="mt-1 shrink-0 text-[var(--acit-muted)] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-acit-teal" />
                </div>
                <p className="mb-4 line-clamp-2 text-sm text-[var(--acit-muted)]">{g.description}</p>
                {g.category && <span className="mt-auto inline-block self-start rounded-md bg-[var(--acit-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--acit-muted)]">{g.category}</span>}
              </div>
            </motion.a>
          ))}
        </div>
      )}
      <AdminModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingGame(null); }} 
        type="game" 
        initialData={editingGame} 
        onSave={handleSave} 
      />
    </>
  );
}