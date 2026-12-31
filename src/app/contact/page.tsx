import { AgentReadable, AgentLink } from "@/components/agent-readable";
import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { TallyForm } from "@/components/tally-form";
import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { notFound } from "next/navigation";
import { isPublicPageVisible } from "@/lib/public-page-visibility";
import { contactFormUrl } from "@/lib/contact-form-url";
import { bookingUrl } from "@/lib/booking";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Aman Sagar for software engineering roles, referrals, AI agent projects, RAG systems, and GenAI product work.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact | Aman Sagar",
    description:
      "Reach Aman Sagar for software engineering roles, referrals, AI agent projects, RAG systems, and product engineering work.",
    url: "/contact",
    type: "website",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact | Aman Sagar",
    description:
      "Reach Aman Sagar for software engineering roles, referrals, AI agent projects, RAG systems, and product engineering work.",
    images: ["/opengraph-image"],
  },
};

export default async function ContactPage() {
  if (!(await isPublicPageVisible("/contact"))) notFound();
  const { contactEmail } = await getPublicSiteSettings();
  const description = "Reach out for software engineering roles, AI product work, referrals, or just to talk through an interesting system problem.";
  return (
    <main className="studio-read page-shell">
      <AgentReadable schema="ContactPage" className="page-section" data={{ id: "contact", title: "Contact", url: "/contact", description, fields: { Email: contactEmail, "Contact form": contactFormUrl }, structuredData: { email: contactEmail } }}>
        <PageHeader
          eyebrow="Contact"
          illustration="contact"
          title="contact."
          description={description}
          meta="Open to thoughtful work"
        />
        <div className="px-4 py-3">
          <p className="text-muted-foreground mt-4 text-sm">
            {/* Keep this address server-rendered. Disable Cloudflare Email Address Obfuscation for /contact. */}
            Direct email:{" "}
            <AgentLink
              label="Send email" action="send-email"
              href={`mailto:${contactEmail}`}
              className="footer-link text-foreground"
            >
              {contactEmail}
            </AgentLink>
          </p>
          <p className="text-muted-foreground mt-2 text-sm">
            Prefer to talk?{" "}
            <AgentLink label="Book a call" action="open-link" href={bookingUrl} className="footer-link text-foreground" target="_blank" rel="noopener noreferrer">
              Book a 30-minute call
            </AgentLink>
          </p>
        </div>
        <div className="p-4">
          <TallyForm />
        </div>
      </AgentReadable>
    </main>
  );
}
