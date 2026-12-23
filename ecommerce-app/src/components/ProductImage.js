"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

// Lazy loading: the zoom modal's code is only downloaded when the user
// opens it for the first time, not with the rest of the product page.
const ImageZoomModal = dynamic(() => import("@/components/ImageZoomModal"));

export default function ProductImage({ src, alt }) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsZoomOpen(true)}
        className="group relative block h-80 w-full cursor-zoom-in rounded-xl border border-gray-200 bg-white md:h-[28rem]"
        aria-label="Zoom image"
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-contain p-6"
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-gray-900/70 px-3 py-1 text-xs text-white dark:text-gray-50 opacity-0 transition group-hover:opacity-100">
          Click to zoom
        </span>
      </button>

      {isZoomOpen && <ImageZoomModal src={src} alt={alt} onClose={() => setIsZoomOpen(false)} />}
    </>
  );
}
