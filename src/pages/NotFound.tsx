import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import PageLayout from "@/components/PageLayout";
import { Button, Container, PageHeader, Section } from "@/design-system";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <PageLayout>
      <Section>
        <Container className="text-center">
          <PageHeader align="center" size="xl" eyebrow="404" title="This page has wandered off" lead="The page you are looking for doesn't exist or has moved." className="mb-10" />
          <Button asChild size="lg">
            <Link to="/">Return home</Link>
          </Button>
        </Container>
      </Section>
    </PageLayout>
  );
};

export default NotFound;
