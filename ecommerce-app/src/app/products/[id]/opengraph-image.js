import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_URL } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { getProduct } from "@/lib/products";

// The preview image shown when a product link is shared on social media
export const alt = "Product preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  const title = product?.title ?? SITE_NAME;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 60,
          padding: 70,
          background: "linear-gradient(135deg, #eef2ff 0%, #ffffff 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {product && (
          <div
            style={{
              display: "flex",
              width: 420,
              height: 420,
              background: "white",
              borderRadius: 32,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Uploaded images have a relative URL, so it is made absolute */}
            {/* eslint-disable-next-line @next/next/no-img-element -- next/image can't be used inside ImageResponse */}
            <img src={new URL(product.image, SITE_URL).href} alt="" width={340} height={340} style={{ objectFit: "contain" }} />
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 32, color: "#4f46e5", fontWeight: 700 }}>{SITE_NAME}</div>
          <div style={{ fontSize: 52, fontWeight: 700, color: "#111827", marginTop: 20, lineHeight: 1.2 }}>
            {title.length > 70 ? `${title.slice(0, 70)}...` : title}
          </div>
          {product && (
            <div style={{ fontSize: 44, color: "#4f46e5", fontWeight: 700, marginTop: 30 }}>
              {formatPrice(product.price)}
            </div>
          )}
        </div>
      </div>
    ),
    size
  );
}
