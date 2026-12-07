import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { FaInstagram, FaFacebook, FaLinkedin, FaTiktok } from 'react-icons/fa';

const EASE = [0.22, 1, 0.36, 1];

export function TeamCard({ member, index = 0, onClick }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 20 });
  const sy = useSpring(y, { stiffness: 200, damping: 20 });
  const rotateX = useTransform(sy, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(sx, [-0.5, 0.5], [-10, 10]);

  const onMouseMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onMouseLeave = () => { x.set(0); y.set(0); };

  const socials = [
    { icon: FaInstagram, href: member.socials?.instagram },
    { icon: FaFacebook, href: member.socials?.facebook },
    { icon: FaLinkedin, href: member.socials?.linkedin },
    { icon: FaTiktok, href: member.socials?.tiktok },
  ].filter((s) => s.href);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: EASE, delay: index * 0.06 }}
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={(e) => {
        if (e.target.closest('a') || e.target.closest('button')) return;
        onClick?.(member);
      }}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
      className="group relative flex flex-col items-center rounded-3xl border border-[var(--acit-border)] bg-[var(--acit-surface)] p-6 pb-8 text-center transition-all duration-500 hover:border-acit-teal/50 hover:shadow-xl [perspective:1000px] cursor-pointer"
    >
      <div className="relative mt-2 mb-5">
        <div className="absolute -inset-2 rounded-full bg-acit-teal/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-[var(--acit-bg)] shadow-lg ring-1 ring-acit-teal/30">
          <img
            src={member.imageUrl}
            alt={member.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
        </div>
      </div>

      <h3 className="font-heading text-lg font-bold leading-tight">{member.name}</h3>
      <p className="text-xs font-mono uppercase tracking-widest text-acit-teal mt-1">{member.position}</p>
      
      {member.description && (
        <p className="mt-3 text-xs text-[var(--acit-muted)] line-clamp-3 max-w-[200px]">{member.description}</p>
      )}

      {socials.length > 0 && (
        <div className="mt-5 flex gap-3">
          {socials.map(({ icon: Icon, href }, i) => (
            <a
              key={i}
              href={href}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="grid h-8 w-8 place-items-center rounded-full bg-[var(--acit-bg)] text-[var(--acit-muted)] hover:bg-acit-teal hover:text-white transition-colors"
            >
              <Icon size={12} />
            </a>
          ))}
        </div>
      )}
    </motion.div>
  );
}