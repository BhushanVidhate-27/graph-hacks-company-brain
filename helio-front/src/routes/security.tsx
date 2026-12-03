import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  LockKeyhole,
  Globe,
  Users,
  Bug,
  History,
  ScanSearch,
  Mail,
} from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Security — How Mapple protects company knowledge" },
      {
        name: "description",
        content:
          "How Mapple approaches encryption, data residency, access controls, vulnerability disclosure, incident transparency, and security assessments.",
      },
      { property: "og:title", content: "Mapple Security" },
      {
        property: "og:description",
        content:
          "Security practices for protecting company knowledge — encryption, access controls, disclosure, and assessments.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Security,
});

const items = [
  {
    icon: ShieldCheck,
    title: "Certifications and compliance",
    body: "Mapple is in early access and does not yet claim SOC 2, ISO 27001, GDPR, or HIPAA certifications. As the platform matures, we plan to pursue independent audits and certifications appropriate to customer needs and clearly document what each certification covers.",
    note: "Status: not yet certified — roadmap and scope will be published as programs begin.",
  },
  {
    icon: LockKeyhole,
    title: "Data encryption",
    body: "Customer data is protected in transit using TLS for connections between clients, integrations, and Mapple services. Data stored by Mapple is encrypted at rest using industry-standard encryption provided by our infrastructure and database platforms, with keys managed by the underlying cloud providers.",
    note: "Plain language: information is scrambled while moving over the network and while stored on disk.",
  },
  {
    icon: Globe,
    title: "Data residency",
    body: "Mapple is designed to keep customer knowledge isolated per tenant. During early access, data is processed and stored in our primary hosted regions; specific residency locations and regional hosting options will be documented as they become available for Business and enterprise customers.",
    note: "Regional options: planned — details will be shared before production onboarding where required.",
  },
  {
    icon: Users,
    title: "Access controls",
    body: "Access to customer data is limited to authorized personnel who need it to operate, support, or secure the service. Mapple is built around strict multi-tenant separation, role-based access, and permission-aware answers so people and connected AI tools only see knowledge they are allowed to access.",
    note: "Controls include least-privilege access, authenticated service access, and tenant isolation by design.",
  },
  {
    icon: Bug,
    title: "Vulnerability disclosure",
    body: "We welcome responsible reports of potential security issues. If you discover a vulnerability, contact us with steps to reproduce and relevant details so we can investigate and remediate promptly. A formal responsible disclosure policy and dedicated security reporting channel will be published as we expand our security program.",
    note: "Use the contact page to report an issue to Mapple. Include steps to reproduce and relevant details.",
  },
  {
    icon: History,
    title: "Incident history",
    body: "Transparency matters. If a security incident affecting customer data is confirmed, we will disclose relevant details, dates, impact, and resolution steps to affected customers. As of now, there are no disclosed customer-data security incidents to report.",
    note: "Current status: no disclosed security incidents.",
  },
  {
    icon: ScanSearch,
    title: "Penetration testing",
    body: "Independent security reviews and penetration testing are part of our planned security roadmap. We intend to work with qualified third parties, track remediation, and make summary details (including recency) available, with fuller reports shareable under appropriate agreements when applicable.",
    note: "Status: third-party testing planned — reports will be available on request when completed.",
  },
];

function Security() {
  return (
    <>
      <PageHero
        eyebrow="Security"
        title={
          <>
            Protect the knowledge
            <br />
            <span className="text-solar-gradient">your company trusts.</span>
          </>
        }
        sub="Mapple is built to keep company memory private, permission-aware, and traceable — with clear security practices as we grow."
      />

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-2">
          {items.map((item, i) => (
            <Reveal
              key={item.title}
              delay={(i % 2) * 90}
              className="glass rounded-[28px] p-8 sm:p-10"
            >
              <span className="glass-strong flex size-12 items-center justify-center rounded-2xl">
                <item.icon className="size-5 text-solar" strokeWidth={1.6} />
              </span>
              <h2 className="display mt-8 text-3xl text-foreground sm:text-4xl">{item.title}</h2>
              <p className="mt-4 text-[16px] leading-relaxed text-muted-foreground">{item.body}</p>
              <p className="mt-5 rounded-2xl border border-glass-border bg-glass px-4 py-3 text-[13px] text-foreground/85">
                {item.note}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 py-24">
        <Reveal className="glass mx-auto max-w-4xl rounded-[36px] px-8 py-16 text-center">
          <span className="glass-strong mx-auto flex size-14 items-center justify-center rounded-2xl">
            <Mail className="size-6 text-solar" strokeWidth={1.6} />
          </span>
          <h2 className="display mt-8 text-4xl text-silver-gradient sm:text-6xl">
            Questions about security?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">
            We’re happy to discuss data handling, access controls, and deployment requirements for
            your organization during early access.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="solar">
              <Link to="/access">Request early access</Link>
            </Button>
            <Button asChild size="lg" variant="glass">
              <Link to="/trust">See trust principles</Link>
            </Button>
          </div>
        </Reveal>
      </section>
    </>
  );
}
