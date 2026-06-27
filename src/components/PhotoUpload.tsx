"use client";

import { useCallback, useRef, useState } from "react";
import type { LookCategory } from "@/lib/types";
import { MAX_USER_PHOTOS } from "@/lib/user-images";
import { getUploadHint } from "@/lib/try-on-copy";

interface PhotoUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  category?: LookCategory;
  maxPhotos?: number;
}

export default function PhotoUpload({
  images,
  onImagesChange,
  activeIndex = 0,
  onActiveIndexChange,
  category,
  maxPhotos = MAX_USER_PHOTOS,
}: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const readFile = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) {
        reject(new Error("Not an image"));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });

  const addFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
      if (files.length === 0) return;

      const remaining = maxPhotos - images.length;
      if (remaining <= 0) return;

      const toAdd = files.slice(0, remaining);
      const results = await Promise.all(toAdd.map(readFile));
      onImagesChange([...images, ...results]);
    },
    [images, maxPhotos, onImagesChange]
  );

  const removeAt = useCallback(
    (index: number) => {
      const next = images.filter((_, i) => i !== index);
      onImagesChange(next);
      if (onActiveIndexChange) {
        if (next.length === 0) {
          onActiveIndexChange(0);
        } else if (activeIndex >= next.length) {
          onActiveIndexChange(next.length - 1);
        } else if (activeIndex > index) {
          onActiveIndexChange(activeIndex - 1);
        }
      }
    },
    [activeIndex, images, onActiveIndexChange, onImagesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      void addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const canAddMore = images.length < maxPhotos;
  const showPicker = images.length === 0;
  const previewIndex = Math.min(activeIndex, Math.max(images.length - 1, 0));

  return (
    <div className="space-y-3">
      {showPicker ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all ${
            dragOver
              ? "border-rose-400 bg-rose-50"
              : "border-rose-200 bg-rose-50/50 hover:border-rose-300 hover:bg-rose-50"
          }`}
        >
          <div className="flex aspect-[3/4] flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl">
              📸
            </div>
            <p className="mb-1 text-lg font-semibold text-rose-950">Upload your photos</p>
            <p className="text-sm text-rose-900/50">Drag & drop or click to browse — select multiple</p>
            <p className="mt-2 text-xs text-rose-900/40">{getUploadHint(category)}</p>
            <p className="mt-1 text-xs text-rose-900/30">Up to {maxPhotos} photos (e.g. face, hair, hands)</p>
          </div>
        </div>
      ) : (
        <>
          <div className="relative overflow-hidden rounded-2xl border border-rose-200 bg-white">
            <div className="relative aspect-[3/4] w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={images[previewIndex]}
                alt={`Your photo ${previewIndex + 1}`}
                className="h-full w-full object-cover"
              />
              {onActiveIndexChange && images.length > 1 && (
                <span className="absolute bottom-3 left-3 rounded-full bg-black/50 px-3 py-1 text-xs text-white">
                  Try-on source · photo {previewIndex + 1}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {images.map((src, i) => (
              <div key={`${i}-${src.slice(0, 24)}`} className="relative">
                <button
                  type="button"
                  onClick={() => onActiveIndexChange?.(i)}
                  className={`block h-16 w-16 overflow-hidden rounded-lg border-2 transition-all ${
                    i === previewIndex
                      ? "border-rose-500 ring-2 ring-rose-200"
                      : "border-rose-100 hover:border-rose-300"
                  }`}
                  title={onActiveIndexChange ? "Use this photo for try-on preview" : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
                <button
                  type="button"
                  onClick={() => removeAt(i)}
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs text-white shadow"
                  aria-label="Remove photo"
                >
                  ×
                </button>
              </div>
            ))}
            {canAddMore && (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="flex h-16 w-16 items-center justify-center rounded-lg border-2 border-dashed border-rose-200 text-2xl text-rose-400 hover:border-rose-300 hover:bg-rose-50"
                title="Add more photos"
              >
                +
              </button>
            )}
          </div>

          {onActiveIndexChange && images.length > 1 && (
            <p className="text-xs text-rose-900/40">Tap a thumbnail to choose which photo is used for try-on previews</p>
          )}
        </>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            void addFiles(e.target.files);
          }
          e.target.value = "";
        }}
      />
    </div>
  );
}
