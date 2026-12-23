import { revalidateTag } from "next/cache";
import { adminKeyError, errorResponse } from "@/lib/api";
import { addCustomProduct, getCustomProducts } from "@/lib/customProducts";
import { getCategories } from "@/lib/products";
import { validateProduct } from "@/lib/productRules";
import { deleteImage, saveImage } from "@/lib/uploads";

// GET  /api/admin/products -> { products, categories }  (admin app only: products the admin added)
// POST /api/admin/products  multipart form: title, price, category, description, image -> { product }

export async function GET(request) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  const [products, categories] = await Promise.all([getCustomProducts(), getCategories()]);
  return Response.json({ products: products.toReversed(), categories });
}

export async function POST(request) {
  const keyError = adminKeyError(request);
  if (keyError) return keyError;

  let form;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("Send the product as multipart form data.", 400);
  }

  const { values, errors } = validateProduct((name) => form.get(name), await getCategories());
  if (Object.keys(errors).length > 0) return Response.json({ errors }, { status: 422 });

  // The image is saved last, so a form error never leaves an unused file behind
  const { url, error } = await saveImage(form.get("image"));
  if (error) return Response.json({ errors: { image: error } }, { status: 422 });

  try {
    const product = await addCustomProduct({ ...values, image: url });
    revalidateTag("products", { expire: 0 }); // show it in the store right away
    return Response.json({ product }, { status: 201 });
  } catch (err) {
    await deleteImage(url);
    throw err;
  }
}
