import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiExternalLink, FiImage, FiVideo, FiTrash2 } from "react-icons/fi"; // Added FiTrash2

const EASE = [0.22, 1, 0.36, 1];

// Added onDelete to the Tile props
function Tile({ item, onClick, index, onDelete }) {
  const aspectClass = index % 5 === 0 ? "aspect-[4/5]" : index % 3 === 0 ? "aspect-square" : "aspect-[4/3]";

  const handleDelete = (e) => {
    e.stopPropagation(); // Prevents the preview modal from opening when you click delete
    if (window.confirm("Are you sure you want to delete this image?")) {
      onDelete(item._id); // Sends the ID to the parent component
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: EASE, delay: (index % 3) * 0.05 }}
      className={`group relative overflow-hidden rounded-xl border border-[var(--acit-border)] bg-[var(--acit-surface)] ${aspectClass} cursor-pointer`}
      onClick={() => onClick(item)}
    >
      <img
        src={item.coverImage}
        alt={item.title || "Gallery item"}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        loading="lazy"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        {item.title && (
          <h3 className="text-white font-heading font-bold text-sm md:text-base translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            {item.title}
          </h3>
        )}
        {item.caption && (
          <p className="text-white/70 text-xs mt-1 line-clamp-2 translate-y-2 group-hover:translate-y-0 transition-transform duration-300 delay-75">
            {item.caption}
          </p>
        )}
      </div>

      {/* Delete Button (Top Right) */}
      {onDelete && (
        <button
          onClick={handleDelete}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-red-500/80 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 z-10"
          title="Delete"
        >
          <FiTrash2 size={14} />
        </button>
      )}

      <div className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 transition-opacity">
        <FiExternalLink size={12} />
      </div>

      {item.mediaType === "video" && (
        <div className="absolute bottom-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-acit-orange text-white">
          <FiVideo size={12} />
        </div>
      )}
    </motion.div>
  );
}

function Preview({ item, onClose }) {
  if (!item) return null;

  const handleOpen = () => {
    if (item.driveLink) {
      window.open(item.driveLink, "_blank", "noopener,noreferrer");
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative max-w-4xl w-full"
          >
            <button
              onClick={onClose}
              className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white transition-colors"
            >
              <FiX size={24} />
            </button>
            <img
              src={item.coverImage}
              alt={item.title || "Gallery item"}
              className="w-full max-h-[70vh] object-contain rounded-xl"
            />
            <div className="mt-4 text-center">
              {item.title && <h3 className="font-heading font-bold text-xl text-white">{item.title}</h3>}
              {item.caption && <p className="text-white/70 text-sm mt-1 max-w-lg mx-auto">{item.caption}</p>}
              {item.driveLink && (
                <button
                  onClick={handleOpen}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-acit-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-acit-teal/90 transition-colors"
                >
                  <FiExternalLink /> Open full gallery on Drive
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function GalleryGrid({ items = [], emptyMessage = "No photos yet. Check back soon.", onDelete }) {
  const [selected, setSelected] = useState(null);

  if (!items.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-[var(--acit-muted)] border border-dashed border-[var(--acit-border)] rounded-xl">
        <FiImage size={48} className="mb-4 opacity-30" />
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <>
      <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [&>*]:mb-4">
        {items.map((item, i) => (
          <Tile key={item._id} item={item} index={i} onClick={setSelected} onDelete={onDelete} />
        ))}
      </div>
      <Preview item={selected} onClose={() => setSelected(null)} />
    </>
  );
}