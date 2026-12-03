import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy & Legal — Helio" },
      {
        name: "description",
        content:
          "Helio’s privacy policy, terms of service, and cookie policy — what data is collected, how it’s used, and how to contact us.",
      },
      { property: "og:title", content: "Helio Privacy & Legal" },
      {
        property: "og:description",
        content: "Privacy policy, terms of service, and cookie policy for Helio.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Privacy,
});

const LAST_UPDATED = "16 November 2026";

function Privacy() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={
          <>
            Privacy, terms,
            <br />
            <span className="text-solar-gradient">and cookies.</span>
          </>
        }
        sub="Clear information about how Helio handles data, governs use of the service, and uses cookies."
      />

      <section className="px-4 py-8">
        <Reveal className="glass-strong mx-auto max-w-4xl rounded-[28px] p-6 sm:p-8">
          <p className="text-[13px] font-medium text-solar">Plain-language summary</p>
          <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
            We collect the information needed to provide and improve Helio, secure accounts, and
            respond to requests. We don’t sell personal data. Company knowledge you connect is used
            to provide Helio’s service to your organization, with access controls and tenant
            separation. You can contact us to ask questions or request data-related help. Details
            are in the policies below.
          </p>
          <p className="mt-4 text-[13px] text-muted-foreground">
            <span className="text-foreground">Last updated:</span> {LAST_UPDATED}
          </p>
        </Reveal>
      </section>

      <section className="px-4 py-12">
        <div className="mx-auto grid max-w-4xl gap-6">
          <Reveal id="privacy-policy" className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Privacy policy</p>
            <h2 className="display mt-3 text-4xl text-foreground">How we handle data</h2>
            <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                <span className="text-foreground">What we collect.</span> We may collect information
                you provide (such as name, work email, company, and messages), account and usage
                data needed to operate the service, and — when you connect them — content and
                metadata from sources you authorize Helio to access.
              </p>
              <p>
                <span className="text-foreground">How we use it.</span> To provide, maintain, and
                improve Helio; to authenticate users and enforce permissions; to connect and process
                authorized knowledge sources; to respond to support and early-access requests; and
                to keep the service secure and reliable.
              </p>
              <p>
                <span className="text-foreground">How long we keep it.</span> We retain information
                for as long as needed to provide the service, meet legal obligations, resolve
                disputes, and enforce agreements. Retention periods may vary by data type and
                customer configuration; during early access, specific retention controls will be
                clarified in product and contractual terms.
              </p>
              <p>
                <span className="text-foreground">Deletion and requests.</span> You can request
                access, correction, or deletion of personal information, subject to applicable law
                and legitimate business needs. Organization administrators may manage connected
                sources and workspace data according to available controls.
              </p>
              <p>
                <span className="text-foreground">Sharing.</span> We may share data with service
                providers who help us operate Helio (e.g. hosting, infrastructure, communications),
                under appropriate safeguards, and when required by law. We do not sell personal
                data.
              </p>
            </div>
          </Reveal>

          <Reveal id="terms" delay={60} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Terms of service</p>
            <h2 className="display mt-3 text-4xl text-foreground">Using Helio</h2>
            <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                <span className="text-foreground">Agreement.</span> By accessing or using Helio, you
                agree to these terms and any applicable policies. If you use Helio on behalf of an
                organization, you represent that you have authority to bind that organization.
              </p>
              <p>
                <span className="text-foreground">User responsibilities.</span> You are responsible
                for your account, the accuracy of information you provide, and for using Helio in
                compliance with applicable laws and your organization’s policies. You must only
                connect sources and data you are authorized to use.
              </p>
              <p>
                <span className="text-foreground">Acceptable use.</span> You may not misuse the
                service, attempt unauthorized access, interfere with security or operation, or use
                Helio to process or distribute unlawful content. We may suspend or terminate access
                for violations or security risks.
              </p>
              <p>
                <span className="text-foreground">Service and liability.</span> Helio is provided on
                an “as available” basis during early access and may change over time. To the maximum
                extent permitted by law, Helio and its providers disclaim warranties not expressly
                stated and limit liability as allowed by applicable law and any governing
                agreements.
              </p>
            </div>
          </Reveal>

          <Reveal id="cookies" delay={120} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Cookie policy</p>
            <h2 className="display mt-3 text-4xl text-foreground">
              Cookies and similar technologies
            </h2>
            <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-muted-foreground">
              <p>
                <span className="text-foreground">What cookies are.</span> Cookies are small text
                files stored on your device. Similar technologies (like local storage) may also be
                used to remember preferences and keep the site or app working.
              </p>
              <p>
                <span className="text-foreground">How we use them.</span> We use essential
                technologies to operate the site, maintain security, and remember basic preferences.
                If analytics or additional cookies are introduced, we will update this policy and
                provide appropriate choices where required.
              </p>
              <p>
                <span className="text-foreground">Your controls.</span> You can control cookies
                through your browser settings and device controls. Disabling certain cookies may
                affect site functionality. This cookie policy is provided separately because cookie
                use and consent requirements can differ from broader privacy obligations.
              </p>
            </div>
          </Reveal>

          <Reveal id="changelog" delay={180} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Version history</p>
            <h2 className="display mt-3 text-4xl text-foreground">Policy updates</h2>
            <p className="mt-4 text-[15px] text-muted-foreground">
              We’ll record meaningful changes to these policies here so you can see what changed and
              when.
            </p>
            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-glass-border bg-glass p-5">
                <p className="text-[13px] font-medium text-solar">
                  {LAST_UPDATED} — Initial publication
                </p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  Published initial privacy policy, terms of service, cookie policy, plain-language
                  summary, last-updated date, and legal contact information for early access.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal id="contact" delay={240} className="glass rounded-[32px] p-8 sm:p-10">
            <p className="eyebrow">Contact</p>
            <h2 className="display mt-3 text-4xl text-foreground">Legal & privacy enquiries</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              For privacy, data, or legal questions, contact us at{" "}
              <span className="text-foreground">legal@helio.example</span> (placeholder during early
              access) or reach out through our early access form and include “Legal/Privacy” in your
              message. We’ll direct your request to the right place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/access">Contact via early access</Link>
              </Button>
              <Button asChild size="lg" variant="glass">
                <Link to="/security">View security</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
