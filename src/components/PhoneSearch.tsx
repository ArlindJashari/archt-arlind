import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

/**
 * The home page's search pill, kept under the header on every page. A line sent from here opens the home search with
 * it written, so there is one search. On the home page itself the pill goes back up to the real line.
 */
export const PhoneSearch = () => {
  const [line, setLine] = useState("");
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const pill = "flex h-11 w-full items-center gap-2 bg-ink/[0.07] px-3 text-body text-ink-soft";
  const icon = <Search aria-hidden className="size-5 shrink-0" strokeWidth={2} />;

  if (pathname === "/") {
    const toLine = () => {
      window.scrollTo(0, 0);
      document.querySelector<HTMLTextAreaElement>("[data-hero-search] textarea")?.focus({ preventScroll: true });
    };
    return (
      <button type="button" onClick={toLine} className={pill}>
        {icon}
        Search villas
      </button>
    );
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(line.trim() ? `/?q=${encodeURIComponent(line.trim())}` : "/collections");
  };
  return (
    <form role="search" onSubmit={submit} className={pill}>
      {icon}
      <input
        type="search"
        enterKeyHint="search"
        aria-label="Search villas"
        placeholder="Search villas, places, feelings"
        value={line}
        maxLength={240}
        onChange={(e) => setLine(e.target.value)}
        className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-soft"
      />
    </form>
  );
};
