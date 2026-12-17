import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export function RegistrationPopup() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex justify-center items-start bg-black/80 backdrop-blur-sm overflow-hidden"
          onClick={() => setIsOpen(false)}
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
              <div className="w-[2px] h-[28vh] bg-gradient-to-b from-white/70 via-slate-300 to-teal-300 shadow-[0_0_10px_rgba(45,212,191,0.6)]" />

              <div className="relative -mt-1 w-6 h-6 rounded-full bg-white border-4 border-teal-500 shadow-lg flex items-center justify-center z-20">
                <div className="w-2 h-2 rounded-full bg-slate-900" />
              </div>

              <div className="relative -mt-3">
                <div className="absolute -inset-8 rounded-full border border-teal-500/20 pointer-events-none" />
                <div className="absolute -inset-16 rounded-full border border-teal-500/10 pointer-events-none" />
                <div className="absolute -inset-24 rounded-full border border-orange-500/10 pointer-events-none" />

                <div className="relative w-[320px] sm:w-[380px] rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.85)] border-2 border-teal-400/50 bg-[#0a192f]">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="absolute top-3 right-3 z-30 p-2 bg-black/70 hover:bg-orange-500 text-white rounded-full transition-colors backdrop-blur-md border border-white/20"
                    aria-label="Close registration popup"
                  >
                    <X size={20} />
                  </button>

                  <img
                    src="/src/assets/acit-registration-poster.jpg"
                    alt="ACIT Membership Registration Open"
                    className="w-full h-auto object-cover block"
                    onError={(e) => {
                      e.currentTarget.src =
                        "https://placehold.co/600x800/0a192f/2dd4bf?text=ACIT+Registration+Open";
                    }}
                  />

                  <div className="absolute bottom-0 left-0 w-full h-1.5 bg-gradient-to-r from-teal-500 via-orange-500 to-teal-500" />
                </div>
              </div>

              <p className="mt-5 text-xs font-mono tracking-[0.25em] text-teal-300 uppercase">
                Registration Open
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}