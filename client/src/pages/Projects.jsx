import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiAlertCircle, FiArrowUpRight, FiGithub, FiExternalLink, FiPlus, FiEdit2, FiTrash2, FiRefreshCw, FiSearch, FiCode, FiX } from 'react-icons/fi';
import { getProjects, createProject, updateProject, deleteProject } from '@/api/projects';
import { Button } from '@/components/ui/Button';
import { AdminModal } from '@/components/admin/AdminModal';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-hot-toast';

const EASE = [0.22, 1, 0.36, 1];
const VISIBLE_TECHS = 8;
const MAX_CHIPS = 4;

const chip = (on) => `rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${on ? 'border-acit-teal bg-acit-teal/15 text-acit-teal' : 'border-[var(--acit-border)] text-[var(--acit-muted)] hover:border-acit-teal/50 hover:text-[var(--acit-text)]'}`;

function Skeleton() {
  return (
    <div role="status" aria-label="Loading projects" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} aria-hidden className="overflow-hidden rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)]">
          <div className="aspect-video animate-pulse bg-[var(--acit-border)]" />
          <div className="space-y-3 p-6"><div className="h-5 w-2/3 animate-pulse rounded bg-[var(--acit-border)]" /><div className="h-3 w-full animate-pulse rounded bg-[var(--acit-border)]/70" /><div className="h-3 w-4/5 animate-pulse rounded bg-[var(--acit-border)]/60" /></div>
        </div>
      ))}
    </div>
  );
}

function ProjectCard({ p, i, canEdit, onEdit, onDelete }) {
  const [imgOk, setImgOk] = useState(true);
  const main = p.liveLink || p.githubLink;
  const tech = p.techStack || [];
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.45, ease: EASE }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)] transition-[border-color,box-shadow] duration-300 focus-within:border-acit-teal/60 hover:border-acit-teal/50 hover:shadow-[0_20px_50px_-32px_rgba(15,138,133,.6)]"
    >
      <div className="relative aspect-video overflow-hidden bg-gradient-to-br from-acit-teal/20 to-[#D35400]/20">
        {p.imageUrl && imgOk ? (
          <img src={p.imageUrl} alt="" loading="lazy" onError={() => setImgOk(false)} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div aria-hidden className="grid h-full w-full place-items-center">
            <span className="font-heading text-6xl font-bold text-acit-teal/40">{(p.title || '?')[0].toUpperCase()}</span>
          </div>
        )}
        {p.status && <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-white backdrop-blur">{p.status}</span>}
      </div>

      {canEdit && (
        <div className="absolute right-2 top-2 z-10 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
          <button aria-label={`Edit ${p.title}`} onClick={() => onEdit(p)} className="rounded bg-black/60 p-1.5 text-blue-400 hover:bg-blue-500/30"><FiEdit2 size={14} /></button>
          <button aria-label={`Delete ${p.title}`} onClick={() => onDelete(p._id)} className="rounded bg-black/60 p-1.5 text-red-400 hover:bg-red-500/30"><FiTrash2 size={14} /></button>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h3 className="font-heading text-xl font-bold leading-tight transition-colors group-hover:text-acit-teal">{main ? <a href={main} target="_blank" rel="noreferrer" aria-label={`${p.title}, opens ${p.liveLink ? 'live demo' : 'code'}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{p.title}</a> : p.title}</h3>
          {main && <FiArrowUpRight size={18} className="mt-0.5 shrink-0 text-[var(--acit-muted)] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-acit-teal" />}
        </div>
        {p.description && <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-[var(--acit-muted)]">{p.description}</p>}

        {tech.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {tech.slice(0, MAX_CHIPS).map((t) => <span key={t} className="rounded-md bg-[var(--acit-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--acit-muted)]">{t}</span>)}
            {tech.length > MAX_CHIPS && <span className="px-1 py-0.5 font-mono text-[11px] text-[var(--acit-muted)]">+{tech.length - MAX_CHIPS}</span>}
          </div>
        )}

        {(p.githubLink || p.liveLink) && (
          <div className="relative z-10 mt-auto flex items-center gap-4 border-t border-[var(--acit-border)] pt-3">
            {p.githubLink && <a href={p.githubLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--acit-muted)] transition-colors hover:text-acit-teal"><FiGithub size={14} /> Code</a>}
            {p.liveLink && <a href={p.liveLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--acit-muted)] transition-colors hover:text-acit-teal"><FiExternalLink size={14} /> Live demo</a>}
          </div>
        )}
      </div>
    </motion.article>
  );
}

export function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [filter, setFilter] = useState(null);
  const [query, setQuery] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const canEdit = ['admin', 'member', 'president', 'research_lead', 'webmaster'].includes(user?.role);

  const fetchProjects = useCallback(() => {
    setStatus('loading');
    getProjects()
      .then((data) => { setProjects(data.data || data); setStatus('ready'); })
      .catch(() => setStatus('error'));
  }, []);
  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const handleSave = async (data) => {
    try {
      if (editingItem) await updateProject(editingItem._id, data);
      else await createProject(data);
      toast.success(editingItem ? 'Project updated' : 'Project created');
      setIsModalOpen(false);
      setEditingItem(null);
      fetchProjects();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving project'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try { await deleteProject(id); toast.success('Deleted'); fetchProjects(); }
    catch (err) { toast.error(err.response?.data?.message || 'Could not delete'); }
  };

  const techs = useMemo(() => {
    const count = {};
    projects.forEach((p) => (p.techStack || []).forEach((t) => { count[t] = (count[t] || 0) + 1; }));
    return Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [projects]);
  const shownTechs = showAll ? techs : techs.slice(0, VISIBLE_TECHS);
  const hiddenCount = techs.length - VISIBLE_TECHS;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => (!filter || (p.techStack || []).includes(filter)) && (!q || `${p.title} ${p.description || ''}`.toLowerCase().includes(q)));
  }, [projects, filter, query]);

  const clear = () => { setFilter(null); setQuery(''); };
  const filtering = !!filter || !!query.trim();

  return (
    <div className="mx-auto max-w-7xl px-6 py-20">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <p className="mb-3 font-mono text-sm tracking-widest text-acit-teal">// the codex</p>
          <h1 className="mb-4 font-heading text-4xl font-bold md:text-5xl">Active <span className="text-acit-teal">Prototypes</span></h1>
          <p className="max-w-2xl text-[var(--acit-muted)]">Tools, apps, and experiments built by ACIT members. Some are polished, some are held together by hope. All of them shipped.</p>
        </motion.div>
        {canEdit && <Button variant="primary" onClick={() => { setEditingItem(null); setIsModalOpen(true); }}><FiPlus /> Add Project</Button>}
      </header>

      {status === 'ready' && projects.length > 0 && (
        <div className="mb-8 space-y-4 border-b border-[var(--acit-border)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs text-[var(--acit-muted)]">{filtering ? `${filtered.length} of ${projects.length}` : projects.length} project{(filtering ? filtered.length : projects.length) === 1 ? '' : 's'}</p>
            {projects.length > 6 && (
              <label className="relative">
                <span className="sr-only">Search projects</span>
                <FiSearch size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--acit-muted)]" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects" className="w-56 rounded-full border border-[var(--acit-border)] bg-[var(--acit-surface)] py-2 pl-9 pr-4 text-sm outline-none transition-colors placeholder:text-[var(--acit-muted)] focus:border-acit-teal" />
              </label>
            )}
          </div>
          {techs.length > 0 && (
            <div role="group" aria-label="Filter by technology" className="flex flex-wrap gap-2">
              <button onClick={() => setFilter(null)} aria-pressed={!filter} className={chip(!filter)}>All</button>
              {shownTechs.map((t) => <button key={t} onClick={() => setFilter(t === filter ? null : t)} aria-pressed={filter === t} className={chip(filter === t)}>{t}</button>)}
              {/* keep the picked tech visible even when the list is collapsed */}
              {!showAll && filter && !shownTechs.includes(filter) && <button onClick={() => setFilter(null)} aria-pressed className={chip(true)}>{filter}</button>}
              {hiddenCount > 0 && <button onClick={() => setShowAll((s) => !s)} className="px-2 text-xs font-medium text-acit-teal hover:underline">{showAll ? 'Show less' : `+${hiddenCount} more`}</button>}
            </div>
          )}
        </div>
      )}

      {status === 'loading' ? <Skeleton /> : status === 'error' ? (
        <div className="rounded-3xl border border-red-500/30 bg-red-500/5 py-16 text-center">
          <FiAlertCircle size={40} className="mx-auto mb-4 text-red-400" />
          <p className="mb-1 font-semibold">We could not load the projects.</p>
          <p className="mb-6 text-sm text-[var(--acit-muted)]">Check your connection and try again.</p>
          <Button variant="outline" onClick={fetchProjects}><FiRefreshCw /> Try again</Button>
        </div>
      ) : projects.length === 0 ? (
        <div className="py-20 text-center text-[var(--acit-muted)]">
          <FiCode size={44} className="mx-auto mb-4 opacity-30" />
          <p>No projects yet.</p>
          {canEdit && <p className="mt-2 text-sm">Use “Add Project” to ship the first one.</p>}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center text-[var(--acit-muted)]">
          <FiSearch size={40} className="mx-auto mb-4 opacity-30" />
          <p>No projects match.</p>
          <button onClick={clear} className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-acit-teal hover:underline"><FiX size={14} /> Clear filters</button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p, i) => <ProjectCard key={p._id} p={p} i={i} canEdit={canEdit} onEdit={(x) => { setEditingItem(x); setIsModalOpen(true); }} onDelete={handleDelete} />)}
        </div>
      )}

      <AdminModal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setEditingItem(null); }} type="project" initialData={editingItem} onSave={handleSave} />
    </div>
  );
}