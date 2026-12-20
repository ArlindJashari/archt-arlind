import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import PageLayout from "@/components/PageLayout";
import { identities, identityById } from "@/data/taste/identities";
import { villas } from "@/data/villas";
import { format, isValid, parseISO } from "date-fns";
import { OFF_SEASON_DISCOUNT, monthNames } from "@/lib/search";
import { markRequested, stayLabel } from "@/lib/booking";
import { submitInquiry } from "@/lib/inquiry";
import { track } from "@/lib/analytics";
import { Button, Container, Field, PageHeader, Section, SelectField, TextArea, TextField } from "@/design-system";

const empty = { name: "", email: "", dates: "", guests: "", identity: "", location: "", link: "", message: "" };

const ContactPage = () => {
  const [searchParams] = useSearchParams();
  const owner = searchParams.get("topic") === "property";
  const offerVilla = villas.find((v) => v.id === searchParams.get("villa"));
  const offerMonth = monthNames[Number(searchParams.get("offer")) - 1];
  const from = parseISO(searchParams.get("from") ?? "");
  const to = parseISO(searchParams.get("to") ?? "");
  const guests = Number(searchParams.get("guests")) || undefined;
  const linkedIdentity = identityById(searchParams.get("identity") ?? "");
  const note = searchParams.get("note")?.trim();
  const [formData, setFormData] = useState(() => {
    const base = { ...empty, identity: linkedIdentity?.name ?? "", guests: guests ? String(guests) : "" };
    if (offerVilla && offerMonth) {
      return {
        ...base,
        dates: offerMonth,
        message: ["I'd like to stay at " + offerVilla.name + " in " + offerMonth + ", at the off-season rate (" + Math.round(OFF_SEASON_DISCOUNT * 100) + "% less).", note ? "Additional preferences: " + note : ""].filter(Boolean).join("\n\n"),
      };
    }
    const dates = isValid(from) && isValid(to)
      ? stayLabel({ from, to })
      : isValid(from)
        ? format(from, "d MMM yyyy")
        : "";
    if (offerVilla) {
      const who = base.guests ? ", for " + base.guests + " guests" : "";
      return {
        ...base,
        dates,
        message: ["I'd like to enquire about " + offerVilla.name + (dates ? " for " + dates : "") + who + ".", note ? "Additional preferences: " + note : ""].filter(Boolean).join("\n\n"),
      };
    }
    return base;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) =>
    setFormData((current) => ({ ...current, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const selectedIdentity = identities.find((item) => item.name === formData.identity);
    const source = searchParams.get("source") ?? (owner ? "property-owner" : offerVilla ? "villa-page" : "contact");

    try {
      await submitInquiry({
        kind: owner ? "property" : "stay",
        source,
        name: formData.name.trim(),
        email: formData.email.trim(),
        dates: formData.dates.trim() || undefined,
        guests: Number(formData.guests) || undefined,
        identityId: selectedIdentity?.id,
        identityName: formData.identity || undefined,
        villa: offerVilla ? {
          id: offerVilla.id,
          name: offerVilla.name,
          location: offerVilla.location,
          country: offerVilla.country,
        } : undefined,
        propertyLocation: formData.location.trim() || undefined,
        propertyUrl: formData.link.trim() || undefined,
        message: formData.message.trim() || undefined,
      });

      if (offerVilla && !owner) {
        markRequested(offerVilla.id, {
          from: isValid(from) ? from : undefined,
          to: isValid(to) ? to : undefined,
          guests: Number(formData.guests) || guests || Math.min(2, offerVilla.guests),
        });
      }

      track("inquiry_submit", {
        kind: owner ? "property" : "stay",
        source,
        villaId: offerVilla?.id,
        identityId: selectedIdentity?.id,
      });
      toast.success(owner
        ? "Your property enquiry has been sent. Our curators will be in touch."
        : "Your enquiry has been sent. Our team will be in touch within 24 hours.");
      setFormData({ ...empty, identity: linkedIdentity?.name ?? "" });
    } catch (error) {
      const notConfigured = error instanceof Error && error.message === "inquiry_endpoint_not_configured";
      toast.error(notConfigured
        ? "Enquiry delivery is not configured yet. Your details have not been sent."
        : "We couldn't send your enquiry. Your details are still here. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout>
      <Section>
        <Container className="max-w-3xl">
          <PageHeader
            eyebrow={owner ? "For property owners" : "Contact"}
            title={owner ? "Onboard your property" : "Plan my stay"}
            lead={
              owner
                ? "archtaste is a curated portfolio, not a marketplace. Tell us about your villa and our curators will review it against our five criteria: architecture, design language, atmosphere, spatial experience and hospitality."
                : "Tell us about your ideal stay and we'll reply with a tailored recommendation within 24 hours."
            }
          />

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Field label="Name">{(p) => <TextField required autoComplete="name" value={formData.name} onChange={set("name")} {...p} />}</Field>
              <Field label="Email">{(p) => <TextField type="email" required autoComplete="email" value={formData.email} onChange={set("email")} {...p} />}</Field>
            </div>

            {owner ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Field label="Property location">{(p) => <TextField required placeholder="e.g. Comporta, Portugal" value={formData.location} onChange={set("location")} {...p} />}</Field>
                <Field label="Website or listing link">{(p) => <TextField type="url" placeholder="https://" value={formData.link} onChange={set("link")} {...p} />}</Field>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Field label="Preferred dates">{(p) => <TextField placeholder="e.g. July 15–22" value={formData.dates} onChange={set("dates")} {...p} />}</Field>
                  <Field label="Number of guests">{(p) => <TextField inputMode="numeric" value={formData.guests} onChange={set("guests")} {...p} />}</Field>
                </div>

                <Field label="Spatial identity">
                  {(p) => (
                    <SelectField value={formData.identity} onChange={set("identity")} {...p}>
                      <option value="">Not sure yet</option>
                      {identities.map((identity) => (
                        <option key={identity.id} value={identity.name}>{identity.name}</option>
                      ))}
                    </SelectField>
                  )}
                </Field>
              </>
            )}

            <Field label={owner ? "Tell us about your property" : "Tell us about your ideal stay"}>
              {(p) => (
                <TextArea
                  rows={5}
                  value={formData.message}
                  onChange={set("message")}
                  placeholder={owner ? "The architect, the materials, the setting, what makes it special..." : "What matters most to you? Architecture, privacy, family, celebrations..."}
                  className="resize-none"
                  {...p}
                />
              )}
            </Field>

            <Button type="submit" size="lg" className="mt-2 self-start" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : owner ? "Submit your property" : "Send inquiry"}
            </Button>
          </form>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ContactPage;
