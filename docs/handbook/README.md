# Mapple operating handbook

Reviewed: 2026-12-03. This is the documentation source prepared for publication
to Notion. The current frontend is live on Render; production database and
operational launch gates remain. See [the release record](../repository-cleanup.md).
No production credentials or customer documents belong in this handbook.

## Start here

Mapple helps people, AI agents and teams retrieve knowledge from their own
sources. The first useful workflow is: create a brain, add a document, retrieve
a relevant passage, and open its original source.

| Page | What to maintain |
| --- | --- |
| [Feature register](features.md) | Shipped code, verification status, limitations |
| [Launch backlog and future plan](roadmap.md) | Priorities, acceptance criteria, dependencies |
| [Your full SaaS suggestion register](suggestion-register.md) | All supplied categories, tools, events, metrics and 29 launch gates |
| [Architecture and decisions](architecture.md) | Components, data flow, ownership, design decisions |
| [API and integration guide](api.md) | Routes, authorization, agent integration |
| [Billing and email](billing.md) | Checkout, webhooks, entitlements, recovery, delivery |
| [Analytics and founder operations](analytics-founder.md) | Metric definitions, consent, private dashboard, MFA enrollment and operations |
| [Operations runbook](operations.md) | Deploy, monitor, restore, roll back, respond to incidents |
| [Security and data](security.md) | Isolation, credentials, privacy, outstanding controls |
| [QA, releases and maintenance](maintenance.md) | Test evidence, release gates, review cadence |

More detailed engineering references:
[production setup](../production.md),
[database architecture](../database-architecture.md),
[desktop builds](../../desktop/README.md).

## Working rules

- Use statuses **Planned**, **In progress**, **Implemented**, **Locally verified**,
  **Verified in staging**, and **Live**. Implementation is not launch approval.
- Every task needs an accountable owner, priority, acceptance criteria, and
  evidence before moving to Done. Leave owner/date unset if not agreed.
- Update this source with code changes. When Notion is connected, publish the
  corresponding page changes and record their links below.
- Keep operational secrets in deployment secret storage. Only record variable
  names and references here. Use synthetic data in screenshots and examples.
- Customer-facing claims must match verified behavior. Do not publish invented
  customer counts, testimonials, uptime percentages or compliance claims.

## Suggested Notion structure

Create a private **Mapple — Product & Operations** parent page with the pages
above. Add a Tasks database with: title, area, status, priority, owner, milestone,
acceptance criteria, evidence link, and last reviewed date. Add an Incidents
database with severity, impact, timeline, owner, resolution and follow-up tasks.
Keep customer support records in an appropriately restricted location.

Public sharing is not required. Limit editing to maintainers and use read-only
access for reviewers. Notion publishing is pending the user's connector sign-in;
no Notion page IDs or publication links have been created yet.
