"use client";

import { useState } from "react";
import type { StationMedia } from "@/lib/types";

export default function StationMediaGallery({
  media,
  color,
}: {
  media: StationMedia;
  color: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const allPhotos = media.photos;
  const visiblePhotos = showAll ? allPhotos : allPhotos.slice(0, 3);
  const hasMore = allPhotos.length > 3;

  if (
    allPhotos.length === 0 &&
    media.videos.length === 0 &&
    media.comments.length === 0
  ) {
    return null;
  }

  return (
    <div className="mt-3 space-y-3">
      {/* Photos */}
      {allPhotos.length > 0 && (
        <div>
          <div className="flex flex-wrap gap-1.5">
            {visiblePhotos.map((src, i) => (
              <button
                key={i}
                onClick={() => setLightboxSrc(src)}
                className="relative overflow-hidden rounded-md border border-zinc-200 hover:opacity-90 transition-opacity"
                style={{ width: 80, height: 80 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Photo ${i + 1}`}
                  loading="lazy"
                  className="object-cover w-full h-full"
                />
              </button>
            ))}
            {!showAll && hasMore && (
              <button
                onClick={() => setShowAll(true)}
                className="flex items-center justify-center rounded-md border border-zinc-200 text-zinc-500 text-xs font-medium hover:bg-zinc-50 transition-colors"
                style={{ width: 80, height: 80 }}
              >
                +{allPhotos.length - 3} more
              </button>
            )}
          </div>
          {showAll && hasMore && (
            <button
              onClick={() => setShowAll(false)}
              className="mt-1 text-xs text-zinc-400 hover:text-zinc-600"
            >
              Show less
            </button>
          )}
        </div>
      )}

      {/* Videos */}
      {media.videos.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {media.videos.map((src, i) => (
            <video
              key={i}
              src={src}
              controls
              className="rounded-md border border-zinc-200"
              style={{ width: 160, height: 120 }}
              preload="none"
            />
          ))}
        </div>
      )}

      {/* Comments */}
      {media.comments.length > 0 && (
        <div className="space-y-1">
          {media.comments.slice(0, 3).map((c, i) => (
            <div key={i} className="text-xs text-zinc-600 flex gap-1.5">
              <span className="font-medium text-zinc-800 shrink-0">{c.from}:</span>
              <span>{c.text}</span>
            </div>
          ))}
          {media.comments.length > 3 && (
            <div className="text-xs text-zinc-400">
              +{media.comments.length - 3} more reactions
            </div>
          )}
        </div>
      )}

      {/* Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
          onClick={() => setLightboxSrc(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={lightboxSrc}
            alt="Full size"
            className="max-w-[90vw] max-h-[90vh] rounded-lg shadow-2xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={() => setLightboxSrc(null)}
            className="absolute top-4 right-4 text-white text-2xl font-bold leading-none hover:text-zinc-300"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
