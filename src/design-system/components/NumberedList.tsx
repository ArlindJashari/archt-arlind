import { cn } from "../cn";

export interface NumberedListItem {
  title: string;
  description?: string;
}

export interface NumberedListProps {
  items: NumberedListItem[];
  /** "stacked": number, then title over description. "columns": title and description side by side from md up. */
  layout?: "stacked" | "columns";
  className?: string;
}

/** Hairline-separated, numbered rows: criteria, steps, reasons. */
export const NumberedList = ({ items, layout = "stacked", className }: NumberedListProps) => (
  <ol className={cn("divide-y divide-ink/10 border-y border-ink/10", className)}>
    {items.map((item, i) => (
      <li key={item.title} className={cn("py-6", layout === "columns" ? "grid gap-3 md:grid-cols-12 md:gap-6 md:py-8" : "flex items-start gap-6")}>
        <span className={cn("w-6 shrink-0 text-micro tabular-nums text-ink-subtle", layout === "stacked" ? "mt-1.5" : "md:col-span-1 md:mt-1.5")}>{String(i + 1).padStart(2, "0")}</span>
        {layout === "columns" ? (
          <>
            <h3 className="text-title md:col-span-4">{item.title}</h3>
            {item.description && <p className="text-body text-ink-soft md:col-span-7">{item.description}</p>}
          </>
        ) : (
          <div>
            <h3 className="text-title">{item.title}</h3>
            {item.description && <p className="mt-1 text-small text-ink-soft">{item.description}</p>}
          </div>
        )}
      </li>
    ))}
  </ol>
);
