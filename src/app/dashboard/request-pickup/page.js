'use client';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronRight,
  ChevronLeft,
  Loader2,
  MapPin,
  Scale,
  CheckCircle2,
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { TIME_SLOTS, FALLBACK_CATEGORY_IMAGE } from '@/lib/constants';
import { formatCurrency, getErrorMessage } from '@/lib/utils';
import { PageLoader } from '@/components/shared/PageLoader';
import { ImageUploader } from '@/components/shared/ImageUploader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const STEPS = [
  '1. Select Waste Categories',
  '2. Estimated Quantities',
  '3. Pickup Information',
  '4. Review & Submit',
];

export default function RequestPickupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Selected items keyed by categoryId
  const [selectedMap, setSelectedMap] = useState({});
  const [areaId, setAreaId] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[1]);
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/areas')])
      .then(([catRes, areaRes]) => {
        setCategories(catRes.data?.categories || []);
        const activeAreas = areaRes.data?.areas || [];
        setAreas(activeAreas);
        if (activeAreas.length > 0) setAreaId(activeAreas[0]._id);
      })
      .catch(() => toast.error('Failed to load categories or service areas.'))
      .finally(() => setLoading(false));
  }, []);

  const selectedItems = useMemo(() => Object.values(selectedMap), [selectedMap]);

  const toggleCategory = (cat) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (next[cat._id]) {
        delete next[cat._id];
      } else {
        next[cat._id] = {
          categoryId: cat._id,
          name: cat.name,
          pricePerKg: cat.pricePerKg,
          estimatedWeight: '5',
          description: '',
          wasteImage: '',
        };
      }
      return next;
    });
  };

  const updateItemField = (catId, field, value) => {
    setSelectedMap((prev) => ({
      ...prev,
      [catId]: { ...prev[catId], [field]: value },
    }));
  };

  const estimatedTotal = useMemo(() => {
    return selectedItems.reduce((acc, item) => {
      const w = Number(item.estimatedWeight) || 0;
      return acc + w * item.pricePerKg;
    }, 0);
  }, [selectedItems]);

  const selectedAreaObj = areas.find((a) => a._id === areaId);
  const todayStr = new Date().toISOString().split('T')[0];

  const handleNext = () => {
    if (step === 0 && selectedItems.length === 0) {
      toast.error('Please select at least one waste category.');
      return;
    }
    if (step === 1) {
      for (const item of selectedItems) {
        const w = Number(item.estimatedWeight);
        if (!Number.isFinite(w) || w < 0.5) {
          toast.error(`Enter a valid estimated weight (min 0.5 kg) for ${item.name}.`);
          return;
        }
      }
    }
    if (step === 2) {
      if (!areaId) {
        toast.error('Please choose an active service area.');
        return;
      }
      if (pickupAddress.trim().length < 5) {
        toast.error('Please enter your complete pickup street address.');
        return;
      }
      if (!preferredDate) {
        toast.error('Please select a preferred pickup date.');
        return;
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        items: selectedItems.map((it) => ({
          categoryId: it.categoryId,
          estimatedWeight: Number(it.estimatedWeight),
          description: it.description,
          wasteImage: it.wasteImage,
        })),
        areaId,
        pickupAddress: pickupAddress.trim(),
        preferredDate,
        preferredTimeSlot,
        instructions: instructions.trim(),
      };
      const { data } = await api.post('/customer/requests', payload);
      toast.success(`Request ${data?.request?.requestNumber} submitted!`);
      router.push(`/dashboard/requests/${data?.request?._id}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit pickup request.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading active waste categories and areas..." />;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Request Waste Collection</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Submit a pickup request in four quick steps. Final billing happens strictly after actual weight measurement.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {STEPS.map((label, idx) => {
          const active = step === idx;
          const done = step > idx;
          return (
            <div
              key={label}
              className={`rounded-xl border px-3 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                active
                  ? 'border-primary bg-forest-50 text-primary'
                  : done
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700'
                    : 'border-border bg-white text-muted-foreground'
              }`}
            >
              {done && <Check className="h-3.5 w-3.5 shrink-0" />}
              <span className="truncate">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Step 1: Select Waste Categories */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Select Waste Categories</CardTitle>
            <CardDescription>Choose one or multiple active categories for this pickup.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {categories.map((cat) => {
              const checked = Boolean(selectedMap[cat._id]);
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${
                    checked
                      ? 'border-primary bg-forest-50/60 shadow-sm'
                      : 'border-border bg-white hover:border-forest-200'
                  }`}
                >
                  <img
                    src={cat.image || FALLBACK_CATEGORY_IMAGE}
                    alt={cat.name}
                    className="h-16 w-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-sm text-foreground">{cat.name}</p>
                      {checked && <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />}
                    </div>
                    <p className="text-xs font-semibold text-primary mt-0.5">
                      {formatCurrency(cat.pricePerKg)} / kg
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                      {cat.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Estimated Quantities */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Enter Estimated Waste Quantities</CardTitle>
            <CardDescription>
              Used for initial planning only — actual weights are recorded by the operator after collection.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedItems.map((item) => (
              <div key={item.categoryId} className="rounded-2xl border border-border bg-alabaster/70 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold flex items-center gap-2">
                    <Scale className="h-4 w-4 text-primary" /> {item.name}
                  </h3>
                  <span className="text-xs font-semibold text-primary">
                    {formatCurrency(item.pricePerKg)} / kg
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Estimated Weight (kg) *</Label>
                    <Input
                      type="number"
                      min="0.5"
                      step="0.5"
                      required
                      value={item.estimatedWeight}
                      onChange={(e) => updateItemField(item.categoryId, 'estimatedWeight', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Optional Description</Label>
                    <Input
                      value={item.description}
                      onChange={(e) => updateItemField(item.categoryId, 'description', e.target.value)}
                      placeholder="e.g., 2 bags of rinsed plastic bottles"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Optional Waste Photo</Label>
                  <ImageUploader
                    value={item.wasteImage}
                    onChange={(url) => updateItemField(item.categoryId, 'wasteImage', url)}
                    folder="ecosort/waste"
                    label="Upload waste photo (optional)"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Pickup Info */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Pickup Address &amp; Schedule Preference</CardTitle>
            <CardDescription>Select one of our Admin-approved active service areas.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="areaId">Active Service Area *</Label>
                <select
                  id="areaId"
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                >
                  {areas.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.areaName} — {a.city}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="pickupAddress">Pickup Street Address *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="pickupAddress"
                    required
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="House / Flat #, Road #, Block..."
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preferredDate">Preferred Pickup Date *</Label>
                <Input
                  id="preferredDate"
                  type="date"
                  min={todayStr}
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="slot">Preferred Time Slot *</Label>
                <select
                  id="slot"
                  value={preferredTimeSlot}
                  onChange={(e) => setPreferredTimeSlot(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 text-sm"
                >
                  {TIME_SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="instructions">Additional Instructions (Optional)</Label>
              <Textarea
                id="instructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Gate code, call upon arrival, elevator instructions..."
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Review & Submit */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 4: Review Pickup Request</CardTitle>
            <CardDescription>Verify your categories, estimated fee, and address before submitting.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="divide-y divide-border rounded-xl border border-border bg-alabaster/60 px-4">
              {selectedItems.map((it) => {
                const sub = (Number(it.estimatedWeight) || 0) * it.pricePerKg;
                return (
                  <div key={it.categoryId} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-foreground">{it.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {it.estimatedWeight} kg &times; {formatCurrency(it.pricePerKg)}/kg
                      </p>
                    </div>
                    <p className="font-semibold text-primary">{formatCurrency(sub)}</p>
                  </div>
                );
              })}
              <div className="py-3.5 flex items-center justify-between font-bold text-base">
                <span>Estimated Collection Fee</span>
                <span className="font-display text-2xl text-primary">{formatCurrency(estimatedTotal)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-border p-4 text-sm space-y-1.5">
              <p><span className="text-muted-foreground">Area:</span> <strong>{selectedAreaObj?.areaName}, {selectedAreaObj?.city}</strong></p>
              <p><span className="text-muted-foreground">Address:</span> {pickupAddress}</p>
              <p><span className="text-muted-foreground">Preferred Schedule:</span> {preferredDate} &middot; {preferredTimeSlot}</p>
              {instructions && <p><span className="text-muted-foreground">Notes:</span> {instructions}</p>}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="outline"
          disabled={step === 0 || submitting}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </Button>

        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={handleNext}>
            Continue <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="button" disabled={submitting} onClick={handleSubmit}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
              </>
            ) : (
              'Submit Collection Request'
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
