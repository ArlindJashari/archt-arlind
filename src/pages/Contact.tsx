import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import PageLayout from "@/components/PageLayout";
import { tasteArchetypes } from "@/data/villas";
import { Button, Container, Field, PageHeader, Section, SelectField, TextArea, TextField } from "@/design-system";

const empty = { name: "", email: "", dates: "", guests: "", taste: "", message: "" };

const ContactPage = () => {
  const [formData, setFormData] = useState(empty);
  const set = (key: keyof typeof empty) => (e: { target: { value: string } }) => setFormData({ ...formData, [key]: e.target.value });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.success("Thank you. Our team will be in touch within 24 hours.");
    setFormData(empty);
  };

  return (
    <PageLayout>
      <Section>
        <Container className="max-w-3xl">
          <PageHeader
            eyebrow="Contact"
            title="Plan my stay"
            lead="Tell us about your ideal stay and our concierge team will craft a tailored recommendation within 24 hours."
          />

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Field label="Name">{(p) => <TextField required autoComplete="name" value={formData.name} onChange={set("name")} {...p} />}</Field>
              <Field label="Email">{(p) => <TextField type="email" required autoComplete="email" value={formData.email} onChange={set("email")} {...p} />}</Field>
            </div>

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

            <Field label="Tell us about your ideal stay">
              {(p) => <TextArea rows={5} value={formData.message} onChange={set("message")} placeholder="What matters most to you? Architecture, privacy, family, celebrations..." className="resize-none" {...p} />}
            </Field>

            <Button type="submit" size="lg" className="mt-2 self-start">
              Send inquiry
            </Button>
          </form>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default ContactPage;
