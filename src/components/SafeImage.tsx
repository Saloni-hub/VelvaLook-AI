"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useState } from "react";
import { getCategoryEmoji, getImageFallback } from "@/lib/image-placeholders";
import type { LookCategory } from "@/lib/types";

type FallbackKind = LookCategory | "stylist" | "product";

type SafeImageProps = ImageProps & {
  src: string;
  fallbackKind?: FallbackKind;
  fallbackEmoji?: string;
};

export default function SafeImage({
  src,
  fallbackKind,
  fallbackEmoji,
  alt,
  className,
  fill,
  width,
  height,
  ...rest
}: SafeImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [showPlaceholder, setShowPlaceholder] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setShowPlaceholder(false);
  }, [src]);

  const handleError = () => {
    const fallback = getImageFallback(fallbackKind);
    if (currentSrc !== fallback) {
      setCurrentSrc(fallback);
      return;
    }
    setShowPlaceholder(true);
  };

  if (showPlaceholder) {
    const emoji = fallbackEmoji ?? getCategoryEmoji(
      fallbackKind && fallbackKind !== "stylist" && fallbackKind !== "product"
        ? fallbackKind
        : undefined
    );
    const placeholderClass = `flex items-center justify-center bg-gradient-to-br from-rose-100 to-pink-100 ${className ?? ""}`;

    if (fill) {
      return (
        <div className={`absolute inset-0 ${placeholderClass}`}>
          <span className="text-5xl">{emoji}</span>
        </div>
      );
    }

    return (
      <div
        className={placeholderClass}
        style={{
          width: typeof width === "number" ? width : undefined,
          height: typeof height === "number" ? height : undefined,
        }}
      >
        <span className="text-4xl">{emoji}</span>
      </div>
    );
  }

  return (
    <Image
      {...rest}
      fill={fill}
      width={width}
      height={height}
      src={currentSrc}
      alt={alt}
      className={className}
      onError={handleError}
    />
  );
}
