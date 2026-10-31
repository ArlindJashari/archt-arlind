import { useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import PageLayout from "@/components/PageLayout";
import { tasteArchetypes, villas } from "@/data/villas";
import { OFF_SEASON_DISCOUNT, monthNames } from "@/lib/search";
import { Button, Container, Field, PageHeader, Section, SelectField, TextArea, TextField } from "@/design-system";

const empty = { name: "", email: "", dates: "", guests: "", taste: "", location: "", link: "", message: "" };

const ContactPage = () => {
  const [searchParams] = useSearchParams();
  // ?topic=property turns the page into the property-owner enquiry.
  const owner = searchParams.get("topic") === "property";
  // ?villa=<id>&offer=<month> comes from an off-season offer: the request is written for the guest.
  const offerVilla = villas.find((v) => v.id === searchParams.get("villa"));
  const offerMonth = monthNames[Number(searchParams.get("offer")) - 1];
  const [formData, setFormData] = useState(() =>
    offerVilla && offerMonth
      ? { ...empty, dates: offerMonth, message: `I'd like to stay at ${offerVilla.name} in ${offerMonth}, at the off-season rate (${Math.round(OFF_SEASON_DISCOUNT * 100)}% less).` }
      : empty
  );
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) => setFormData({ ...formData, [key]: e.target.value });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.success(owner ? "Thank you. Our curators will review your property and be in touch." : "Thank you. Our team will be in touch within 24 hours.");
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
                : "Tell us about your ideal stay and our concierge team will craft a tailored recommendation within 24 hours."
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
                    <SelectField value={formData.taste} onChange={set("taste")} {...p}>
                      <option value="">Select a taste archetype</option>
                      {tasteArchetypes.map((a) => (
                        <option key={a.name} value={a.name}>
                          {a.name}
                        </option>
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
