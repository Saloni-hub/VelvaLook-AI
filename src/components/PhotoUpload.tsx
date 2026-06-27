"use client";

import { useCallback, useRef, useState } from "react";

interface PhotoUploadProps {
  onImageSelect: (base64: string) => void;
  currentImage?: string | null;
}

export default function PhotoUpload({ onImageSelect, currentImage }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const processFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onImageSelect(result);
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  return (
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
          : currentImage
            ? "border-rose-200 bg-white"
            : "border-rose-200 bg-rose-50/50 hover:border-rose-300 hover:bg-rose-50"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) processFile(file);
        }}
      />

      {currentImage ? (
        <div className="relative aspect-[3/4] w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentImage}
            alt="Your photo"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all hover:bg-black/30 hover:opacity-100">
            <span className="rounded-full bg-white px-4 py-2 text-sm font-medium text-rose-600">
              Change Photo
            </span>
          </div>
        </div>
      ) : (
        <div className="flex aspect-[3/4] flex-col items-center justify-center p-8 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-3xl">
            📸
          </div>
          <p className="mb-1 text-lg font-semibold text-rose-950">Upload your photo</p>
          <p className="text-sm text-rose-900/50">
            Drag & drop or click to browse
          </p>
          <p className="mt-2 text-xs text-rose-900/40">JPG, PNG up to 10MB</p>
        </div>
      )}
    </div>
  );
}
