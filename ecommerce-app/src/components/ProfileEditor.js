"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CONTACT_FIELDS, validateContact } from "@/lib/contactRules";
import { toast } from "@/lib/toast";

const INPUT_TYPES = { email: "email", phone: "tel" };
const AUTOCOMPLETE = {
  fullName: "name",
  email: "email",
  phone: "tel",
  street: "street-address",
  city: "address-level2",
  zipcode: "postal-code",
};

// Shows the saved details, with an Edit button that turns them into a form
export default function ProfileEditor({ profile }) {
  const [isEditing, setIsEditing] = useState(false);

  if (!isEditing) {
    return (
      <>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          <Detail label="Email" value={profile.email} />
          <Detail label="Phone" value={profile.phone} />
          <Detail
            label="Address"
            value={`${profile.street}, ${profile.city} ${profile.zipcode}`}
            className="capitalize sm:col-span-2"
          />
        </dl>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          Edit details
        </button>
      </>
    );
  }

  return <EditForm profile={profile} onDone={() => setIsEditing(false)} />;
}

function EditForm({ profile, onDone }) {
  const router = useRouter();
  const [values, setValues] = useState(() =>
    Object.fromEntries(Object.keys(CONTACT_FIELDS).map((name) => [name, profile[name] ?? ""]))
  );
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const { values: cleaned, errors: nextErrors } = validateContact((name) => values[name]);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422) {
        setErrors(data.errors ?? {});
        return;
      }
      if (!res.ok) throw new Error(data.error ?? "Couldn't save your details.");

      toast("Profile updated");
      onDone();
      router.refresh(); // re-render the server parts (name, initials) with the new details
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(CONTACT_FIELDS).map(([name, rule]) => (
          <div key={name}>
            <label htmlFor={`profile-${name}`} className="block text-sm font-medium text-gray-700">
              {rule.label}
            </label>
            <input
              id={`profile-${name}`}
              type={INPUT_TYPES[name] ?? "text"}
              autoComplete={AUTOCOMPLETE[name]}
              value={values[name]}
              onChange={(e) => setValues((current) => ({ ...current, [name]: e.target.value }))}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `profile-${name}-error` : undefined}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none aria-invalid:border-red-500"
            />
            {errors[name] && (
              <p id={`profile-${name}-error`} className="mt-1 text-sm text-red-600">
                {errors[name]}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save changes"}
        </button>
        <button type="button" onClick={onDone} className="text-sm font-medium text-gray-600 hover:text-gray-900">
          Cancel
        </button>
      </div>
    </form>
  );
}

function Detail({ label, value, className = "" }) {
  return (
    <div className="rounded-lg bg-gray-50 p-4">
      <dt className="text-xs uppercase tracking-wide text-gray-500">{label}</dt>
      <dd className={`mt-1 text-gray-900 ${className}`}>{value}</dd>
    </div>
  );
}
