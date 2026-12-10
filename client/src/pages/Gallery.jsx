import { useEffect, useState } from "react";
import { FiPlus, FiLoader, FiEdit2, FiTrash2 } from "react-icons/fi";
import { getGalleryItems, createGalleryItem, deleteGalleryItem } from "@/api/gallery";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { Button } from "@/components/ui/Button";
import { AdminModal } from "@/components/admin/AdminModal";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-hot-toast";

export function Gallery() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const canEdit = ["admin", "member", "president", "event_lead"].includes(user?.role);

  const fetchItems = () => {
    setLoading(true);
    getGalleryItems()
      .then(setItems)
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const handleSave = async (data) => {
    try {
      await createGalleryItem(data);
      toast.success("Added to gallery");
      setIsModalOpen(false);
      setEditing(null);
      fetchItems();
    } catch {
      toast.error("Failed to add");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await deleteGalleryItem(id);
      toast.success("Deleted successfully");
      fetchItems();
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="flex justify-between items-start mb-10 flex-wrap gap-4">
        <div>
          <p className="font-mono text-sm tracking-widest text-acit-teal mb-2">// event memories</p>
          <h1 className="text-4xl md:text-5xl font-heading font-bold">Gallery</h1>
          <p className="text-[var(--acit-muted)] mt-2 max-w-lg">Photos and highlights from ACIT events. Click any tile to open the full album.</p>
        </div>
        {canEdit && (
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            <FiPlus /> Add Media
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><FiLoader className="animate-spin text-acit-teal" size={32} /></div>
      ) : (
        // Added onDelete here!
        <GalleryGrid 
          items={items} 
          onDelete={canEdit ? handleDelete : null} 
        />
      )}

      <AdminModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditing(null); }}
        type="gallery"
        initialData={editing}
        onSave={handleSave}
      />
    </div>
  );
}