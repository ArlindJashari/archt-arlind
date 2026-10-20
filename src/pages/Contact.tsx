import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { toast } from "sonner";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    dates: "",
    guests: "",
    taste: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Thank you. Our team will be in touch within 24 hours.");
    setFormData({ name: "", email: "", dates: "", guests: "", taste: "", message: "" });
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="pt-20 md:pt-24 section-padding">
        <div className="max-w-3xl mx-auto">
          <p className="text-label mb-4">Contact</p>
          <h1 className="text-editorial-lg mb-6">Plan My Stay</h1>
          <p className="text-body-refined text-muted-foreground max-w-xl mb-16">
            Tell us about your ideal stay and our concierge team will craft a tailored recommendation within 24 hours.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="text-label block mb-2">Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-body-refined focus:outline-none focus:border-foreground transition-colors"
                />
              </div>
              <div>
                <label className="text-label block mb-2">Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-body-refined focus:outline-none focus:border-foreground transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="text-label block mb-2">Preferred Dates</label>
                <input
                  type="text"
                  placeholder="e.g. July 15–22"
                  value={formData.dates}
                  onChange={(e) => setFormData({ ...formData, dates: e.target.value })}
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-body-refined focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/40"
                />
              </div>
              <div>
                <label className="text-label block mb-2">Number of Guests</label>
                <input
                  type="text"
                  value={formData.guests}
                  onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-body-refined focus:outline-none focus:border-foreground transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="text-label block mb-2">Taste Preference</label>
              <select
                value={formData.taste}
                onChange={(e) => setFormData({ ...formData, taste: e.target.value })}
                className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-body-refined focus:outline-none focus:border-foreground transition-colors"
              >
                <option value="">Select a taste archetype</option>
                <option value="Minimal Zen">Minimal Zen</option>
                <option value="Mediterranean Soul">Mediterranean Soul</option>
                <option value="Modern Statement">Modern Statement</option>
                <option value="Nature Immersion">Nature Immersion</option>
                <option value="Sculptural Escape">Sculptural Escape</option>
                <option value="Art House Living">Art House Living</option>
                <option value="Family Sanctuary">Family Sanctuary</option>
                <option value="Secluded Luxury">Secluded Luxury</option>
              </select>
            </div>

            <div>
              <label className="text-label block mb-2">Tell Us About Your Ideal Stay</label>
              <textarea
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-body-refined focus:outline-none focus:border-foreground transition-colors resize-none"
                placeholder="What matters most to you? Architecture, privacy, family, celebrations..."
              />
            </div>

            <button type="submit" className="bg-primary text-primary-foreground px-7 py-3.5 rounded-xl text-sm font-semibold self-start hover:opacity-90 transition-opacity mt-4">
              Send Inquiry
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContactPage;
