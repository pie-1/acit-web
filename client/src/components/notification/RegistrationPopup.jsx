import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, MapPin, Clock } from "lucide-react";

const EVENT = {
  title: "ACIT Farewell & Orientation",
  date: "9 January",
  time: "TBA",
  venue: "ACME Engineering College",
  ctaText: "Please Visit",
  ctaLink: "https://forms.gle/your-link-here", 
  badge: "Registration Open",
};

const SHOW_ONCE_PER_SESSION = true;
const STORAGE_KEY = "acit_registration_popup_seen";

export function RegistrationPopup() {
  const [isOpen, setIsOpen] = useState(false);

  // Open after a short delay, but skip if already seen this session
  useEffect(() => {
    if (SHOW_ONCE_PER_SESSION && sessionStorage.getItem(STORAGE_KEY)) return;
    const timer = setTimeout(() => setIsOpen(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    if (SHOW_ONCE_PER_SESSION) sessionStorage.setItem(STORAGE_KEY, "1");
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex justify-center items-start bg-black/80 backdrop-blur-sm overflow-hidden"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label="ACIT event registration"
        >
          <motion.div
            initial={{ y: -800 }}
            animate={{ y: 0 }}
            exit={{ y: -800, opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 14 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex flex-col items-center"
          >
            <motion.div
              animate={{ rotate: [-2, 2, -2] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              style={{ originX: "50%", originY: "0%" }}
              className="relative flex flex-col items-center"
            >
              {/* Hanging wire */}
              <div className="w-[2px] h-[22vh] bg-gradient-to-b from-white/70 via-slate-300 to-teal-300 shadow-[0_0_10px_rgba(45,212,191,0.6)]" />

              {/* Knot / pin */}
              <div className="relative -mt-1 w-6 h-6 rounded-full bg-white border-4 border-teal-500 shadow-lg flex items-center justify-center z-20">
                <div className="w-2 h-2 rounded-full bg-slate-900" />
              </div>

              {/* Card */}
              <div className="relative -mt-3">
                {/* Decorative rings */}
                <div className="absolute -inset-8 rounded-full border border-teal-500/20 pointer-events-none" />
                <div className="absolute -inset-16 rounded-full border border-teal-500/10 pointer-events-none" />
                <div className="absolute -inset-24 rounded-full border border-orange-500/10 pointer-events-none" />

                <div className="relative w-[320px] sm:w-[380px] rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.85)] border-2 border-teal-400/50 bg-[#0a192f]">
                  <button
                    onClick={close}
                    className="absolute top-3 right-3 z-30 p-2 bg-black/70 hover:bg-orange-500 text-white rounded-full transition-colors backdrop-blur-md border border-white/20"
                    aria-label="Close registration popup"
                  >
                    <X size={20} />
                  </button>

                  {/* Top accent */}
                  <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-orange-500 to-teal-500" />

                  {/* Content */}
                  <div className="p-6 sm:p-7 flex flex-col gap-4">
                    {/* Badge */}
                    <div className="flex justify-center">
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-400/40 text-teal-300 text-[11px] font-mono tracking-[0.2em] uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                        {EVENT.badge}
                      </span>
                    </div>

                    {/* Brackets + Title */}
                    <div className="text-center">
                      <p className="text-teal-400 font-mono text-xs tracking-[0.3em] mb-1">
                        &lt; EVENT /&gt;
                      </p>
                      <h2 className="text-white text-2xl sm:text-3xl font-semibold leading-tight">
                        {EVENT.title}
                      </h2>
                    </div>

                    {/* Details */}
                    <div className="mt-1 space-y-3 text-sm">
                      <div className="flex items-center gap-3 text-slate-200">
                        <Calendar size={18} className="text-orange-400 shrink-0" />
                        <span className="font-mono">{EVENT.date}</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-200">
                        <Clock size={18} className="text-orange-400 shrink-0" />
                        <span className="font-mono">{EVENT.time}</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-200">
                        <MapPin size={18} className="text-orange-400 shrink-0" />
                        <span className="font-mono">{EVENT.venue}</span>
                      </div>
                    </div>

                    {/* CTA */}
                    <a
                      href={EVENT.ctaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 w-full text-center rounded-xl bg-gradient-to-r from-teal-500 to-teal-400 hover:from-orange-500 hover:to-orange-400 text-slate-900 font-semibold py-3 tracking-wide transition-colors shadow-lg shadow-teal-500/20"
                    >
                      {EVENT.ctaText}
                    </a>

                    <p className="text-center text-[11px] text-slate-400 font-mono">
                      Open to all ACME students
                    </p>
                  </div>

                  {/* Bottom accent */}
                  <div className="h-1.5 w-full bg-gradient-to-r from-teal-500 via-orange-500 to-teal-500" />
                </div>
              </div>

              <p className="mt-5 text-xs font-mono tracking-[0.25em] text-teal-300 uppercase">
                {EVENT.badge}
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}