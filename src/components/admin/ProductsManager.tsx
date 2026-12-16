"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { isWebUrl, type UploadedImage } from "@/lib/adminClient";
import { deleteProduct, saveProduct } from "@/server/actions/content";
import type { Product } from "@/types";
import {
  AdminHeader,
  EmptyList,
  EntryRow,
  Field,
  ImageField,
  SAVE_FAILED,
  StatusMessage,
  buttonClass,
  inputClass,
} from "./AdminUI";

const availabilityOptions = [
  "Available now",
  "Coming soon",
  "In development",
  "Concept",
];

type Errors = Partial<
  Record<
    "name" | "description" | "image" | "alt" | "externalUrl" | "form",
    string
  >
>;

function ProductForm({
  product,
  onDone,
}: {
  /** null when adding a new product. */
  product: Product | null;
  onDone: (message: string | null) => void;
}) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState<UploadedImage | null>(
    product
      ? {
          src: product.screenshot.src,
          width: product.screenshot.width,
          height: product.screenshot.height,
        }
      : null,
  );
  const [alt, setAlt] = useState(product?.screenshot.alt ?? "");
  const [features, setFeatures] = useState(product?.features.join("\n") ?? "");
  const [availability, setAvailability] = useState(
    product?.availability ?? availabilityOptions[0],
  );
  const [externalUrl, setExternalUrl] = useState(product?.externalUrl ?? "");
  const [sample, setSample] = useState(product?.sample ?? false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the product name.";
    if (!description.trim())
      next.description = "Describe what the product does.";
    if (!image) next.image = "Choose a screenshot for the product.";
    if (!alt.trim()) next.alt = "Describe the screenshot in a few words.";
    if (externalUrl.trim() && !isWebUrl(externalUrl.trim()))
      next.externalUrl = "Enter a full address, starting with https://";
    setErrors(next);

    if (Object.keys(next).length > 0 || !image) {
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }

    const entry = {
      name: name.trim(),
      description: description.trim(),
      screenshot: { ...image, alt: alt.trim() },
      features: features
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      availability,
      ...(externalUrl.trim() ? { externalUrl: externalUrl.trim() } : {}),
      ...(sample ? { sample: true } : {}),
    };

    setBusy(true);
    const result = await saveProduct(entry, product?.slug).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      const found = result?.errors ?? { form: SAVE_FAILED };
      setErrors("screenshot" in found ? { ...found, image: found.screenshot } : found);
      return;
    }
    onDone(`${product ? "Saved" : "Added"} “${entry.name}”.`);
  }

  return (
    <>
      <AdminHeader
        title={product ? "Edit product" : "Add product"}
        description="Products appear on the products page."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 max-w-[44rem] space-y-7"
      >
        <Field label="Product name" error={errors.name}>
          {(ids) => (
            <input
              {...ids}
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              autoComplete="off"
            />
          )}
        </Field>

        <Field
          label="Description"
          hint="What it does, in one or two sentences."
          error={errors.description}
        >
          {(ids) => (
            <textarea
              {...ids}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={inputClass}
            />
          )}
        </Field>

        <ImageField
          label="Screenshot"
          hint="A picture of the product. Landscape works best."
          value={image}
          error={errors.image}
          onChange={setImage}
        />

        <Field
          label="Screenshot description"
          hint="Read aloud to people who cannot see the image."
          error={errors.alt}
        >
          {(ids) => (
            <input
              {...ids}
              type="text"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              placeholder="Sales screen of the billing system"
              className={inputClass}
            />
          )}
        </Field>

        <Field label="Features" hint="One feature on each line." optional>
          {(ids) => (
            <textarea
              {...ids}
              rows={4}
              value={features}
              onChange={(event) => setFeatures(event.target.value)}
              placeholder={"Fast billing\nReceipts\nDaily sales summary"}
              className={inputClass}
            />
          )}
        </Field>

        <Field label="Availability">
          {(ids) => (
            <select
              {...ids}
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              className={inputClass}
            >
              {!availabilityOptions.includes(availability) && (
                <option>{availability}</option>
              )}
              {availabilityOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          )}
        </Field>

        <Field
          label="Product website address"
          optional
          error={errors.externalUrl}
        >
          {(ids) => (
            <input
              {...ids}
              type="url"
              inputMode="url"
              value={externalUrl}
              onChange={(event) => setExternalUrl(event.target.value)}
              placeholder="https://example.com"
              className={inputClass}
            />
          )}
        </Field>

        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={sample}
            onChange={(event) => setSample(event.target.checked)}
            className="mt-1 size-4 accent-[var(--primary)]"
          />
          <span>
            <span className="text-sm font-medium">Sample product</span>
            <span className="block text-sm text-muted">
              Shows a &ldquo;Sample&rdquo; label. Leave off for real products.
            </span>
          </span>
        </label>

        {errors.form && (
          <p role="alert" className="text-sm text-red-500">
            {errors.form}
          </p>
        )}

        <div className="flex flex-wrap gap-3 border-t border-line pt-7">
          <button type="submit" disabled={busy} className={buttonClass.primary}>
            {busy ? "Saving…" : product ? "Save product" : "Add product"}
          </button>
          <button
            type="button"
            className={buttonClass.outline}
            onClick={() => onDone(null)}
          >
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}

export function ProductsManager({ products }: { products: Product[] }) {
  const router = useRouter();
  /** undefined: list. null: new product. string: slug being edited. */
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const [message, setMessage] = useState<string | null>(null);

  /** Forms start at the top of the page, whatever the list was scrolled to. */
  function openForm(slug: string | null) {
    setEditing(slug);
    window.scrollTo({ top: 0 });
  }

  if (editing !== undefined) {
    const product = products.find((item) => item.slug === editing) ?? null;
    return (
      <ProductForm
        key={editing ?? "new"}
        product={product}
        onDone={(result) => {
          if (result) router.refresh();
          setMessage(result);
          setEditing(undefined);
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <>
      <AdminHeader
        title="Products"
        description="Nexium44's own software products. The newest entry is listed first."
      >
        <button
          type="button"
          className={buttonClass.primary}
          onClick={() => openForm(null)}
        >
          <Plus aria-hidden className="size-4" strokeWidth={2.4} />
          Add product
        </button>
      </AdminHeader>

      <StatusMessage message={message} />

      {products.length === 0 ? (
        <EmptyList>
          No products yet. Add your first product to start the list.
        </EmptyList>
      ) : (
        <ul className="mt-2">
          {products.map((product) => (
            <EntryRow
              key={product.slug}
              image={product.screenshot.src}
              name={product.name}
              meta={product.availability}
              label={product.sample ? "Sample" : undefined}
              onEdit={() => openForm(product.slug)}
              onDelete={async () => {
                const result = await deleteProduct(product.slug).catch(() => null);
                setMessage(
                  result?.ok ? `Deleted “${product.name}”.` : SAVE_FAILED,
                );
                router.refresh();
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}
