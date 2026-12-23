import { revalidateTag } from "next/cache";
import { adminKeyError, errorResponse, parseId } from "@/lib/api";
import { deleteCustomProduct } from "@/lib/customProducts";
import { deleteImage } from "@/lib/uploads";

// DELETE /api/admin/products/:id -> 204  (admin app only; Fake Store products can't be deleted)
export async function DELETE(request, { params }) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  const id = parseId((await params).id);
  const product = id === null ? null : await deleteCustomProduct(id);
  if (!product) return errorResponse("Product not found.", 404);

  await deleteImage(product.image);
  revalidateTag("products", { expire: 0 });
  return new Response(null, { status: 204 });
}
