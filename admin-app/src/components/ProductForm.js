"use client";

import { useActionState, useEffect, useState } from "react";
import Image from "next/image";
import { addProductAction } from "@/app/actions";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none aria-invalid:border-red-500";
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // the store enforces the same limit

export default function ProductForm({ categories }) {
  const [preview, setPreview] = useState(null);
  const [imageError, setImageError] = useState("");
  const [state, formAction, isPending] = useActionState(async (prevState, formData) => {
    const result = await addProductAction(prevState, formData);
    setPreview(null); // React resets the form (and its file input) after every action
    return result;
  }, {});
  const errors = { ...state.fieldErrors, ...(imageError && { image: imageError }) };
  const values = state.values ?? {};

  // The preview is a temporary blob URL; free it when it's replaced
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    setImageError(file && file.size > MAX_IMAGE_BYTES ? "The image must be 2 MB or smaller." : "");
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  return (
    <form action={formAction} className="space-y-5 rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Add a product</h2>

      <Field label="Title" name="title" error={errors.title}>
        <input id="title" name="title" defaultValue={values.title} required minLength={3} maxLength={100} className={inputClass} aria-invalid={Boolean(errors.title)} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Price (USD)" name="price" error={errors.price}>
          <input
            id="price"
            name="price"
            defaultValue={values.price}
            type="number"
            min="0.01"
            max="10000"
            step="0.01"
            required
            className={inputClass}
            aria-invalid={Boolean(errors.price)}
          />
        </Field>
        <Field label="Category" name="category" error={errors.category}>
          <select id="category" name="category" required defaultValue={values.category ?? ""} className={`${inputClass} bg-white capitalize`}>
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Description" name="description" error={errors.description}>
        <textarea
          id="description"
          name="description"
          defaultValue={values.description}
          rows={4}
          required
          minLength={10}
          maxLength={1000}
          className={inputClass}
          aria-invalid={Boolean(errors.description)}
        />
      </Field>

      <Field label="Image (JPG, PNG or WebP, up to 2 MB)" name="image" error={errors.image}>
        <div className="mt-1 flex items-center gap-4">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 text-xs text-gray-400">
            {/* unoptimized: a blob URL only exists in this browser tab */}
            {preview ? <Image src={preview} alt="Preview" fill unoptimized className="object-contain p-1" /> : "Preview"}
          </div>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            onChange={handleImageChange}
            className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>
      </Field>

      {/* Field errors show under their fields; anything else (e.g. store offline) shows here */}
      {state.error && Object.keys(state.fieldErrors).length === 0 && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state.added && !isPending && (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
          “{state.added.title}” is now live in the store.
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || Boolean(imageError)}
        className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {isPending ? "Uploading..." : "Add product"}
      </button>
    </form>
  );
}

function Field({ label, name, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
