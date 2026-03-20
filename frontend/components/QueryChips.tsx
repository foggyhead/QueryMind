"use client";

interface QueryChipsProps {
  onSelect: (question: string) => void;
  compact?: boolean;
}

export const EXAMPLE_QUERIES = [
  "Top 5 best selling products",
  "Users who spent the most",
  "Revenue this month vs last month",
  "All pending orders",
  "Country with most users",
  "Average order value by category",
  "Users who never ordered",
  "Products with low stock",
];

export default function QueryChips({ onSelect, compact = false }: QueryChipsProps) {
  return (
    <div className={`flex flex-wrap gap-2 ${compact ? "" : "mt-2"}`}>
      {EXAMPLE_QUERIES.map((query) => (
        <button
          key={query}
          className="chip"
          onClick={() => onSelect(query)}
        >
          {query}
        </button>
      ))}
    </div>
  );
}
