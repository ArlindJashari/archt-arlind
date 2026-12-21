import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import PageLayout from "@/components/PageLayout";
import { tasteArchetypes, villas } from "@/data/villas";
import { format, isValid, parseISO } from "date-fns";
import { OFF_SEASON_DISCOUNT, monthNames } from "@/lib/search";
import { markRequested, stayLabel } from "@/lib/booking";
import { Button, Container, Field, PageHeader, Section, SelectField, TextArea, TextField } from "@/design-system";

const empty = { name: "", email: "", dates: "", guests: "", taste: "", location: "", link: "", message: "" };

const ContactPage = () => {
  const [searchParams] = useSearchParams();
  // ?topic=property turns the page into the property-owner enquiry.
  const owner = searchParams.get("topic") === "property";
  // ?villa=<id> comes from a villa page: with &offer=<month> from an off-season offer, with &from, &to and
  // &guests from its booking bar. Either way the request is written out for the guest.
  const offerVilla = villas.find((v) => v.id === searchParams.get("villa"));
  const offerMonth = monthNames[Number(searchParams.get("offer")) - 1];
  const from = parseISO(searchParams.get("from") ?? "");
  const to = parseISO(searchParams.get("to") ?? "");
  const guests = Number(searchParams.get("guests")) || undefined;
  const [formData, setFormData] = useState(() => {
    if (offerVilla && offerMonth) {
      return { ...empty, dates: offerMonth, message: `I'd like to stay at ${offerVilla.name} in ${offerMonth}, at the off-season rate (${Math.round(OFF_SEASON_DISCOUNT * 100)}% less).` };
    }
    if (offerVilla && isValid(from) && isValid(to)) {
      const dates = stayLabel({ from, to });
      const who = guests ? `, for ${guests} ${guests === 1 ? "guest" : "guests"}` : "";
      return { ...empty, dates, guests: guests ? String(guests) : "", message: `I'd like to book ${offerVilla.name}, ${dates} ${format(to, "yyyy")}${who}.` };
    }
    return empty;
  });
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) => setFormData({ ...formData, [key]: e.target.value });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.success(owner ? "Thank you. Our curators will review your property and be in touch." : "Thank you. Our team will be in touch within 24 hours.");
    // A request for a villa is remembered for the visit, so its page says it is with us rather than asking again.
    if (offerVilla && !owner) markRequested(offerVilla.id, { from: isValid(from) ? from : undefined, to: isValid(to) ? to : undefined, guests: guests ?? Math.min(2, offerVilla.guests) });
    setFormData(empty);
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

                <Field label="Taste preference">
                  {(p) => (
                    <SelectField
                      value={formData.taste}
                      onValueChange={(taste) => setFormData({ ...formData, taste })}
                      placeholder="Select a taste archetype"
                      clearLabel={formData.taste ? "No specific preference" : undefined}
                      options={tasteArchetypes.map((a) => ({
                        value: a.name,
                        label: a.name,
                        description: a.descriptor,
                      }))}
                      {...p}
                    />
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

            <Button type="submit" size="lg" className="mt-2 self-start">
              {owner ? "Submit your property" : "Send inquiry"}
            </Button>
          </form>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ContactPage;
