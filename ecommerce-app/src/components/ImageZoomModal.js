"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const ZOOM_LEVEL = 2;

// Full-screen image viewer. Move the mouse to pan while zoomed in.
// Loaded lazily by ProductImage with next/dynamic.
export default function ImageZoomModal({ src, alt, onClose }) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  // Close with Escape, and stop the page behind from scrolling
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  function handleMouseMove(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x}% ${y}%`);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        autoFocus
        className="absolute right-4 top-4 rounded-full bg-white px-3 py-1 text-sm font-medium text-gray-900 hover:bg-gray-200"
      >
        Close ✕
      </button>

      <div
        className={`relative h-[80vh] w-full max-w-4xl overflow-hidden rounded-xl bg-white ${
          isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
        }`}
        onClick={(event) => {
          event.stopPropagation(); // don't close when clicking the image
          setIsZoomed((zoomed) => !zoomed);
        }}
        onMouseMove={handleMouseMove}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 896px"
          className="object-contain p-8 transition-transform duration-200"
          style={{ transform: isZoomed ? `scale(${ZOOM_LEVEL})` : "none", transformOrigin: origin }}
        />
      </div>
    </div>
  );
}
