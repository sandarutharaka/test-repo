"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { services } from "@/data/services";
import { isWebUrl, type UploadedImage } from "@/lib/adminClient";
import { deleteProject, saveProject } from "@/server/actions/content";
import { cn } from "@/lib/cn";
import type { Project } from "@/types";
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

const categories = services.map((service) => service.title);

/** What the small tag on a project says. */
const labels = [
  { value: "none", name: "No label", hint: "Real work for a client." },
  {
    value: "concept",
    name: "Concept",
    hint: "Our own design, not ordered by a client.",
  },
  {
    value: "sample",
    name: "Sample",
    hint: "Only an example. Not shown on the home page.",
  },
] as const;
type Label = (typeof labels)[number]["value"];

type Errors = Partial<
  Record<"name" | "description" | "image" | "alt" | "liveUrl" | "form", string>
>;

function ProjectForm({
  project,
  onDone,
}: {
  /** null when adding a new project. */
  project: Project | null;
  onDone: (message: string | null) => void;
}) {
  const [name, setName] = useState(project?.name ?? "");
  const [category, setCategory] = useState(project?.category ?? categories[0]);
  const [description, setDescription] = useState(project?.description ?? "");
  const [image, setImage] = useState<UploadedImage | null>(
    project
      ? {
          src: project.image.src,
          width: project.image.width,
          height: project.image.height,
        }
      : null,
  );
  const [alt, setAlt] = useState(project?.image.alt ?? "");
  const [stack, setStack] = useState(project?.stack?.join(", ") ?? "");
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl ?? "");
  const [label, setLabel] = useState<Label>(
    project?.sample ? "sample" : project?.concept ? "concept" : "none",
  );
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the project name.";
    if (!description.trim()) next.description = "Describe what was built.";
    if (!image) next.image = "Choose an image for the project.";
    if (!alt.trim()) next.alt = "Describe the image in a few words.";
    if (liveUrl.trim() && !isWebUrl(liveUrl.trim()))
      next.liveUrl = "Enter a full address, starting with https://";
    setErrors(next);

    if (Object.keys(next).length > 0 || !image) {
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }

    const stackItems = stack
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const entry = {
      name: name.trim(),
      category,
      description: description.trim(),
      image: { ...image, alt: alt.trim() },
      ...(stackItems.length > 0 ? { stack: stackItems } : {}),
      ...(liveUrl.trim() ? { liveUrl: liveUrl.trim() } : {}),
      ...(label === "sample" ? { sample: true } : {}),
      ...(label === "concept" ? { concept: true } : {}),
    };

    setBusy(true);
    const result = await saveProject(entry, project?.slug).catch(() => null);
    setBusy(false);
    if (!result?.ok) {
      const found = result?.errors ?? { form: SAVE_FAILED };
      setErrors(found);
      return;
    }
    onDone(`${project ? "Saved" : "Added"} “${entry.name}”.`);
  }

  return (
    <>
      <AdminHeader
        title={project ? "Edit project" : "Add project"}
        description="Projects appear in the portfolio."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8 max-w-[44rem] space-y-7"
      >
        <Field label="Project name" error={errors.name}>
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

        <Field label="Category">
          {(ids) => (
            <select
              {...ids}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={inputClass}
            >
              {/* Keeps a category that is no longer in the services list. */}
              {!categories.includes(category) && <option>{category}</option>}
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          )}
        </Field>

        <Field
          label="Description"
          hint="One or two sentences about what was built."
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
          label="Image"
          hint="A screenshot or photograph. Landscape works best."
          value={image}
          error={errors.image}
          onChange={setImage}
        />

        <Field
          label="Image description"
          hint="Read aloud to people who cannot see the image."
          error={errors.alt}
        >
          {(ids) => (
            <input
              {...ids}
              type="text"
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
              placeholder="Homepage of the restaurant website"
              className={inputClass}
            />
          )}
        </Field>

        <Field
          label="Technology used"
          hint="Separate each one with a comma."
          optional
        >
          {(ids) => (
            <input
              {...ids}
              type="text"
              value={stack}
              onChange={(event) => setStack(event.target.value)}
              placeholder="Next.js, Tailwind CSS"
              className={inputClass}
            />
          )}
        </Field>

        <Field label="Live website address" optional error={errors.liveUrl}>
          {(ids) => (
            <input
              {...ids}
              type="url"
              inputMode="url"
              value={liveUrl}
              onChange={(event) => setLiveUrl(event.target.value)}
              placeholder="https://example.com"
              className={inputClass}
            />
          )}
        </Field>

        <fieldset>
          <legend className="text-sm font-medium">Label</legend>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-3">
            {labels.map((item) => (
              <label
                key={item.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors duration-200",
                  label === item.value
                    ? "border-primary bg-surface"
                    : "border-line hover:border-muted/60",
                )}
              >
                <input
                  type="radio"
                  name="label"
                  value={item.value}
                  checked={label === item.value}
                  onChange={() => setLabel(item.value)}
                  className="mt-1 size-4 accent-[var(--primary)]"
                />
                <span>
                  <span className="text-sm font-medium">{item.name}</span>
                  <span className="block text-sm text-muted">{item.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {errors.form && (
          <p role="alert" className="text-sm text-red-500">
            {errors.form}
          </p>
        )}

        <div className="flex flex-wrap gap-3 border-t border-line pt-7">
          <button type="submit" disabled={busy} className={buttonClass.primary}>
            {busy ? "Saving…" : project ? "Save project" : "Add project"}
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

export function ProjectsManager({ projects }: { projects: Project[] }) {
  const router = useRouter();
  /** undefined: list. null: new project. string: slug being edited. */
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const [message, setMessage] = useState<string | null>(null);

  /** Forms start at the top of the page, whatever the list was scrolled to. */
  function openForm(slug: string | null) {
    setEditing(slug);
    window.scrollTo({ top: 0 });
  }

  if (editing !== undefined) {
    const project = projects.find((item) => item.slug === editing) ?? null;
    return (
      <ProjectForm
        key={editing ?? "new"}
        project={project}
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
        title="Projects"
        description="The work shown in the portfolio. The newest entry is listed first."
      >
        <button
          type="button"
          className={buttonClass.primary}
          onClick={() => openForm(null)}
        >
          <Plus aria-hidden className="size-4" strokeWidth={2.4} />
          Add project
        </button>
      </AdminHeader>

      <StatusMessage message={message} />

      {projects.length === 0 ? (
        <EmptyList>
          No projects yet. Add your first project to start the portfolio.
        </EmptyList>
      ) : (
        <ul className="mt-2">
          {projects.map((project) => (
            <EntryRow
              key={project.slug}
              image={project.image.src}
              name={project.name}
              meta={project.category}
              label={
                project.sample
                  ? "Sample"
                  : project.concept
                    ? "Concept"
                    : undefined
              }
              onEdit={() => openForm(project.slug)}
              onDelete={async () => {
                const result = await deleteProject(project.slug).catch(() => null);
                setMessage(
                  result?.ok ? `Deleted “${project.name}”.` : SAVE_FAILED,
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
