// 'use client';

// import { useState, type FormEvent } from 'react';

// export type OwnerEquipmentFormValues = {
//   name: string;
//   description: string;
//   category: string;
//   location: string;
//   condition: string;
//   brand: string;
//   model: string;
//   image: string;
//   rentalPrice: string;
//   rentalType: string;
//   availableQuantity: string;
//   terms: string;
// };

// type OwnerEquipmentFormProps = {
//   initialValues: OwnerEquipmentFormValues;
//   isSaving: boolean;
//   submitLabel: string;
//   errorMessage: string;
//   onCancel: () => void;
//   onSubmit: (values: OwnerEquipmentFormValues) => void;
// };

// const categories = [
//   'Construction Equipment',
//   'Photography Equipment',
//   'Vehicles & Transportation',
//   'Agriculture Equipment',
//   'Electronics',
//   'Event Equipment',
// ];

// const inputClassName = 'mt-2 w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-4 py-3 text-white outline-none focus:border-[#ffad00]';

// export default function OwnerEquipmentForm({
//   initialValues,
//   isSaving,
//   submitLabel,
//   errorMessage,
//   onCancel,
//   onSubmit,
// }: OwnerEquipmentFormProps) {
//   const [values, setValues] = useState(initialValues);

//   function updateField(field: keyof OwnerEquipmentFormValues, value: string) {
//     setValues({ ...values, [field]: value });
//   }

//   function handleSubmit(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     onSubmit(values);
//   }

//   return (
//     <form onSubmit={handleSubmit} className="mt-7 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-7">
//       <h2 className="text-xl font-semibold">{submitLabel === 'Add Equipment' ? 'Add equipment' : 'Edit equipment'}</h2>
//       <p className="mt-2 text-sm text-[#a0aec4]">Enter the listing details. You can paste an ImgBB direct image link below.</p>

//       <div className="mt-6 grid gap-5 sm:grid-cols-2">
//         <label className="text-sm font-medium sm:col-span-2">
//           Equipment name
//           <input className={inputClassName} name="name" value={values.name} onChange={(event) => updateField('name', event.target.value)} required />
//         </label>

//         <label className="text-sm font-medium sm:col-span-2">
//           Description
//           <textarea className={inputClassName} name="description" value={values.description} onChange={(event) => updateField('description', event.target.value)} rows={3} required />
//         </label>

//         <label className="text-sm font-medium">
//           Category
//           <select className={inputClassName} name="category" value={values.category} onChange={(event) => updateField('category', event.target.value)}>
//             {categories.map((category) => <option key={category}>{category}</option>)}
//           </select>
//         </label>

//         <label className="text-sm font-medium">
//           Location
//           <input className={inputClassName} name="location" value={values.location} onChange={(event) => updateField('location', event.target.value)} required />
//         </label>

//         <label className="text-sm font-medium">
//           Brand
//           <input className={inputClassName} name="brand" value={values.brand} onChange={(event) => updateField('brand', event.target.value)} />
//         </label>

//         <label className="text-sm font-medium">
//           Model
//           <input className={inputClassName} name="model" value={values.model} onChange={(event) => updateField('model', event.target.value)} />
//         </label>

//         <label className="text-sm font-medium">
//           Condition
//           <select className={inputClassName} name="condition" value={values.condition} onChange={(event) => updateField('condition', event.target.value)}>
//             <option>Good</option>
//             <option>New</option>
//             <option>Like New</option>
//             <option>Fair</option>
//           </select>
//         </label>

//         <label className="text-sm font-medium">
//           ImgBB direct image URL
//           <input className={inputClassName} name="image" type="url" value={values.image} onChange={(event) => updateField('image', event.target.value)} placeholder="https://i.ibb.co/..." required />
//         </label>

//         <label className="text-sm font-medium">
//           Rental price (BDT)
//           <input className={inputClassName} name="rentalPrice" type="number" min="1" value={values.rentalPrice} onChange={(event) => updateField('rentalPrice', event.target.value)} required />
//         </label>

//         <label className="text-sm font-medium">
//           Price period
//           <select className={inputClassName} name="rentalType" value={values.rentalType} onChange={(event) => updateField('rentalType', event.target.value)}>
//             <option>Daily</option>
//             <option>Weekly</option>
//             <option>Monthly</option>
//           </select>
//         </label>

//         <label className="text-sm font-medium">
//           Available quantity
//           <input className={inputClassName} name="availableQuantity" type="number" min="1" value={values.availableQuantity} onChange={(event) => updateField('availableQuantity', event.target.value)} required />
//         </label>

//         <label className="text-sm font-medium sm:col-span-2">
//           Rental terms (optional)
//           <textarea className={inputClassName} name="terms" value={values.terms} onChange={(event) => updateField('terms', event.target.value)} rows={2} />
//         </label>
//       </div>

//       {errorMessage && <p role="alert" className="mt-5 rounded-lg bg-red-950/50 p-3 text-sm text-red-200">{errorMessage}</p>}

//       <div className="mt-6 flex flex-wrap gap-3">
//         <button type="submit" disabled={isSaving} className="rounded-lg bg-[#ffad00] px-5 py-3 font-semibold text-[#101522] transition hover:bg-[#ffc247] disabled:cursor-wait disabled:opacity-60">
//           {isSaving ? 'Saving...' : submitLabel}
//         </button>
//         <button type="button" onClick={onCancel} disabled={isSaving} className="rounded-lg border border-[#34425a] px-5 py-3 font-semibold text-white hover:border-[#ffad00] disabled:opacity-60">
//           Cancel
//         </button>
//       </div>
//     </form>
//   );
// }

'use client';

import { useState, type FormEvent, type ReactNode } from 'react';

export type OwnerEquipmentFormValues = {
  name: string;
  description: string;
  category: string;
  location: string;
  condition: string;
  brand: string;
  model: string;
  image: string;
  rentalPrice: string;
  rentalType: string;
  availableQuantity: string;
  terms: string;
};

type OwnerEquipmentFormProps = {
  initialValues: OwnerEquipmentFormValues;
  isSaving: boolean;
  submitLabel: string;
  errorMessage?: string;
  onCancel: () => void;
  onSubmit: (values: OwnerEquipmentFormValues) => void | Promise<void>;
};

const categories = [
  'Construction Equipment',
  'Camera & Photography',
  'Power Tools',
  'Vehicles',
  'Audio & Lighting',
  'Event Equipment',
  'Agricultural Equipment',
  'Other',
];
const conditions = ['New', 'Like New', 'Good', 'Fair'];
const rentalTypes = ['Hourly', 'Daily', 'Weekly', 'Monthly'];

const inputClass =
  'w-full rounded-xl border border-[#26334b] bg-[#0c1424] px-4 py-3 text-sm text-white placeholder:text-[#5d6b84] outline-none transition focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/20';

function withCurrent(options: string[], current: string) {
  return current && !options.includes(current)
    ? [current, ...options]
    : options;
}

function Field({
  label,
  required,
  hint,
  className = '',
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-medium text-[#c7cfdd]">
        {label}
        {required && <span className="ml-1 text-[#ffad00]">*</span>}
      </span>
      {children}
      {hint && (
        <span className="mt-1.5 block text-xs text-[#74839d]">{hint}</span>
      )}
    </label>
  );
}

function SectionTitle({ number, title }: { number: number; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#ffad00]/15 text-xs font-bold text-[#ffad00]">
        {number}
      </span>
      <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
        {title}
      </h3>
      <span className="h-px flex-1 bg-[#222f48]" />
    </div>
  );
}

export default function OwnerEquipmentForm({
  initialValues,
  isSaving,
  submitLabel,
  errorMessage,
  onCancel,
  onSubmit,
}: OwnerEquipmentFormProps) {
  const [values, setValues] = useState<OwnerEquipmentFormValues>(initialValues);
  const [imageFailed, setImageFailed] = useState(false);
  const isEditing = submitLabel !== 'Add Equipment';

  function update<K extends keyof OwnerEquipmentFormValues>(
    key: K,
    value: OwnerEquipmentFormValues[K],
  ) {
    setValues(current => ({ ...current, [key]: value }));
    if (key === 'image') setImageFailed(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSubmit(values);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative mt-8 overflow-hidden rounded-3xl border border-[#253149] bg-[linear-gradient(160deg,#131f36_0%,#0d1527_100%)] p-5 shadow-[0_24px_70px_-40px_rgba(0,0,0,0.85)] sm:p-8"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[#ffad00]/10 blur-3xl" />

      {/* Title */}
      <div className="relative mb-8 border-b border-[#222f48] pb-6">
        <h2 className="text-2xl font-bold tracking-tight">
          {isEditing ? 'Edit Equipment' : 'List New Equipment'}
        </h2>
        <p className="mt-2 text-sm text-[#a0aec4]">
          {isEditing
            ? 'Update your listing details and save the changes.'
            : 'Fill in the details below to add your equipment for rent.'}
        </p>
      </div>

      <div className="relative space-y-9">
        {/* 1. Basic info */}
        <section>
          <SectionTitle number={1} title="Basic Information" />
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Equipment Name" required>
              <input
                required
                value={values.name}
                onChange={e => update('name', e.target.value)}
                placeholder="CAT 303.5 Mini Excavator"
                className={inputClass}
              />
            </Field>
            <Field label="Category" required>
              <select
                value={values.category}
                onChange={e => update('category', e.target.value)}
                className={inputClass}
              >
                {withCurrent(categories, values.category).map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Brand">
              <input
                value={values.brand}
                onChange={e => update('brand', e.target.value)}
                placeholder="Caterpillar"
                className={inputClass}
              />
            </Field>
            <Field label="Model">
              <input
                value={values.model}
                onChange={e => update('model', e.target.value)}
                placeholder="303.5 CR"
                className={inputClass}
              />
            </Field>
            <Field label="Condition">
              <select
                value={values.condition}
                onChange={e => update('condition', e.target.value)}
                className={inputClass}
              >
                {withCurrent(conditions, values.condition).map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </section>

        {/* 2. Pricing */}
        <section>
          <SectionTitle number={2} title="Pricing & Location" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Rental Cadence" required>
              <select
                value={values.rentalType}
                onChange={e => update('rentalType', e.target.value)}
                className={inputClass}
              >
                {withCurrent(rentalTypes, values.rentalType).map(option => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Price (BDT)" required>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#ffad00]">
                  ৳
                </span>
                <input
                  required
                  type="number"
                  min="0"
                  value={values.rentalPrice}
                  onChange={e => update('rentalPrice', e.target.value)}
                  placeholder="1500"
                  className={`${inputClass} pl-9`}
                />
              </div>
            </Field>
            <Field label="Quantity" required>
              <input
                required
                type="number"
                min="1"
                value={values.availableQuantity}
                onChange={e => update('availableQuantity', e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="Depot Location" required>
              <input
                required
                value={values.location}
                onChange={e => update('location', e.target.value)}
                placeholder="Dhaka, Mirpur 10"
                className={inputClass}
              />
            </Field>
          </div>
        </section>

        {/* 3. Image */}
        <section>
          <SectionTitle number={3} title="Equipment Image" />
          <div className="grid gap-4 md:grid-cols-[1fr_200px]">
            <Field
              label="Image URL"
              hint="Paste a direct image link (https://...)"
            >
              <input
                type="url"
                value={values.image}
                onChange={e => update('image', e.target.value)}
                placeholder="https://example.com/equipment.jpg"
                className={inputClass}
              />
            </Field>

            <div className="relative grid h-36 place-items-center overflow-hidden rounded-xl border border-dashed border-[#ffad00]/50 bg-[#0c1424] md:h-auto">
              {values.image && !imageFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={values.image}
                  alt="Equipment preview"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center text-[#5d6b84]">
                  <svg
                    viewBox="0 0 24 24"
                    className="mx-auto h-8 w-8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5h.01"
                    />
                  </svg>
                  <p className="mt-2 text-xs">
                    {imageFailed ? 'Image could not load' : 'Preview'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Details */}
        <section>
          <SectionTitle number={4} title="Details & Terms" />
          <div className="space-y-4">
            <Field label="Description">
              <textarea
                rows={4}
                value={values.description}
                onChange={e => update('description', e.target.value)}
                placeholder="Describe your equipment, what it is good for, and what is included..."
                className={`${inputClass} resize-y`}
              />
            </Field>
            <Field label="Rental Terms">
              <textarea
                rows={3}
                value={values.terms}
                onChange={e => update('terms', e.target.value)}
                placeholder="Security deposit required, fuel not included..."
                className={`${inputClass} resize-y`}
              />
            </Field>
          </div>
        </section>
      </div>

      {errorMessage && (
        <p
          role="alert"
          className="relative mt-7 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200"
        >
          {errorMessage}
        </p>
      )}

      {/* Actions */}
      <div className="relative mt-8 flex flex-wrap items-center gap-3 border-t border-[#222f48] pt-6">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ffc83d] to-[#ffad00] px-6 py-3 text-sm font-semibold text-[#101522] shadow-lg shadow-[#ffad00]/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-[#ffad00]/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {isSaving ? 'Saving...' : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-xl border border-[#34425a] px-6 py-3 text-sm font-semibold text-[#c7cfdd] transition hover:border-[#ffad00] hover:text-[#ffcf70] disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}