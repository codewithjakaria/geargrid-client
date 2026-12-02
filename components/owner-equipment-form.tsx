'use client';

import { useState, type FormEvent } from 'react';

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
  errorMessage: string;
  onCancel: () => void;
  onSubmit: (values: OwnerEquipmentFormValues) => void;
};

const categories = [
  'Construction Equipment',
  'Photography Equipment',
  'Vehicles & Transportation',
  'Agriculture Equipment',
  'Electronics',
  'Event Equipment',
];

const inputClassName = 'mt-2 w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-4 py-3 text-white outline-none focus:border-[#ffad00]';

export default function OwnerEquipmentForm({
  initialValues,
  isSaving,
  submitLabel,
  errorMessage,
  onCancel,
  onSubmit,
}: OwnerEquipmentFormProps) {
  const [values, setValues] = useState(initialValues);

  function updateField(field: keyof OwnerEquipmentFormValues, value: string) {
    setValues({ ...values, [field]: value });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(values);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-7 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-7">
      <h2 className="text-xl font-semibold">{submitLabel === 'Add Equipment' ? 'Add equipment' : 'Edit equipment'}</h2>
      <p className="mt-2 text-sm text-[#a0aec4]">Enter the listing details. You can paste an ImgBB direct image link below.</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium sm:col-span-2">
          Equipment name
          <input className={inputClassName} name="name" value={values.name} onChange={(event) => updateField('name', event.target.value)} required />
        </label>

        <label className="text-sm font-medium sm:col-span-2">
          Description
          <textarea className={inputClassName} name="description" value={values.description} onChange={(event) => updateField('description', event.target.value)} rows={3} required />
        </label>

        <label className="text-sm font-medium">
          Category
          <select className={inputClassName} name="category" value={values.category} onChange={(event) => updateField('category', event.target.value)}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>

        <label className="text-sm font-medium">
          Location
          <input className={inputClassName} name="location" value={values.location} onChange={(event) => updateField('location', event.target.value)} required />
        </label>

        <label className="text-sm font-medium">
          Brand
          <input className={inputClassName} name="brand" value={values.brand} onChange={(event) => updateField('brand', event.target.value)} />
        </label>

        <label className="text-sm font-medium">
          Model
          <input className={inputClassName} name="model" value={values.model} onChange={(event) => updateField('model', event.target.value)} />
        </label>

        <label className="text-sm font-medium">
          Condition
          <select className={inputClassName} name="condition" value={values.condition} onChange={(event) => updateField('condition', event.target.value)}>
            <option>Good</option>
            <option>New</option>
            <option>Like New</option>
            <option>Fair</option>
          </select>
        </label>

        <label className="text-sm font-medium">
          ImgBB direct image URL
          <input className={inputClassName} name="image" type="url" value={values.image} onChange={(event) => updateField('image', event.target.value)} placeholder="https://i.ibb.co/..." required />
        </label>

        <label className="text-sm font-medium">
          Rental price (BDT)
          <input className={inputClassName} name="rentalPrice" type="number" min="1" value={values.rentalPrice} onChange={(event) => updateField('rentalPrice', event.target.value)} required />
        </label>

        <label className="text-sm font-medium">
          Price period
          <select className={inputClassName} name="rentalType" value={values.rentalType} onChange={(event) => updateField('rentalType', event.target.value)}>
            <option>Daily</option>
            <option>Weekly</option>
            <option>Monthly</option>
          </select>
        </label>

        <label className="text-sm font-medium">
          Available quantity
          <input className={inputClassName} name="availableQuantity" type="number" min="1" value={values.availableQuantity} onChange={(event) => updateField('availableQuantity', event.target.value)} required />
        </label>

        <label className="text-sm font-medium sm:col-span-2">
          Rental terms (optional)
          <textarea className={inputClassName} name="terms" value={values.terms} onChange={(event) => updateField('terms', event.target.value)} rows={2} />
        </label>
      </div>

      {errorMessage && <p role="alert" className="mt-5 rounded-lg bg-red-950/50 p-3 text-sm text-red-200">{errorMessage}</p>}

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={isSaving} className="rounded-lg bg-[#ffad00] px-5 py-3 font-semibold text-[#101522] transition hover:bg-[#ffc247] disabled:cursor-wait disabled:opacity-60">
          {isSaving ? 'Saving...' : submitLabel}
        </button>
        <button type="button" onClick={onCancel} disabled={isSaving} className="rounded-lg border border-[#34425a] px-5 py-3 font-semibold text-white hover:border-[#ffad00] disabled:opacity-60">
          Cancel
        </button>
      </div>
    </form>
  );
}
