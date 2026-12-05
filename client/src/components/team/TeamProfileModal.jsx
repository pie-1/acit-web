import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiInstagram, FiFacebook, FiLinkedin, FiTwitter } from 'react-icons/fi';
import { FaTiktok } from 'react-icons/fa';

const EASE = [0.22, 1, 0.36, 1];

export function TeamProfileModal({ member, isOpen, onClose }) {
  if (!member) return null;

  const socials = [
    { icon: FiInstagram, href: member.socials?.instagram, label: 'Instagram' },
    { icon: FiFacebook, href: member.socials?.facebook, label: 'Facebook' },
    { icon: FiLinkedin, href: member.socials?.linkedin, label: 'LinkedIn' },
    { icon: FaTiktok, href: member.socials?.tiktok, label: 'TikTok' },
  ].filter((s) => s.href);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="relative w-full max-w-2xl bg-[var(--acit-surface)] rounded-3xl border border-[var(--acit-border)] shadow-2xl overflow-hidden"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-black/40 text-white hover:bg-black/60 transition-colors"
            >
              <FiX size={20} />
            </button>

            <div className="grid md:grid-cols-[280px_1fr]">
              <div className="relative aspect-[3/4] md:aspect-auto bg-[var(--acit-bg)]">
                <img
                  src={member.imageUrl}
                  alt={member.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent md:bg-gradient-to-r" />
              </div>

              <div className="p-6 md:p-8 flex flex-col">
                <div className="mb-4">
                  <p className="font-mono text-xs uppercase tracking-widest text-acit-teal mb-1">
                    {member.type === 'current' ? 'Current Member' : 'Alumni'}
                  </p>
                  <h2 className="font-heading text-3xl font-bold leading-tight mb-1">
                    {member.name}
                  </h2>
                  <p className="text-acit-orange font-medium">{member.position}</p>
                  {member.semester && (
                    <p className="text-xs text-[var(--acit-muted)] mt-1">{member.semester}</p>
                  )}
                </div>

                {member.description && (
                  <div className="mb-6">
                    <p className="text-sm text-[var(--acit-muted)] leading-relaxed">
                      {member.description}
                    </p>
                  </div>
                )}

                {socials.length > 0 && (
                  <div className="mt-auto pt-4 border-t border-[var(--acit-border)]">
                    <p className="text-xs uppercase font-bold text-[var(--acit-muted)] mb-3">
                      Connect
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {socials.map(({ icon: Icon, href, label }) => (
                        <a
                          key={label}
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--acit-bg)] border border-[var(--acit-border)] text-sm text-[var(--acit-text)] hover:border-acit-teal hover:text-acit-teal transition-colors"
                        >
                          <Icon size={14} /> {label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}