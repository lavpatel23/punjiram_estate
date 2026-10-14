import { ImagePlus, X } from 'lucide-react';
import { useEffect, useId, useMemo } from 'react';

import { cn } from '@/lib/utils';

/** File picker with a live preview of the chosen (or current) image. */
export function ImageInput({
    current,
    file,
    onChange,
    shape = 'square',
    label = 'Choose image',
    accept = 'image/png,image/jpeg,image/webp',
    disabled,
}: {
    current?: string | null;
    file: File | null;
    onChange: (file: File | null) => void;
    shape?: 'square' | 'round' | 'wide';
    label?: string;
    accept?: string;
    disabled?: boolean;
}) {
    const id = useId();
    const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

    useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

    const src = preview ?? current ?? null;

    return (
        <div className={cn('flex gap-4', shape === 'wide' ? 'flex-col' : 'items-center')}>
            <label
                htmlFor={id}
                className={cn(
                    'relative grid shrink-0 cursor-pointer place-items-center overflow-hidden border border-dashed border-line bg-canvas text-ink-400 hover:border-brand-500 hover:text-brand-500',
                    shape === 'square' && 'size-24 rounded-xl',
                    shape === 'round' && 'size-24 rounded-full',
                    shape === 'wide' && 'aspect-[3/1] w-full rounded-xl',
                    disabled && 'pointer-events-none opacity-60',
                )}
            >
                {src ? (
                    <img src={src} alt="" className={cn('size-full', shape === 'square' ? 'object-contain p-2' : 'object-cover')} />
                ) : (
                    <ImagePlus className="size-6" aria-hidden />
                )}
            </label>
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <label
                    htmlFor={id}
                    className={cn('cursor-pointer font-semibold text-brand-500 hover:underline', disabled && 'pointer-events-none opacity-60')}
                >
                    {src ? 'Replace' : label}
                </label>
                {file && (
                    <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 text-ink-400 hover:text-ink-900">
                        <X className="size-3.5" /> {file.name}
                    </button>
                )}
                <input
                    id={id}
                    type="file"
                    accept={accept}
                    className="sr-only"
                    disabled={disabled}
                    onChange={(e) => onChange(e.target.files?.[0] ?? null)}
                />
            </div>
        </div>
    );
}

export const SOURCE_LABELS: Record<string, string> = {
    developer_document: 'Supplied by the developer',
    licensed_provider: 'Licensed provider',
    admin_entry: 'Our own photo',
};
