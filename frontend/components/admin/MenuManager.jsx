"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Star, Save, Loader2 } from "lucide-react";
import { listMenu, createMenuItem, updateMenuItem, deleteMenuItem } from "@/lib/adminApi";
import ImagePickerField from "./ImagePickerField";

const inputClasses =
  "w-full bg-transparent border-b border-white/15 focus:border-accent outline-none py-1.5 text-bone placeholder:text-stone/40 text-sm transition-colors duration-200";

const buttonClasses =
  "inline-flex items-center gap-2 border border-accent/50 text-accent px-5 py-2 text-sm tracking-[0.06em] hover:bg-accent hover:text-ink transition-colors duration-200 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-accent disabled:cursor-not-allowed";

// ---- form <-> API mapping ---------------------------------------------------

function toDraft(item) {
  return {
    nameEn: item?.nameEn ?? "",
    nameRu: item?.nameRu ?? "",
    nameJa: item?.nameJa ?? "",
    descriptionEn: item?.descriptionEn ?? "",
    descriptionRu: item?.descriptionRu ?? "",
    descriptionJa: item?.descriptionJa ?? "",
    price: item ? String(item.price) : "",
    rating: item && item.rating > 0 ? String(item.rating) : "",
    image: item?.image ?? "",
    isSignature: item?.isSignature ?? false,
    isAvailable: item?.isAvailable ?? true,
  };
}

// The API requires all three languages. Any language left empty reuses the
// first one that was filled in, so a dish typed only in English still shows
// up (in English) on the Russian and Japanese pages.
function fillTranslations(en, ru, ja) {
  const primary = [en, ru, ja].map((v) => v.trim()).find(Boolean) || "";
  return { en: en.trim() || primary, ru: ru.trim() || primary, ja: ja.trim() || primary };
}

function toPayload(draft) {
  const name = fillTranslations(draft.nameEn, draft.nameRu, draft.nameJa);
  if (!name.en) return { error: "Enter a dish name." };

  const cleanedPrice = draft.price.replace(/[\s,]/g, "");
  if (!/^\d+$/.test(cleanedPrice) || Number(cleanedPrice) <= 0) {
    return { error: "Price must be a whole number greater than 0 (e.g. 185000)." };
  }

  let rating = 0; // 0 = not rated
  if (draft.rating !== "") {
    rating = Number(draft.rating);
    if (!(rating >= 0 && rating <= 5)) return { error: "Rating must be between 0 and 5." };
  }

  const image = draft.image.trim();
  if (image && !/^https?:\/\//i.test(image)) {
    return { error: "The photo must be a full URL starting with https://" };
  }

  const description = fillTranslations(
    draft.descriptionEn,
    draft.descriptionRu,
    draft.descriptionJa
  );

  return {
    payload: {
      nameEn: name.en,
      nameRu: name.ru,
      nameJa: name.ja,
      descriptionEn: description.en,
      descriptionRu: description.ru,
      descriptionJa: description.ja,
      price: Number(cleanedPrice),
      rating,
      image,
      isSignature: draft.isSignature,
      isAvailable: draft.isAvailable,
    },
  };
}

// ---- one dish (existing or new) -----------------------------------------------

function MenuItemForm({ initial, onSubmit, onDelete, submitLabel, submitIcon: SubmitIcon }) {
  const [draft, setDraft] = useState(() => toDraft(initial));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const dirty = JSON.stringify(draft) !== JSON.stringify(toDraft(initial));
  const set = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.value }));
  const toggle = (field) => (e) => setDraft((d) => ({ ...d, [field]: e.target.checked }));

  const submit = async () => {
    const { payload, error: validationError } = toPayload(draft);
    if (validationError) {
      setError(validationError);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const saved = await onSubmit(payload);
      // Existing dish: show what the server stored. New dish: clear the form.
      setDraft(toDraft(initial ? saved : null));
    } catch (err) {
      setError(err?.message || "Couldn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${initial.nameEn}"? This can't be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      await onDelete();
    } catch (err) {
      setError(err?.message || "Couldn't delete. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input value={draft.nameEn} onChange={set("nameEn")} placeholder="Dish name (EN)" aria-label="Dish name, English" className={inputClasses} />
        <input value={draft.nameRu} onChange={set("nameRu")} placeholder="Название (RU)" aria-label="Dish name, Russian" className={inputClasses} />
        <input value={draft.nameJa} onChange={set("nameJa")} placeholder="料理名 (JA)" aria-label="Dish name, Japanese" className={inputClasses} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input value={draft.descriptionEn} onChange={set("descriptionEn")} placeholder="Description (EN)" aria-label="Description, English" className={inputClasses} />
        <input value={draft.descriptionRu} onChange={set("descriptionRu")} placeholder="Описание (RU)" aria-label="Description, Russian" className={inputClasses} />
        <input value={draft.descriptionJa} onChange={set("descriptionJa")} placeholder="説明 (JA)" aria-label="Description, Japanese" className={inputClasses} />
      </div>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <label className="w-32">
          <span className="block text-[10px] tracking-[0.08em] uppercase text-stone/60 mb-1">Price (UZS)</span>
          <input value={draft.price} onChange={set("price")} inputMode="numeric" placeholder="185000" className={inputClasses} />
        </label>

        <label className="w-24">
          <span className="block text-[10px] tracking-[0.08em] uppercase text-stone/60 mb-1">Rating</span>
          <span className="flex items-center gap-1">
            <Star size={12} className="text-stone/40 shrink-0" />
            <input type="number" min="0" max="5" step="0.1" value={draft.rating} onChange={set("rating")} placeholder="4.8" className={inputClasses} />
          </span>
        </label>

        <label className="flex items-center gap-2 text-xs text-stone pb-2 cursor-pointer">
          <input type="checkbox" checked={draft.isSignature} onChange={toggle("isSignature")} className="accent-accent" />
          Signature (homepage)
        </label>

        <label className="flex items-center gap-2 text-xs text-stone pb-2 cursor-pointer">
          <input type="checkbox" checked={draft.isAvailable} onChange={toggle("isAvailable")} className="accent-accent" />
          Available
        </label>
      </div>

      <ImagePickerField label={null} value={draft.image} onChange={(url) => setDraft((d) => ({ ...d, image: url }))} />

      <div className="flex items-center gap-4">
        <button type="button" onClick={submit} disabled={busy || (initial && !dirty)} className={buttonClasses}>
          {busy ? <Loader2 size={14} className="animate-spin" /> : <SubmitIcon size={14} />}
          {submitLabel}
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            aria-label="Delete dish"
            className="text-stone hover:text-accent transition-colors duration-200 disabled:opacity-40"
          >
            <Trash2 size={16} />
          </button>
        )}
        {initial && !initial.isAvailable && (
          <span className="text-[10px] tracking-[0.08em] uppercase text-stone/60 border border-white/10 px-2 py-0.5">
            Hidden from menu
          </span>
        )}
      </div>

      {error && <p className="text-sm text-accent">{error}</p>}
    </div>
  );
}

// ---- page ---------------------------------------------------------------------

export default function MenuManager() {
  const [categories, setCategories] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    setState("loading");
    try {
      const cats = await listMenu();
      setCategories(cats);
      setActiveId((current) => (cats.some((c) => c.id === current) ? current : cats[0]?.id ?? null));
      setState("ready");
    } catch (err) {
      setLoadError(err?.message || "Couldn't load the menu.");
      setState("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateCategory = (catId, fn) =>
    setCategories((cs) => cs.map((c) => (c.id === catId ? { ...c, items: fn(c.items) } : c)));

  const handleUpdate = async (catId, item, payload) => {
    const saved = await updateMenuItem(item.id, payload);
    updateCategory(catId, (items) => items.map((i) => (i.id === item.id ? saved : i)));
    return saved;
  };

  const handleDelete = async (catId, item) => {
    await deleteMenuItem(item.id);
    updateCategory(catId, (items) => items.filter((i) => i.id !== item.id));
  };

  const handleCreate = async (cat, payload) => {
    const sortOrder = cat.items.reduce((max, i) => Math.max(max, i.sortOrder || 0), 0) + 1;
    const saved = await createMenuItem({ ...payload, categoryId: cat.id, sortOrder });
    updateCategory(cat.id, (items) => [...items, saved]);
    return saved;
  };

  const active = categories.find((c) => c.id === activeId);

  return (
    <div>
      <div className="mb-10">
        <p className="text-stone text-sm tracking-[0.06em] mb-2">Admin</p>
        <h1 className="font-display font-light text-3xl md:text-4xl text-bone">Menu</h1>
        <p className="text-stone text-sm mt-2 max-w-lg">
          Changes are saved to the database and appear on the public /menu page right away.
          Leave a language empty to reuse the first one you filled in.
        </p>
      </div>

      {state === "loading" && <p className="text-stone text-sm">Loading…</p>}

      {state === "error" && (
        <div className="text-sm text-accent space-y-3">
          <p>{loadError}</p>
          <button type="button" onClick={load} className={buttonClasses}>
            Try again
          </button>
        </div>
      )}

      {state === "ready" && (
        <>
          <div className="flex flex-wrap gap-x-6 gap-y-3 mb-8 border-b border-white/10 pb-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveId(cat.id)}
                className={`text-sm tracking-[0.06em] pb-1 transition-colors duration-200 ${
                  activeId === cat.id
                    ? "text-accent border-b border-accent"
                    : "text-stone hover:text-bone"
                }`}
              >
                {cat.nameEn} · {cat.items.length}
              </button>
            ))}
          </div>

          {active && (
            <div className="max-w-4xl">
              <div className="divide-y divide-white/5 border border-white/10">
                {active.items.map((item) => (
                  <MenuItemForm
                    key={item.id}
                    initial={item}
                    submitLabel="Save"
                    submitIcon={Save}
                    onSubmit={(payload) => handleUpdate(active.id, item, payload)}
                    onDelete={() => handleDelete(active.id, item)}
                  />
                ))}

                {active.items.length === 0 && (
                  <p className="p-6 text-sm text-stone">No dishes in this category yet.</p>
                )}
              </div>

              <div className="mt-6 border border-dashed border-white/15">
                <p className="px-4 pt-4 text-xs tracking-[0.08em] text-stone">
                  ADD A DISH TO {active.nameEn.toUpperCase()}
                </p>
                <MenuItemForm
                  key={`new-${active.id}`}
                  initial={null}
                  submitLabel="Add dish"
                  submitIcon={Plus}
                  onSubmit={(payload) => handleCreate(active, payload)}
                />
              </div>
            </div>
          )}

          {categories.length === 0 && (
            <p className="text-sm text-stone">
              No categories yet. Run <code>npm run seed</code> on the backend to create them.
            </p>
          )}
        </>
      )}
    </div>
  );
}
