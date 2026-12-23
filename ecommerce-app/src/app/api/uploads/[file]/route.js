import { errorResponse } from "@/lib/api";
import { readImage } from "@/lib/uploads";

// GET /api/uploads/:file -> the image bytes (product images uploaded by the admin)
export async function GET(_request, { params }) {
  const image = await readImage((await params).file);
  if (!image) return errorResponse("Image not found.", 404);

  return new Response(image.bytes, {
    headers: {
      "Content-Type": image.type,
      // Each upload gets a new random name, so a file never changes
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
