"use client";

import { useState } from "react";
import { ADDRESS_FIELDS, validateAddress } from "@/lib/contactRules";
import { toast } from "@/lib/toast";

const EMPTY_FORM = Object.fromEntries(Object.keys(ADDRESS_FIELDS).map((name) => [name, ""]));

// Sends a request to the addresses API; returns the updated list or throws
async function request(url, options) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error ?? "Something went wrong. Please try again.");
    error.fieldErrors = data.errors;
    throw error;
  }
  return data.addresses;
}

// maxAddresses comes from the server (lib/addresses.js), which enforces it
export default function AddressBook({ initialAddresses, maxAddresses }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [isAdding, setIsAdding] = useState(false);
  const [busyId, setBusyId] = useState(null);

  async function run(id, url, options, message) {
    setBusyId(id);
    try {
      setAddresses(await request(url, options));
      toast(message);
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-gray-200 p-6" aria-labelledby="addresses-heading">
      <div className="flex items-center justify-between">
        <h2 id="addresses-heading" className="text-lg font-semibold text-gray-900">
          Saved addresses
        </h2>
        {!isAdding && addresses.length < maxAddresses && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            + Add address
          </button>
        )}
      </div>

      {addresses.length === 0 && !isAdding && (
        <p className="mt-4 text-sm text-gray-600">No saved addresses yet. Add one to pick it quickly at checkout.</p>
      )}

      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {addresses.map((address) => (
          <li key={address.id} className="rounded-lg border border-gray-200 p-4 text-sm">
            <p className="font-semibold text-gray-900">
              {address.label}
              {address.isDefault && (
                <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                  Default
                </span>
              )}
            </p>
            <p className="mt-1 capitalize text-gray-700">
              {address.street}, {address.city} {address.zipcode}
            </p>
            <div className="mt-3 flex gap-4">
              {!address.isDefault && (
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() =>
                    run(
                      address.id,
                      `/api/addresses/${address.id}`,
                      { method: "PATCH", body: JSON.stringify({ isDefault: true }) },
                      `${address.label} is now your default address`
                    )
                  }
                  className="font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-60"
                >
                  Set as default
                </button>
              )}
              <button
                type="button"
                disabled={busyId !== null}
                onClick={() => run(address.id, `/api/addresses/${address.id}`, { method: "DELETE" }, "Address deleted")}
                className="text-red-600 hover:text-red-700 disabled:opacity-60"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {isAdding && (
        <AddressForm
          onCancel={() => setIsAdding(false)}
          onSaved={(next) => {
            setAddresses(next);
            setIsAdding(false);
            toast("Address saved");
          }}
        />
      )}
    </section>
  );
}

function AddressForm({ onCancel, onSaved }) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const { values: cleaned, errors: nextErrors } = validateAddress((name) => values[name]);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      onSaved(await request("/api/addresses", { method: "POST", body: JSON.stringify(cleaned) }));
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors);
      else toast(error.message, "error");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 border-t border-gray-200 pt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(ADDRESS_FIELDS).map(([name, rule]) => (
          <div key={name}>
            <label htmlFor={`address-${name}`} className="block text-sm font-medium text-gray-700">
              {rule.label}
            </label>
            <input
              id={`address-${name}`}
              value={values[name]}
              placeholder={name === "label" ? "Home, Office..." : undefined}
              onChange={(e) => setValues((current) => ({ ...current, [name]: e.target.value }))}
              aria-invalid={Boolean(errors[name])}
              aria-describedby={errors[name] ? `address-${name}-error` : undefined}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:outline-none aria-invalid:border-red-500"
            />
            {errors[name] && (
              <p id={`address-${name}-error`} className="mt-1 text-sm text-red-600">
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
          {isSaving ? "Saving..." : "Save address"}
        </button>
        <button type="button" onClick={onCancel} className="text-sm font-medium text-gray-600 hover:text-gray-900">
          Cancel
        </button>
      </div>
    </form>
  );
}
