"use client";

import { useEffect } from "react";
import { addViewed } from "@/hooks/useRecentlyViewed";

// Renders nothing: records the product when its page is opened
export default function TrackRecentlyViewed({ product }) {
  useEffect(() => {
    addViewed(product);
  }, [product]);

  return null;
}
