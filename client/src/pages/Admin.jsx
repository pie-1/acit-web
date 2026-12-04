// src/pages/Admin.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiKey,
  FiCopy,
  FiTrash2,
  FiPlus,
  FiShield,
  FiLoader,
  FiCheck,
  FiX,
  FiDollarSign,
} from 'react-icons/fi';
import { getKeys, generateKey, revokeKey } from '@/api/admin';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from 'react-hot-toast';

const ROLES = [
  { value: 'member', label: 'Member (general access)' },
  { value: 'president', label: 'President' },
  { value: 'research_lead', label: 'Research Lead' },
  { value: 'event_lead', label: 'Event Lead' },
  { value: 'webmaster', label: 'Webmaster' },
  { value: 'finance_lead', label: 'Finance Lead' },
];

export function Admin() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedRole, setSelectedRole] = useState('member');

  const fetchKeys = () => {
    setLoading(true);
    getKeys()
      .then(setKeys)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const newKey = await generateKey(selectedRole);
      setKeys((k) => [newKey, ...k]);
      toast.success(`Key generated for ${selectedRole}`);
    } catch {
      toast.error('Failed to generate key');
    } finally {
      setGenerating(false);
    }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm('Revoke this key? The user will lose access.')) return;
    await revokeKey(id);
    toast.success('Key revoked');
    fetchKeys();
  };

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <p className="font-mono text-sm tracking-widest text-acit-teal mb-2">
          // admin control
        </p>
        <h1 className="text-4xl font-heading font-bold mb-2">
          Access & Invite Keys
        </h1>
        <p className="text-[var(--acit-muted)]">
          Generate one-time keys to give club members specific roles.
        </p>
      </motion.div>

      {/* Quick links to other admin tools */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        <Link
          to="/admin/finance"
          className="flex items-center gap-3 p-4 rounded-xl border border-[var(--acit-border)] bg-[var(--acit-surface)] hover:border-acit-teal transition-colors group"
        >
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-acit-teal/10 text-acit-teal">
            <FiDollarSign />
          </div>
          <div>
            <p className="font-bold text-sm">Finance Dashboard</p>
            <p className="text-xs text-[var(--acit-muted)]">Track income & expenses</p>
          </div>
        </Link>
        <Link
          to="/"
          className="flex items-center gap-3 p-4 rounded-xl border border-[var(--acit-border)] bg-[var(--acit-surface)] hover:border-acit-teal transition-colors group"
        >
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-acit-orange/10 text-acit-orange">
            <FiShield />
          </div>
          <div>
            <p className="font-bold text-sm">Back to site</p>
            <p className="text-xs text-[var(--acit-muted)]">Return to homepage</p>
          </div>
        </Link>
      </div>

      <Card className="mb-8 p-6">
        <h2 className="font-heading font-bold text-xl mb-4 flex items-center gap-2">
          <FiPlus className="text-acit-teal" /> Generate a new key
        </h2>
        <div className="flex flex-col md:flex-row gap-3">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="flex-1 bg-[var(--acit-bg)] border border-[var(--acit-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-acit-teal"
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          <Button
            variant="primary"
            onClick={handleGenerate}
            disabled={generating}
            className="gap-2"
          >
            {generating ? <FiLoader className="animate-spin" /> : <FiKey />}{' '}
            Generate Key
          </Button>
        </div>
        <p className="mt-3 text-xs text-[var(--acit-muted)]">
          Share this key with the member. They use it during registration to
          unlock their role.
        </p>
      </Card>

      <Card className="p-6">
        <h2 className="font-heading font-bold text-xl mb-4 flex items-center gap-2">
          <FiShield className="text-acit-teal" /> All Keys ({keys.length})
        </h2>

        {loading ? (
          <div className="flex justify-center py-10">
            <FiLoader className="animate-spin text-acit-teal" size={28} />
          </div>
        ) : keys.length === 0 ? (
          <p className="text-center py-10 text-[var(--acit-muted)]">
            No keys generated yet.
          </p>
        ) : (
          <div className="space-y-2">
            {keys.map((k) => {
              const isUsed = !!k.usedBy;
              const isRevoked = !k.isActive;
              return (
                <div
                  key={k._id}
                  className={`flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg border transition-colors ${
                    isRevoked
                      ? 'border-red-500/30 bg-red-500/5 opacity-60'
                      : isUsed
                      ? 'border-[var(--acit-border)] bg-[var(--acit-muted)]/5'
                      : 'border-acit-teal/30 bg-acit-teal/5'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-sm font-bold text-acit-teal truncate">
                      {k.key}
                    </span>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-acit-orange/20 text-acit-orange shrink-0">
                      {k.role.replace('_', ' ')}
                    </span>
                    {isUsed && (
                      <span className="text-[10px] text-[var(--acit-muted)] flex items-center gap-1">
                        <FiCheck size={10} /> Used by {k.usedBy.name}
                      </span>
                    )}
                    {isRevoked && (
                      <span className="text-[10px] text-red-400 flex items-center gap-1">
                        <FiX size={10} /> Revoked
                      </span>
                    )}
                    {!isUsed && !isRevoked && (
                      <span className="text-[10px] text-acit-teal">
                        ● Active
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {!isUsed && !isRevoked && (
                      <>
                        <button
                          onClick={() => copyKey(k.key)}
                          className="p-2 rounded text-[var(--acit-muted)] hover:text-acit-teal hover:bg-acit-teal/10"
                          title="Copy"
                        >
                          <FiCopy size={14} />
                        </button>
                        <button
                          onClick={() => handleRevoke(k._id)}
                          className="p-2 rounded text-red-400 hover:bg-red-500/10"
                          title="Revoke"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}