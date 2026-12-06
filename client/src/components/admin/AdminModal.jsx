import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSave, FiImage, FiLoader } from 'react-icons/fi';
import { uploadImage } from '@/api/meeting';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/Button';

const INPUT = "w-full bg-[var(--acit-bg)] border border-[var(--acit-border)] rounded-lg px-3 py-2 text-sm text-[var(--acit-text)] focus:outline-none focus:border-acit-teal transition-colors";
const LABEL = "block text-xs font-bold text-[var(--acit-muted)] uppercase tracking-widest mb-1.5";

export function AdminModal({ isOpen, onClose, type, initialData, prefill, onSave }) {
  const [formData, setFormData] = useState({});
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData && initialData._id) {
      const { createdAt, updatedAt, __v, ...rest } = initialData;
      setFormData(rest);
    } else {
      setFormData({ ...getDefaults(type), ...(prefill || {}) });
    }
  }, [initialData, isOpen, type, prefill]);

  const getDefaults = (t) => {
    switch (t) {
      case 'event': return { type: 'Workshop', status: 'upcoming' };
      case 'team': return { type: 'current', hierarchyOrder: 100, semester: '', description: '', position: 'Executive Member' };
      case 'meeting': return { type: 'meeting_note', isPublic: true };
      case 'project': return { techStack: [] };
      case 'game': return { category: 'Party' };
      case 'gallery': return { mediaType: 'image' };
      default: return {};
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setFormData((f) => ({ ...f, imageUrl: url, coverImage: url }));
      toast.success('Uploaded');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    if (e?.preventDefault) e.preventDefault();
    const { _id, createdAt, updatedAt, __v, ...cleanData } = formData;
    if (typeof _id === 'string' && _id !== 'undefined') {
      cleanData._id = _id;
    }
    onSave(cleanData);
  };

  const renderImageUpload = (label = 'Image') => (
    <div>
      <label className={LABEL}>{label}</label>
      <div className="flex items-center gap-3">
        <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--acit-border)] bg-[var(--acit-bg)] cursor-pointer hover:border-acit-teal transition-colors text-sm">
          <FiImage size={16} />
          {uploading ? 'Uploading...' : (formData.imageUrl || formData.coverImage) ? 'Change image' : 'Upload image'}
          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
        </label>
        {(formData.imageUrl || formData.coverImage) && (
          <img 
            src={formData.imageUrl || formData.coverImage} 
            alt="Preview" 
            className="h-10 w-10 rounded-lg object-cover border border-[var(--acit-border)]" 
          />
        )}
      </div>
    </div>
  );

  const renderFields = () => {
    switch (type) {
      case 'event':
        return (
          <>
            <div>
              <label className={LABEL}>Title</label>
              <input name="title" value={formData.title || ''} onChange={handleChange} className={INPUT} required />
            </div>
            <div>
              <label className={LABEL}>Description</label>
              <textarea name="description" rows={3} value={formData.description || ''} onChange={handleChange} className={INPUT} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Date</label>
                <input type="date" name="date" value={formData.date?.split('T')[0] || ''} onChange={handleChange} className={INPUT} required />
              </div>
              <div>
                <label className={LABEL}>Time</label>
                <input name="time" placeholder="14:00" value={formData.time || ''} onChange={handleChange} className={INPUT} required />
              </div>
            </div>
            <div>
              <label className={LABEL}>Location</label>
              <input name="location" value={formData.location || ''} onChange={handleChange} className={INPUT} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Type</label>
                <select name="type" value={formData.type || 'Workshop'} onChange={handleChange} className={INPUT}>
                  <option>Workshop</option>
                  <option>Hackathon</option>
                  <option>Seminar</option>
                  <option>Meetup</option>
                </select>
              </div>
              <div>
                <label className={LABEL}>Status</label>
                <select name="status" value={formData.status || 'upcoming'} onChange={handleChange} className={INPUT}>
                  <option value="upcoming">Upcoming</option>
                  <option value="live">Live</option>
                  <option value="past">Past</option>
                </select>
              </div>
            </div>
            <div>
              <label className={LABEL}>Registration Link</label>
              <input name="registrationLink" value={formData.registrationLink || ''} onChange={handleChange} className={INPUT} placeholder="https://forms.gle/..." />
            </div>
          </>
        );

      case 'team':
        return (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Full Name</label>
                <input name="name" value={formData.name || ''} onChange={handleChange} className={INPUT} required />
              </div>
              <div>
                <label className={LABEL}>Position</label>
                <select name="position" value={formData.position || 'Executive Member'} onChange={handleChange} className={INPUT} required>
                  <option value="President">President</option>
                  <option value="Vice-President">Vice-President</option>
                  <option value="Secretary">Secretary</option>
                  <option value="Joint Secretary">Joint Secretary</option>
                  <option value="Treasurer">Treasurer</option>
                  <option value="Executive Member">Executive Member</option>
                  <option value="Research Lead">Research Lead</option>
                  <option value="Event Lead">Event Lead</option>
                  <option value="Marketing Lead">Marketing Lead</option>
                  <option value="Webmaster Lead">Webmaster Lead</option>
                  <option value="Finance Lead">Finance Lead</option>
                  <option value="Chair Member">Chair Member</option>
                  <option value="General Member">General Member</option>
                </select>
              </div>
            </div>
            {renderImageUpload('Profile Photo')}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Semester</label>
                <input name="semester" placeholder="5th Semester" value={formData.semester || ''} onChange={handleChange} className={INPUT} />
              </div>
              <div>
                <label className={LABEL}>Display Order</label>
                <input type="number" name="hierarchyOrder" value={formData.hierarchyOrder || 100} onChange={handleChange} className={INPUT} />
              </div>
            </div>
            <div>
              <label className={LABEL}>Short Bio</label>
              <textarea name="description" rows={2} value={formData.description || ''} onChange={handleChange} className={INPUT} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={LABEL}>Facebook</label><input value={formData.socials?.facebook || ''} onChange={(e) => setFormData(f => ({ ...f, socials: { ...f.socials, facebook: e.target.value } }))} className={INPUT} /></div>
              <div><label className={LABEL}>LinkedIn</label><input value={formData.socials?.linkedin || ''} onChange={(e) => setFormData(f => ({ ...f, socials: { ...f.socials, linkedin: e.target.value } }))} className={INPUT} /></div>
              <div><label className={LABEL}>Instagram</label><input value={formData.socials?.instagram || ''} onChange={(e) => setFormData(f => ({ ...f, socials: { ...f.socials, instagram: e.target.value } }))} className={INPUT} /></div>
              <div><label className={LABEL}>TikTok</label><input value={formData.socials?.tiktok || ''} onChange={(e) => setFormData(f => ({ ...f, socials: { ...f.socials, tiktok: e.target.value } }))} className={INPUT} /></div>
            </div>
            <div>
              <label className={LABEL}>Type</label>
              <select name="type" value={formData.type || 'current'} onChange={handleChange} className={INPUT}>
                <option value="current">Current</option>
                <option value="legacy">Legacy</option>
              </select>
            </div>
          </>
        );

      case 'meeting':
        return (
          <>
            <div>
              <label className={LABEL}>Title</label>
              <input name="title" value={formData.title || ''} onChange={handleChange} className={INPUT} required />
            </div>
            <div>
              <label className={LABEL}>Type</label>
              <select name="type" value={formData.type || 'meeting_note'} onChange={handleChange} className={INPUT}>
                <option value="meeting_note">Meeting Note</option>
                <option value="classroom_link">Classroom Link</option>
                <option value="schedule">Scheduled Meeting</option>
              </select>
            </div>
            {formData.type === 'classroom_link' ? (
              <div>
                <label className={LABEL}>URL</label>
                <input name="link" value={formData.link || ''} onChange={handleChange} className={INPUT} placeholder="https://classroom.google.com/..." required />
              </div>
            ) : (
              <div>
                <label className={LABEL}>Content</label>
                <textarea name="content" rows={4} value={formData.content || ''} onChange={handleChange} className={INPUT} required />
              </div>
            )}
            <div>
              <label className={LABEL}>Date</label>
              <input type="date" name="date" value={formData.date?.split('T')[0] || ''} onChange={handleChange} className={INPUT} required />
            </div>
          </>
        );

      case 'project':
        return (
          <>
            <div>
              <label className={LABEL}>Title</label>
              <input name="title" value={formData.title || ''} onChange={handleChange} className={INPUT} required />
            </div>
            <div>
              <label className={LABEL}>Description</label>
              <textarea name="description" rows={3} value={formData.description || ''} onChange={handleChange} className={INPUT} required />
            </div>
            {renderImageUpload('Thumbnail')}
            <div>
              <label className={LABEL}>Tech Stack</label>
              <input
                value={(formData.techStack || []).join(', ')}
                onChange={(e) => setFormData((f) => ({ ...f, techStack: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) }))}
                className={INPUT}
                placeholder="React, Node.js, MongoDB"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={LABEL}>GitHub</label><input name="githubLink" value={formData.githubLink || ''} onChange={handleChange} className={INPUT} /></div>
              <div><label className={LABEL}>Live URL</label><input name="liveLink" value={formData.liveLink || ''} onChange={handleChange} className={INPUT} /></div>
            </div>
            <div>
              <label className={LABEL}>Contributors</label>
              <input value={(formData.contributors || []).join(', ')} onChange={(e) => setFormData((f) => ({ ...f, contributors: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) }))} className={INPUT} />
            </div>
          </>
        );

      case 'game':
        return (
          <>
            <div>
              <label className={LABEL}>Game Name</label>
              <input name="name" value={formData.name || ''} onChange={handleChange} className={INPUT} required />
            </div>
            <div>
              <label className={LABEL}>Description</label>
              <textarea name="description" rows={2} value={formData.description || ''} onChange={handleChange} className={INPUT} required />
            </div>
            <div>
              <label className={LABEL}>Play URL</label>
              <input name="url" value={formData.url || ''} onChange={handleChange} className={INPUT} required placeholder="https://skribbl.io" />
            </div>
            {renderImageUpload('Cover')}
            <div>
              <label className={LABEL}>Category</label>
              <select name="category" value={formData.category || 'Party'} onChange={handleChange} className={INPUT}>
                <option>Party</option>
                <option>Strategy</option>
                <option>Coding</option>
                <option>Quiz</option>
                <option>Puzzle</option>
              </select>
            </div>
          </>
        );

      case 'meme':
        return (
          <>
            <div>
              <label className={LABEL}>Title</label>
              <input name="title" value={formData.title || ''} onChange={handleChange} className={INPUT} required />
            </div>
            {renderImageUpload('Meme Image')}
          </>
        );

      case 'gallery':
        return (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Title (optional)</label>
                <input name="title" value={formData.title || ''} onChange={handleChange} className={INPUT} />
              </div>
              <div>
                <label className={LABEL}>Media Type</label>
                <select name="mediaType" value={formData.mediaType || 'image'} onChange={handleChange} className={INPUT}>
                  <option value="image">Image Album</option>
                  <option value="video">Video</option>
                </select>
              </div>
            </div>
            <div>
              <label className={LABEL}>Caption (optional)</label>
              <textarea name="caption" rows={2} value={formData.caption || ''} onChange={handleChange} className={INPUT} />
            </div>
            {renderImageUpload('Cover Photo (Thumbnail)')}
            <div>
              <label className={LABEL}>Drive / Video Link</label>
              <input
                name="driveLink"
                value={formData.driveLink || ''}
                onChange={handleChange}
                className={INPUT}
                placeholder="https://drive.google.com/... or https://youtube.com/..."
                required
              />
              <p className="text-[11px] text-[var(--acit-muted)] mt-1">
                The full album or video link — opens in a new tab when clicked.
              </p>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-[var(--acit-surface)] rounded-2xl shadow-xl border border-[var(--acit-border)] max-h-[90vh] flex flex-col"
          >
            <div className="flex justify-between items-center p-5 border-b border-[var(--acit-border)] shrink-0">
              <h2 className="font-heading font-bold text-lg capitalize">
                {initialData?._id ? 'Edit' : 'Create'} {type}
              </h2>
              <button onClick={onClose} className="text-[var(--acit-muted)] hover:text-red-400 transition-colors">
                <FiX size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
              {renderFields()}
            </form>
            
            <div className="p-5 border-t border-[var(--acit-border)] flex justify-end gap-2 shrink-0">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                type="button" 
                variant="primary" 
                onClick={handleSubmit} 
                disabled={uploading} 
                className="gap-2"
              >
                {uploading ? <FiLoader className="animate-spin" /> : <FiSave />} Save
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}