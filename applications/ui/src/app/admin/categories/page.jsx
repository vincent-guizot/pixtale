'use client';

import { useState } from 'react';
import { FolderPlus, Pencil, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '@/hooks/useCategories';

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name || '');
    setDescription(cat.description || '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;

    const payload = {
      name: cleanName,
      description: description.trim() || null,
    };

    if (editingId) {
      updateCategory.mutate(
        { id: editingId, payload },
        { onSuccess: () => resetForm() }
      );
    } else {
      createCategory.mutate(payload, {
        onSuccess: () => resetForm(),
      });
    }
  };

  const handleDelete = (cat) => {
    if (confirm(`Hapus kategori "${cat.name}"? Kategori yang masih memiliki post tidak dapat dihapus.`)) {
      deleteCategory.mutate(cat.id, {
        onSuccess: () => {
          if (editingId === cat.id) resetForm();
        },
      });
    }
  };

  const isSubmitting = createCategory.isPending || updateCategory.isPending;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Form Create / Edit */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FolderPlus className="h-4 w-4 text-[var(--color-orange)]" />
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-slate-400 hover:text-slate-700 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Batal</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="category-name" className="text-xs">
              Nama Kategori <span className="text-red-500">*</span>
            </Label>
            <Input
              id="category-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Street Photography"
              required
              maxLength={100}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category-description" className="text-xs">
              Deskripsi (Opsional)
            </Label>
            <Textarea
              id="category-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Penjelasan singkat tentang topik kategori ini..."
              rows={3}
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" className="flex-1 text-xs" disabled={isSubmitting || !name.trim()}>
              {isSubmitting
                ? 'Menyimpan...'
                : editingId
                  ? 'Simpan Perubahan'
                  : 'Tambah Kategori'}
            </Button>
            {editingId && (
              <Button type="button" variant="outline" size="sm" onClick={resetForm}>
                Batal
              </Button>
            )}
          </div>
        </form>
      </section>

      {/* Categories Table */}
      <section className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Daftar Kategori Konten</h2>
            <p className="text-[11px] text-slate-400">
              Total {categories.length} kategori aktif untuk pilihan unggah post Member
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            Belum ada kategori. Silakan buat kategori pertama melalui formulir di samping.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 w-16">ID</th>
                  <th className="px-5 py-3">Nama Kategori</th>
                  <th className="px-5 py-3">Deskripsi</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      editingId === cat.id ? 'bg-amber-50/40' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5 font-mono text-slate-400">#{cat.id}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{cat.name}</td>
                    <td className="px-5 py-3.5 text-slate-500 max-w-md">
                      {cat.description || <span className="text-slate-300 italic">—</span>}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => startEdit(cat)}
                          className="h-8 px-2.5 text-xs gap-1"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={deleteCategory.isPending}
                          onClick={() => handleDelete(cat)}
                          className="h-8 px-2.5 text-xs gap-1 text-red-600 border-red-100 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
