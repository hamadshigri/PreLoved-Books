"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createBook,
  getBookAuthorSuggestions,
  getBookById,
  readSession,
  updateBook,
  uploadBookImages,
} from "@/services/api";
import { FiArrowLeft, FiArrowRight, FiImage, FiX } from "react-icons/fi";

const blank = {
  title: "",
  author: "",
  category: "",
  condition: "",
  price: "",
  description: "",
  images: [],
  selectedImages: [],
};
const MAX_IMAGE_SIZE = 4 * 1024 * 1024;

function editDistance(first, second) {
  const previousRow = Array.from(
    { length: second.length + 1 },
    (_, index) => index,
  );

  for (let row = 1; row <= first.length; row += 1) {
    let diagonal = previousRow[0];
    previousRow[0] = row;

    for (let column = 1; column <= second.length; column += 1) {
      const above = previousRow[column];
      const cost = first[row - 1] === second[column - 1] ? 0 : 1;

      previousRow[column] = Math.min(
        previousRow[column] + 1,
        previousRow[column - 1] + 1,
        diagonal + cost,
      );
      diagonal = above;
    }
  }

  return previousRow[second.length];
}

function findAuthorSuggestions(query, authors) {
  const normalizedQuery = query.trim().toLowerCase().replace(/\s+/g, " ");
  if (normalizedQuery.length < 2) return [];

  const queryWords = normalizedQuery.split(" ");

  return authors
    .map((author) => {
      const normalizedAuthor = author.toLowerCase().replace(/\s+/g, " ");
      if (!normalizedAuthor || normalizedAuthor === normalizedQuery) return null;
      if (normalizedAuthor.includes(normalizedQuery)) {
        return { author, score: 0 };
      }

      const authorWords = normalizedAuthor.split(" ");
      if (queryWords.length > authorWords.length) return null;

      let score = 0;
      for (let index = 0; index < queryWords.length; index += 1) {
        const queryWord = queryWords[index];
        const authorWord = authorWords[index];

        if (authorWord.startsWith(queryWord)) continue;

        const distance = editDistance(queryWord, authorWord);
        const allowedDistance = queryWord.length < 4 ? 1 : 2;
        if (distance > allowedDistance) return null;
        score += distance + 1;
      }

      return { author, score };
    })
    .filter(Boolean)
    .sort((first, second) => first.score - second.score)
    .slice(0, 6)
    .map((match) => match.author);
}

export default function BookForm({ bookId }) {
  const editing = Boolean(bookId);
  const [form, setForm] = useState(blank);
  const [selectedPreviews, setSelectedPreviews] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [knownAuthors, setKnownAuthors] = useState([]);
  const [authorSuggestionsOpen, setAuthorSuggestionsOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let ignore = false;

    getBookAuthorSuggestions()
      .then(({ authors }) => {
        if (!ignore) {
          const uniqueAuthors = [
            ...new Map(
              (authors || []).map((author) => [author.toLowerCase(), author]),
            ).values(),
          ];
          setKnownAuthors(uniqueAuthors);
        }
      })
      .catch(() => {
        if (!ignore) setKnownAuthors([]);
      });

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    const { token } = readSession();
    if (!token) {
      router.replace("/login");
      return;
    }
    if (!editing) return;
    getBookById(bookId)
      .then(({ book }) => {
        if (
          !book.seller ||
          String(book.seller._id || book.seller) !==
          String(readSession().user?.id)
        ) {
          setError("You can only edit your own listings.");
          return;
        }
        setForm({
          title: book.title || "",
          author: book.author || "",
          category: book.category || "",
          condition: book.condition || "",
          price: String(book.price ?? ""),
          description: book.description || "",
          images: book.images || [],
          selectedImages: [],
        });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [bookId, editing, router]);

  useEffect(() => {
    const previews = form.selectedImages.map((file) =>
      URL.createObjectURL(file),
    );

    setSelectedPreviews(previews);

    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview));
    };
  }, [form.selectedImages]);

  function change(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function selectImages(event) {
    const files = Array.from(event.target.files || []);
    const oversizedFile = files.find((file) => file.size > MAX_IMAGE_SIZE);

    if (oversizedFile) {
      setError(`${oversizedFile.name} is larger than 4 MB.`);
      event.target.value = "";
      return;
    }
    if (form.images.length + form.selectedImages.length + files.length > 5) {
      setError("You can add up to 5 images per listing.");
      event.target.value = "";
      return;
    }

    setError("");
    setForm((current) => ({
      ...current,
      selectedImages: [...current.selectedImages, ...files],
    }));

    event.target.value = "";
  }
  function removeExistingImage(indexToRemove) {
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, index) => index !== indexToRemove),
    }));
  }

  function removeSelectedImage(indexToRemove) {
    setForm((current) => ({
      ...current,
      selectedImages: current.selectedImages.filter(
        (_, index) => index !== indexToRemove,
      ),
    }));
  }
  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { token } = readSession();
      const uploadedImages =
        form.selectedImages.length > 0
          ? (await uploadBookImages(token, form.selectedImages)).images
          : [];

      const details = {
        title: form.title,
        author: form.author,
        category: form.category,
        condition: form.condition,
        price: Number(form.price),
        description: form.description,
        images: [...form.images, ...uploadedImages],
      };
      const result = editing
        ? await updateBook(token, bookId, details)
        : await createBook(token, details);
      const bookPathId = result.book?.slug || result.book?._id || bookId;
      router.push("/books/" + bookPathId);
    } catch (err) {
      setError(err.message || "Could not save this listing.");
    } finally {
      setSaving(false);
    }
  }
  if (loading)
    return (
      <main
        id="main-content"
        className="mx-auto min-h-[380px] w-full max-w-[940px] px-4 py-24 text-sm text-[#777c73] sm:px-8"
      >
        Loading your listing...
      </main>
    );
  const inputClass =
    "min-h-11 w-full rounded-md border border-[#e2e0d7] bg-[#fffefa] px-3 text-sm text-[#1b3023] placeholder:text-[#dbdbdb] placeholder:font-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]";
  const labelClass = "grid gap-1.5 text-xs font-semibold text-[#3d4b40]";
  const authorSuggestions = findAuthorSuggestions(form.author, knownAuthors);
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[940px] px-4 py-7 pb-16 sm:px-8 sm:py-10"
    >
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-xs text-[#708073] hover:text-[#245d3d]"
      >
        <FiArrowLeft className="h-3.5 w-3.5" />
        Back to your listings
      </Link>
      <div className="my-5">
        <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
          {editing ? "A little update" : "Pass a story along"}
        </span>
        <h1 className="mb-2 mt-2 font-serif text-4xl font-semibold tracking-tight">
          {editing ? "Edit book listing" : "Add a new book"}
        </h1>
        <p className="m-0 text-sm text-[#536258]">
          {editing
            ? "Update the details so the next reader knows what to expect."
            : "Share the details and help your book find its next reader."}
        </p>
      </div>
      {error && (
        <p
          className="rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-3 text-sm text-[#8d332a]"
          role="alert"
        >
          {error}
        </p>
      )}
      <form
        className="rounded-xl border border-[#e6e2d8] bg-white p-4 sm:p-7"
        onSubmit={submit}
      >
        <section>
          <h2 className="mb-4 font-serif text-xl font-semibold">
            About the book
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Book title *
              <input
                className={inputClass}
                name="title"
                value={form.title}
                onChange={change}
                placeholder="e.g. The Alchemist"
                required
              />
            </label>
            <label className={labelClass}>
              Author *
              <span className="relative block">
                <input
                  className={inputClass}
                  name="author"
                  value={form.author}
                  onChange={(event) => {
                    change(event);
                    setAuthorSuggestionsOpen(true);
                  }}
                  onFocus={() => setAuthorSuggestionsOpen(true)}
                  onBlur={() => setAuthorSuggestionsOpen(false)}
                  autoComplete="off"
                  aria-autocomplete="list"
                  aria-expanded={
                    authorSuggestionsOpen && authorSuggestions.length > 0
                  }
                  aria-controls="author-suggestions"
                  placeholder="Author name"
                  required
                />
                {authorSuggestionsOpen && authorSuggestions.length > 0 && (
                  <ul
                    className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 m-0 max-h-56 list-none overflow-y-auto rounded-xl border border-[#e6e2d8] bg-[#fffdf8] p-1.5 shadow-[0_14px_32px_#1b302322]"
                    id="author-suggestions"
                    role="listbox"
                    aria-label="Author suggestions"
                  >
                    {authorSuggestions.map((author) => (
                      <li key={author}>
                        <button
                          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#34463a] transition hover:bg-[#eff3eb] hover:text-[#245d3d]"
                          type="button"
                          role="option"
                          aria-selected="false"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            setForm((current) => ({ ...current, author }));
                            setAuthorSuggestionsOpen(false);
                          }}
                        >
                          <span>{author}</span>
                          <span className="shrink-0 text-[10px] font-normal text-[#7b877b]">
                            Use this author
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </span>
              <span className="font-normal text-[10px] text-[#7b877b]">
                Suggestions are based on authors already listed here.
              </span>
            </label>
            <label className={labelClass}>
              Category *
              <select
                className={inputClass}
                name="category"
                value={form.category}
                onChange={change}
                required
              >
                <option value="">Choose category</option>
                <option>Fiction</option>
                <option>Academic</option>
                <option>Business</option>
                <option>Self Help</option>
                <option>Comics</option>
                <option>Horror</option>
                <option>History</option>
                <option>Politics</option>
                <option>Philosophy</option>
              </select>
            </label>
            <label className={labelClass}>
              Condition *
              <select
                className={inputClass}
                name="condition"
                value={form.condition}
                onChange={change}
                required
              >
                <option value="">Choose condition</option>
                <option>Like New</option>
                <option>Very Good</option>
                <option>Good</option>
                <option>Acceptable</option>
              </select>
            </label>
            <label className={labelClass}>
              Price (PKR) *
              <span className="relative">
                <span className="absolute left-3 top-3 text-xs text-[#7e867c]">
                  Rs.
                </span>
                <input
                  className={inputClass + " pl-10"}
                  name="price"
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={change}
                  placeholder="0"
                  required
                />
              </span>
            </label>
          </div>
          <label className={labelClass + " mt-4"}>
            Description *
            <textarea
              className={inputClass + " min-h-28 resize-y py-3"}
              name="description"
              value={form.description}
              onChange={change}
              placeholder="Atomic Habits by James Clear – Paperback – Hardcover Edition
Like New Condition!
Selling my copy of Atomic Habits by James Clear. The book was bought recently and has only been read once, with no bent pages or highlights.
Features:
• International Bestselling Book
• Crisp, Clean Pages with No Markings
• Easy-to-Read Font & High-Quality Print

Condition: 10/10 – Almost Brand New
Format: Paperback / Hardcover
Language: English
Pages: 320 Pages
Serious buyers only. Contact for details."
              rows="5"
              required
            />
          </label>
        </section>
        <section className="mt-7 border-t border-[#e6e2d8] pt-6">
          <h2 className="mb-2 inline-flex items-center gap-2 font-serif text-xl font-semibold">
            <FiImage className="h-5 w-5 text-[#4e7058]" />
            Book photos
          </h2>
          <p className="mb-4 text-xs text-[#777c73]">
            Choose up to 5 JPG, PNG, or WebP images. Each image can be up to 4
            MB.
          </p>
          <label className={labelClass}>
            Select book images
            <input
              className={inputClass + " py-2"}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={selectImages}
            />
          </label>
          <p className="mt-3 text-xs text-[#777c73]">
            {form.images.length} saved image(s), {form.selectedImages.length}{" "}
            new image(s).
          </p>

          {(form.images.length > 0 || form.selectedImages.length > 0) && (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {form.images.map((src, index) =>
                src ? (
                  <div
                    className="relative aspect-[3/4] overflow-hidden rounded-lg border border-[#e6e2d8] bg-[#f3f1e9]"
                    key={src + index}
                  >
                    <Image
                      className="h-full w-full object-contain p-2"
                      src={src}
                      alt={`Saved book image ${index + 1}`}
                      width={160}
                      height={210}
                      unoptimized
                    />

                    <button
                      className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-white text-[#8d332a] shadow hover:bg-[#fff0ee]"
                      type="button"
                      onClick={() => removeExistingImage(index)}
                      aria-label={`Remove saved image ${index + 1}`}
                    >
                      <FiX className="h-4 w-4" />
                    </button>
                  </div>
                ) : null,
              )}

              {form.selectedImages.map((file, index) =>
                selectedPreviews[index] ? (
                  <div
                    className="relative aspect-[3/4] overflow-hidden rounded-lg border border-[#e6e2d8] bg-[#f3f1e9]"
                    key={file.name + index}
                  >
                    <Image
                      className="h-full w-full object-contain p-2"
                      src={selectedPreviews[index]}
                      alt={`Selected book image: ${file.name}`}
                      width={160}
                      height={210}
                      unoptimized
                    />

                    <button
                      className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-white text-[#8d332a] shadow hover:bg-[#fff0ee]"
                      type="button"
                      onClick={() => removeSelectedImage(index)}
                      aria-label={`Remove selected image ${file.name}`}
                    >
                      <FiX className="h-4 w-4" />
                    </button>
                  </div>
                ) : null,
              )}
            </div>
          )}
        </section>
        <div className="mt-7 flex justify-end gap-2">
          <Link
            className="inline-flex min-h-11 items-center rounded-lg border border-[#b6b9ae] px-5 text-sm font-semibold hover:bg-[#f3f6ef]"
            href="/dashboard"
          >
            Cancel
          </Link>
          <button
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#245d3d] px-5 text-sm font-semibold text-white hover:bg-[#163d29] disabled:opacity-60"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editing
                ? "Save changes"
                : "Publish listing"}{" "}
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </main>
  );
}
