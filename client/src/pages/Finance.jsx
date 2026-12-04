// src/pages/Finance.jsx
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiTrendingUp, FiTrendingDown, FiDollarSign, FiLoader } from 'react-icons/fi';
import { getFinance, createFinance, deleteFinance } from '@/api/finance';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from 'react-hot-toast';

const INPUT = "w-full bg-[var(--acit-bg)] border border-[var(--acit-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-acit-teal";

export function Finance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', amount: '', type: 'income', date: '', description: '' });

  const fetchRecords = () => {
    setLoading(true);
    getFinance()
      .then(setRecords)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRecords(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await createFinance({ ...form, amount: Number(form.amount) });
      toast.success('Record added');
      setShowForm(false);
      setForm({ title: '', amount: '', type: 'income', date: '', description: '' });
      fetchRecords();
    } catch { toast.error('Failed to add'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete record?')) return;
    await deleteFinance(id);
    toast.success('Deleted');
    fetchRecords();
  };

  const totalIncome = records.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0);
  const totalExpense = records.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="max-w-5xl mx-auto px-6 py-20">
      <div className="flex justify-between items-center mb-8">
        <div>
          <p className="font-mono text-sm tracking-widest text-acit-teal mb-2">// club finance</p>
          <h1 className="text-4xl font-heading font-bold">Finance Dashboard</h1>
        </div>
        <Button variant="primary" onClick={() => setShowForm(!showForm)}>
          <FiPlus /> {showForm ? 'Close' : 'Add Record'}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold text-emerald-400 flex items-center gap-1"><FiTrendingUp /> Income</span>
          </div>
          <p className="text-2xl font-heading font-bold">Rs. {totalIncome.toLocaleString()}</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold text-red-400 flex items-center gap-1"><FiTrendingDown /> Expense</span>
          </div>
          <p className="text-2xl font-heading font-bold">Rs. {totalExpense.toLocaleString()}</p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-bold text-acit-teal flex items-center gap-1"><FiDollarSign /> Balance</span>
          </div>
          <p className="text-2xl font-heading font-bold text-acit-teal">Rs. {balance.toLocaleString()}</p>
        </Card>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-6 rounded-2xl border border-[var(--acit-border)] bg-[var(--acit-surface)]">
          <form onSubmit={handleSave} className="grid md:grid-cols-2 gap-4">
            <input placeholder="Title" value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} className={INPUT} required />
            <input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))} className={INPUT} required />
            <select value={form.type} onChange={(e) => setForm(f => ({ ...f, type: e.target.value }))} className={INPUT}>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <input type="date" value={form.date} onChange={(e) => setForm(f => ({ ...f, date: e.target.value }))} className={INPUT} required />
            <textarea placeholder="Description (optional)" value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} className={INPUT + " md:col-span-2"} rows={2} />
            <Button type="submit" variant="primary" className="md:col-span-2">Save Record</Button>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="flex justify-center py-10"><FiLoader className="animate-spin text-acit-teal" size={28} /></div>
      ) : records.length === 0 ? (
        <div className="text-center py-20 text-[var(--acit-muted)]">No financial records yet.</div>
      ) : (
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[var(--acit-bg)] border-b border-[var(--acit-border)]">
              <tr className="text-left text-xs uppercase text-[var(--acit-muted)]">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id} className="border-b border-[var(--acit-border)]/50 hover:bg-[var(--acit-bg)]/50">
                  <td className="px-4 py-3 text-[var(--acit-muted)]">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.title}</p>
                    {r.description && <p className="text-xs text-[var(--acit-muted)]">{r.description}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${r.type === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                      {r.type}
                    </span>
                  </td>
                  <td className={`px-4 py-3 text-right font-mono font-bold ${r.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {r.type === 'income' ? '+' : '-'} Rs. {r.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => handleDelete(r._id)} className="p-1.5 text-red-400 hover:bg-red-500/10 rounded">
                      <FiTrash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}