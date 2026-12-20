export interface InquiryPayload {
  kind: "stay" | "property";
  source: string;
  name: string;
  email: string;
  dates?: string;
  guests?: number;
  identityId?: string;
  identityName?: string;
  villa?: { id: string; name: string; location: string; country: string };
  propertyLocation?: string;
  propertyUrl?: string;
  message?: string;
}

const endpoint = import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined;

/** Send to the configured endpoint; never report local success when no service is connected. */
export const submitInquiry = async (payload: InquiryPayload): Promise<void> => {
  if (!endpoint) throw new Error("inquiry_endpoint_not_configured");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, submittedAt: new Date().toISOString() }),
  });
  if (!response.ok) throw new Error("inquiry_http_" + response.status);
};
