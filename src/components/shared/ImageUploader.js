'use client';
import { useRef, useState } from 'react';
import { UploadCloud, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { uploadImageFile } from '@/lib/api';
import { getErrorMessage } from '@/lib/utils';

export function ImageUploader({
  value = '',
  onChange,
  folder = 'ecosort',
  label = 'Upload image file',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file, folder);
      onChange?.(url);
      toast.success('Image uploaded successfully.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFile}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-forest-50/50 px-4 py-4 text-xs sm:text-sm font-medium text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin text-primary" />
            Uploading image...
          </>
        ) : (
          <>
            <UploadCloud className="h-4 w-4 text-primary" />
            <span>{label}</span>
          </>
        )}
      </button>

      {value && (
        <div className="relative inline-flex items-center gap-3 rounded-xl border border-border bg-white p-2 pr-8 shadow-sm">
          <img src={value} alt="Uploaded preview" className="h-12 w-12 rounded-lg object-cover" />
          <p className="text-xs text-muted-foreground max-w-[180px] truncate">{value}</p>
          <button
            type="button"
            onClick={() => onChange?.('')}
            className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Remove image"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
