import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { siteDirectory } from "@/lib/site-directory";

export const Route = createFileRoute("/pages")({
  head: () => ({
    meta: [
      { title: "All pages — Mapple" },
      {
        name: "description",
        content: "Explore every Mapple product, company, resource and trust page in one place.",
      },
    ],
  }),
  component: Pages,
});
function Pages() {
  return (
    <>
      <PageHero
        eyebrow="Explore Mapple"
        title="All the pages. One place."
        sub="Find product details, company information, resources and account services."
      />
      <div className="pages-directory mx-auto max-w-6xl px-4 pb-24">
        <div className="directory-groups">
          {siteDirectory.map((group) => (
            <nav key={group.title} aria-label={group.title + " pages"}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
              {group.title === "Trust & legal" && (
                <p className="directory-note">
                  Legal information is collected on the privacy page.
                </p>
              )}
            </nav>
          ))}
        </div>
        <div className="directory-support">
          <div>
            <h2>Contact & support</h2>
            <p>Mapple — the company brain. Shared knowledge for your team and AI tools.</p>
            <Link to="/contact">Contact Mapple</Link>
            <Link to="/workspace">Open your workspace</Link>
          </div>
          <div>
            <h2>More information</h2>
            <Link to="/security">Security & trust details on request</Link>
            <Link to="/status">Service status</Link>
            <p>© {new Date().getFullYear()} Mapple</p>
            <p className="directory-note">
              Social profiles will be listed here when they are available.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
