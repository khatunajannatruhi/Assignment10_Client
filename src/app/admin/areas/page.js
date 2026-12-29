'use client';
import { useEffect, useState, useCallback } from 'react';
import { PlusCircle, Pencil, Power, Trash2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';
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

export default function AdminAreasPage() {
  const [areas, setAreas] = useState([]);
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [areaModal, setAreaModal] = useState(false);
  const [editingAreaId, setEditingAreaId] = useState(null);
  const [areaForm, setAreaForm] = useState({ areaName: '', city: '', description: '' });
  const [savingArea, setSavingArea] = useState(false);

  const [centerModal, setCenterModal] = useState(false);
  const [centerForm, setCenterForm] = useState({ name: '', location: '', acceptedTypes: '' });
  const [savingCenter, setSavingCenter] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, cRes] = await Promise.all([api.get('/admin/areas'), api.get('/admin/centers')]);
      setAreas(aRes.data?.areas || []);
      setCenters(cRes.data?.centers || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load areas or centers.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveArea = async (e) => {
    e.preventDefault();
    setSavingArea(true);
    try {
      if (editingAreaId) {
        await api.patch(`/admin/areas/${editingAreaId}`, areaForm);
        toast.success('Service area updated.');
      } else {
        await api.post('/admin/areas', areaForm);
        toast.success('Service area created.');
      }
      setAreaModal(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save area.'));
    } finally {
      setSavingArea(false);
    }
  };

  const handleSaveCenter = async (e) => {
    e.preventDefault();
    setSavingCenter(true);
    try {
      await api.post('/admin/centers', centerForm);
      toast.success('Recycling center created.');
      setCenterModal(false);
      setCenterForm({ name: '', location: '', acceptedTypes: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create recycling center.'));
    } finally {
      setSavingCenter(false);
    }
  };

  if (loading) return <PageLoader label="Loading collection areas and recycling centers..." />;

  return (
    <div className="space-y-10">
      {/* Collection Areas */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">Collection Areas &amp; Centers</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Only active areas appear in the Customer Request Pickup workflow.
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingAreaId(null);
              setAreaForm({ areaName: '', city: '', description: '' });
              setAreaModal(true);
            }}
          >
            <PlusCircle className="h-4 w-4" /> Add Area
          </Button>
        </div>

        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Area</TableHead>
                <TableHead>City / District</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {areas.map((a) => (
                <TableRow key={a._id}>
                  <TableCell className="font-semibold">{a.areaName}</TableCell>
                  <TableCell>{a.city}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{a.description}</TableCell>
                  <TableCell>
                    <Badge variant={a.isActive ? 'success' : 'secondary'}>
                      {a.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={async () => {
                          await api.patch(`/admin/areas/${a._id}`, { isActive: !a.isActive });
                          toast.success('Area status updated.');
                          load();
                        }}
                      >
                        <Power className={`h-4 w-4 ${a.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          setEditingAreaId(a._id);
                          setAreaForm({ areaName: a.areaName, city: a.city, description: a.description || '' });
                          setAreaModal(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-red-600 hover:bg-red-50"
                        onClick={async () => {
                          const { data } = await api.delete(`/admin/areas/${a._id}`);
                          toast.success(data?.message || 'Done.');
                          load();
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      {/* Recycling Centers */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Recycling Centers</h2>
          <Button variant="outline" onClick={() => setCenterModal(true)}>
            <PlusCircle className="h-4 w-4" /> Add Center
          </Button>
        </div>
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Center Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Accepted Waste Types</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Toggle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {centers.map((c) => (
                <TableRow key={c._id}>
                  <TableCell className="font-semibold">{c.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{c.location}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{(c.acceptedTypes || []).join(', ')}</TableCell>
                  <TableCell>
                    <Badge variant={c.isActive ? 'success' : 'secondary'}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={async () => {
                        await api.patch(`/admin/centers/${c._id}`, { isActive: !c.isActive });
                        toast.success('Center status updated.');
                        load();
                      }}
                    >
                      <Power className={`h-4 w-4 ${c.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      {/* Area Modal */}
      <Dialog open={areaModal} onOpenChange={setAreaModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAreaId ? 'Edit Service Area' : 'Create Service Area'}</DialogTitle>
            <DialogDescription>Configure active collection zones.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveArea} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Area Name *</Label>
              <Input required value={areaForm.areaName} onChange={(e) => setAreaForm((p) => ({ ...p, areaName: e.target.value }))} placeholder="Gulshan 2" />
            </div>
            <div className="space-y-1.5">
              <Label>City / District *</Label>
              <Input required value={areaForm.city} onChange={(e) => setAreaForm((p) => ({ ...p, city: e.target.value }))} placeholder="Dhaka" />
            </div>
            <div className="space-y-1.5">
              <Label>Short Description</Label>
              <Input value={areaForm.description} onChange={(e) => setAreaForm((p) => ({ ...p, description: e.target.value }))} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAreaModal(false)}>Cancel</Button>
              <Button type="submit" disabled={savingArea}>
                {savingArea ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Area'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Center Modal */}
      <Dialog open={centerModal} onOpenChange={setCenterModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Recycling Center</DialogTitle>
            <DialogDescription>Operators can assign processed waste batches to active centers.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveCenter} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Center Name *</Label>
              <Input required value={centerForm.name} onChange={(e) => setCenterForm((p) => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Location *</Label>
              <Input required value={centerForm.location} onChange={(e) => setCenterForm((p) => ({ ...p, location: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Accepted Types (comma separated)</Label>
              <Input value={centerForm.acceptedTypes} onChange={(e) => setCenterForm((p) => ({ ...p, acceptedTypes: e.target.value }))} placeholder="Plastic, Paper" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCenterModal(false)}>Cancel</Button>
              <Button type="submit" disabled={savingCenter}>
                {savingCenter ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Center'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
