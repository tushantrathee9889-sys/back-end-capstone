import { useEffect, useState } from 'react';
import { Trash2, Pencil } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories || []);
    } catch {
      showToast('Failed to load categories', 'error');
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, { name, description });
        showToast('Category updated');
      } else {
        await api.post('/categories', { name, description });
        showToast('Category created');
      }
      setName('');
      setDescription('');
      setEditingId(null);
      await loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/categories/${deleteTarget._id}`);
      showToast('Category deleted');
      await loadCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Categories</h1>

      <form onSubmit={handleSubmit} className="card grid gap-3 p-5 sm:grid-cols-3">
        <input required placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
        <input placeholder="Short Description" value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" />
        <div className="flex gap-2">
          <button type="submit" className="btn-primary flex-1">{editingId ? 'Update' : 'Add Category'}</button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setName(''); setDescription(''); }} className="btn-secondary">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        {categories.map((cat) => (
          <div key={cat._id} className="card flex items-start justify-between p-4">
            <div>
              <p className="font-bold text-slate-900">{cat.name}</p>
              <p className="text-xs text-slate-400">/{cat.slug}</p>
              <p className="mt-1 text-xs text-slate-600">{cat.description}</p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => { setEditingId(cat._id); setName(cat.name); setDescription(cat.description || ''); }}
                className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(cat)}
                className="rounded p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete category?"
        message={`Delete "${deleteTarget?.name}"? Categories with existing products cannot be deleted.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
