'use client';
import { useState, useEffect } from 'react';
import { Save, Loader2, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { getErrorMessage, getInitials } from '@/lib/utils';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export function ProfileSettingsForm() {
  const { user, updateLocalUser } = useAuth();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    image: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        image: user.image || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', form);
      if (data?.user) updateLocalUser(data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">My Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">
          View and update your personal contact details and avatar.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4 border-b border-border/70 pb-5">
          {form.image ? (
            <img
              src={form.image}
              alt={form.name || 'User'}
              referrerPolicy="no-referrer"
              className="h-16 w-16 rounded-full object-cover ring-2 ring-forest-200"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-forest-100 text-xl font-bold text-forest-800">
              {getInitials(form.name || user?.name)}
            </div>
          )}
          <div>
            <CardTitle>{user?.name}</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
            <Badge variant="outline" className="mt-2 capitalize">
              <Shield className="h-3 w-3 text-primary" /> {user?.role}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email (Fixed)</Label>
                <Input id="email" value={user?.email || ''} disabled className="bg-muted/60" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+880 1XXX-XXXXXX"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  value={form.city}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  placeholder="e.g., Dhaka"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Street address"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Profile Photo (Optional)</Label>
              <ImageUploader
                value={form.image}
                onChange={(url) => setForm((p) => ({ ...p, image: url }))}
                folder="ecosort/profiles"
                label="Upload profile photo"
              />
              <Input
                value={form.image}
                onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="Or paste image URL (https://...)"
                className="text-xs"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" /> Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
