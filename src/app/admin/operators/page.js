'use client';
import { useEffect, useState, useCallback } from 'react';
import { UserPlus, Search, Power, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage, getInitials } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/operators', {
        params: { search: search.trim() || undefined },
      });
      setOperators(data?.operators || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load operators.'));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/admin/operators', form);
      toast.success('Operator account created! They can log in immediately.');
      setCreateOpen(false);
      setForm({ name: '', email: '', phone: '', password: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not create operator.'));
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (op) => {
    try {
      await api.patch(`/admin/operators/${op.id}`, { isActive: !op.isActive });
      toast.success(op.isActive ? 'Operator deactivated.' : 'Operator activated.');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Update failed.'));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const { data } = await api.delete(`/admin/operators/${deleting.id}`);
      toast.success(data?.message || 'Done.');
      setDeleting(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to remove operator.'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Manage Operators</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Only Administrators can create field Operator accounts and review their collection metrics.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <UserPlus className="h-4 w-4" /> Create Operator
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search operator name, email, or phone..."
          className="pl-10"
        />
      </div>

      {loading ? (
        <PageLoader label="Loading operators..." />
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Operator</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Assigned / Completed</TableHead>
                <TableHead>Collected (kg)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {operators.map((op) => (
                <TableRow key={op.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest-100 text-xs font-bold text-forest-800">
                        {getInitials(op.name)}
                      </span>
                      <div>
                        <p className="font-semibold">{op.name}</p>
                        <p className="text-xs text-muted-foreground">{op.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{op.phone || '—'}</TableCell>
                  <TableCell className="text-sm font-medium">
                    {op.stats?.totalAssigned ?? 0} assigned / {op.stats?.completed ?? 0} done
                  </TableCell>
                  <TableCell className="font-semibold text-primary">{op.stats?.totalCollectedKg ?? 0} kg</TableCell>
                  <TableCell>
                    <Badge variant={op.isActive ? 'success' : 'secondary'}>
                      {op.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => toggleActive(op)} title="Toggle Active">
                        <Power className={`h-4 w-4 ${op.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                      </Button>
                      <Button size="icon" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setDeleting(op)} title="Delete / Deactivate">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Create Operator Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Operator</DialogTitle>
            <DialogDescription>Provide credentials so the operator can sign in and manage assigned pickups.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input required value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Rafiq Hasan" />
            </div>
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" required value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} placeholder="operator@ecosort.com" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone Number *</Label>
              <Input required value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} placeholder="+880 17XX-XXXXXX" />
            </div>
            <div className="space-y-1.5">
              <Label>Temporary Password (min 6 chars) *</Label>
              <Input type="password" minLength={6} required value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={creating}>
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Operator'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Operator?</DialogTitle>
            <DialogDescription>
              If <strong>{deleting?.name}</strong> has assigned collection requests, the account will be safely deactivated rather than deleted.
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
