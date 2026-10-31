// Shared wording for a search's controls and results.

/** €25k, €900. */
export const euros = (n: number) => `€${n >= 1000 ? `${Math.round(n / 1000)}k` : n}`;

/** "1 villa", "5 villas". */
export const villaCount = (n: number) => `${n} ${n === 1 ? "villa" : "villas"}`;
