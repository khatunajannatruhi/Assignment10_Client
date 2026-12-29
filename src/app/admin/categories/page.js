'use client';
import { useEffect, useState, useCallback } from 'react';
import { PlusCircle, Pencil, Trash2, Power, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { FALLBACK_CATEGORY_IMAGE } from '@/lib/constants';
import { formatCurrency, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const EMPTY_FORM = {
  name: '',
  description: '',
  image: '',
  acceptedExamples: '',
  pricePerKg: '',
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/categories');
      setCategories(data?.categories || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load categories.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      acceptedExamples: (cat.acceptedExamples || []).join(', '),
      pricePerKg: String(cat.pricePerKg),
      isActive: Boolean(cat.isActive),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        acceptedExamples: form.acceptedExamples,
        pricePerKg: Number(form.pricePerKg),
        isActive: form.isActive,
      };
      if (editingId) {
        await api.patch(`/admin/categories/${editingId}`, payload);
        toast.success('Waste category updated.');
      } else {
        await api.post('/admin/categories', payload);
        toast.success('Waste category created.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save category.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (cat) => {
    try {
      await api.patch(`/admin/categories/${cat._id}`, { isActive: !cat.isActive });
      toast.success(cat.isActive ? 'Category deactivated.' : 'Category activated.');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Update failed.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const { data } = await api.delete(`/admin/categories/${deleting._id}`);
      toast.success(data?.message || 'Category removed.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Delete failed.'));
    }
  };

  if (loading) return <PageLoader label="Loading waste categories..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Manage Waste Categories</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Categories managed here power public Services, Waste Categories, and Customer Pickup Requests.
          </p>
        </div>
        <Button onClick={openCreate}>
          <PlusCircle className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Price / kg</TableHead>
              <TableHead>Examples</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat) => (
              <TableRow key={cat._id}>
                <TableCell>
                  <div className="flex items-center gap-3 min-w-[220px]">
                    <img
                      src={cat.image || FALLBACK_CATEGORY_IMAGE}
                      alt={cat.name}
                      className="h-12 w-16 rounded-lg object-cover border border-border shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-foreground">{cat.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1 max-w-[260px]">{cat.description}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-semibold text-primary whitespace-nowrap">
                  {formatCurrency(cat.pricePerKg)}/kg
                </TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-[220px] truncate">
                  {(cat.acceptedExamples || []).join(', ')}
                </TableCell>
                <TableCell>
                  <Badge variant={cat.isActive ? 'success' : 'secondary'}>
                    {cat.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button size="icon" variant="ghost" onClick={() => toggleActive(cat)} title="Toggle Active">
                      <Power className={`h-4 w-4 ${cat.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => openEdit(cat)} title="Edit">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(cat)} title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Waste Category' : 'Create Waste Category'}</DialogTitle>
            <DialogDescription>Set pricing per kilogram, accepted waste examples, and status.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Category Name *</Label>
                <Input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Price per KG (USD) *</Label>
                <Input type="number" step="0.01" min="0.05" required value={form.pricePerKg} onChange={(e) => setForm((p) => ({ ...p, pricePerKg: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Description *</Label>
              <Textarea required value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Accepted Waste Examples (comma separated)</Label>
              <Input value={form.acceptedExamples} onChange={(e) => setForm((p) => ({ ...p, acceptedExamples: e.target.value }))} placeholder="PET Bottles, HDPE Jugs, Plastic Film" />
            </div>
            <div className="space-y-1.5">
              <Label>Category Image (Upload or URL) *</Label>
              <ImageUploader value={form.image} onChange={(url) => setForm((p) => ({ ...p, image: url }))} folder="ecosort/categories" label="Upload category image" />
              <Input required value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} placeholder="https://..." className="text-xs" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Category'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Category?</DialogTitle>
            <DialogDescription>
              If <strong>{deleting?.name}</strong> has existing collection requests, it will be safely deactivated instead of deleted to preserve historical data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
