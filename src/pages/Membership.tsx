import { useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import { subscribe } from "@/lib/subscribe";
import { Button, Container, Field, PageHeader, Section, Text, TextField } from "@/design-system";

/** Membership and sign in. There are no accounts yet, so both say so and take an email: no password is asked for. */
const Membership = () => {
  const signingIn = useLocation().pathname === "/sign-in";
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("loading");
    try {
      await subscribe(email.trim(), signingIn ? "sign-in" : "membership");
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <PageLayout>
      <Section>
        <Container className="max-w-xl">
          <PageHeader
            align="center"
            title={signingIn ? "Sign in" : "Membership"}
            lead="Member accounts are opening soon. Leave your email to hear first about new villas, travel stories and private offers."
          />
          {state === "done" ? (
            <Text role="status" className="text-center">
              Thank you. You're on the list.
            </Text>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <Field label="Email">{(p) => <TextField type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} {...p} />}</Field>
              <Button type="submit" size="lg" disabled={state === "loading"}>
                Keep me posted
              </Button>
              {state === "error" && (
                <Text role="alert" variant="small" className="text-center text-danger">
                  Something went wrong. Please try again.
                </Text>
              )}
            </form>
          )}
        </Container>
      </Section>
    </PageLayout>
  );
};

export default Membership;
