// Contact and shipping fields, shared by checkout and the profile form/API
export const CONTACT_FIELDS = {
  fullName: { label: "Full name", minLength: 2, maxLength: 60 },
  email: { label: "Email", pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, maxLength: 100 },
  phone: { label: "Phone", pattern: /^[0-9+\-\s()]{7,20}$/ },
  street: { label: "Street address", minLength: 3, maxLength: 100 },
  city: { label: "City", minLength: 2, maxLength: 60 },
  zipcode: { label: "ZIP code", pattern: /^[A-Za-z0-9\-\s]{3,10}$/ },
};

// A saved address: a label ("Home", "Office") plus the address part of the contact fields
export const ADDRESS_FIELDS = {
  label: { label: "Label", minLength: 2, maxLength: 30 },
  street: CONTACT_FIELDS.street,
  city: CONTACT_FIELDS.city,
  zipcode: CONTACT_FIELDS.zipcode,
};

// getValue(name) returns the raw value of a field (from FormData or a JSON body)
export function validateContact(getValue) {
  return validateFields(CONTACT_FIELDS, getValue);
}

export function validateAddress(getValue) {
  return validateFields(ADDRESS_FIELDS, getValue);
}

// Returns { values (trimmed), errors: { [name]: message } }
function validateFields(fields, getValue) {
  const values = {};
  const errors = {};

  for (const [name, rule] of Object.entries(fields)) {
    const raw = getValue(name);
    const value = typeof raw === "string" ? raw.trim() : "";
    values[name] = value;

    if (!value) errors[name] = `${rule.label} is required.`;
    else if (rule.minLength && value.length < rule.minLength) errors[name] = `${rule.label} is too short.`;
    else if (rule.maxLength && value.length > rule.maxLength) errors[name] = `${rule.label} is too long.`;
    else if (rule.pattern && !rule.pattern.test(value)) errors[name] = `Please enter a valid ${rule.label.toLowerCase()}.`;
  }

  return { values, errors };
}
