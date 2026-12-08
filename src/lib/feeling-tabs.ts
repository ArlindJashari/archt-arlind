import { feelingName } from "@/components/VillaFilterFields";
import { feelings } from "@/data/villas";
import type { FeedTab } from "@/design-system";

/** The phone header's tabs where a page has none of its own: a first tab, then every feeling's collection. */
export const feelingTabs = (first: FeedTab): FeedTab[] => [first, ...feelings.map((f) => ({ label: feelingName(f.id), to: `/collections?feeling=${f.id}` }))];
