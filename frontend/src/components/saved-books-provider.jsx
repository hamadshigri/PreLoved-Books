"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getSavedBooks,
  getSessionTokenSnapshot,
  removeSavedBook,
  saveBookForLater,
  subscribeToSession,
} from "@/services/api";

const SavedBooksContext = createContext(null);

export function SavedBooksProvider({ children }) {
  const token = useSyncExternalStore(
    subscribeToSession,
    getSessionTokenSnapshot,
    () => "",
  );
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [savedBooks, setSavedBooks] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [savedLoadError, setSavedLoadError] = useState("");
  const [busyBookIds, setBusyBookIds] = useState([]);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      setSavedBooks([]);
      setSavedLoadError("");
      setLoadingSaved(false);
      return;
    }

    let ignore = false;
    setLoadingSaved(true);
    setSavedLoadError("");
    getSavedBooks(token)
      .then((data) => {
        if (!ignore) setSavedBooks(data.books || []);
      })
      .catch((error) => {
        if (!ignore) {
          setSavedBooks([]);
          setSavedLoadError(error.message || "Could not load your saved books.");
        }
      })
      .finally(() => {
        if (!ignore) setLoadingSaved(false);
      });

    return () => {
      ignore = true;
    };
  }, [hydrated, refreshCount, token]);

  const isSaved = useCallback(
    (bookId) => savedBooks.some((book) => book?._id === bookId),
    [savedBooks],
  );

  const toggleSavedBook = useCallback(
    async (book) => {
      const currentlySaved = savedBooks.some((saved) => saved?._id === book._id);
      setBusyBookIds((current) => [...current, book._id]);
      try {
        if (currentlySaved) {
          await removeSavedBook(token, book._id);
          setSavedBooks((current) => current.filter((saved) => saved?._id !== book._id));
        } else {
          await saveBookForLater(token, book._id);
          setSavedBooks((current) => [
            book,
            ...current.filter((saved) => saved?._id !== book._id),
          ]);
        }
        setSavedLoadError("");
      } finally {
        setBusyBookIds((current) => current.filter((id) => id !== book._id));
      }
    },
    [savedBooks, token],
  );

  return (
    <SavedBooksContext.Provider
      value={{
        savedBooks,
        loadingSaved,
        savedLoadError,
        busyBookIds,
        isSaved,
        toggleSavedBook,
        isSignedIn: Boolean(token),
        hydrated,
        retrySavedBooks: () => setRefreshCount((current) => current + 1),
      }}
    >
      {children}
    </SavedBooksContext.Provider>
  );
}

export function useSavedBooks() {
  const context = useContext(SavedBooksContext);
  if (!context) {
    throw new Error("useSavedBooks must be used inside SavedBooksProvider.");
  }
  return context;
}
