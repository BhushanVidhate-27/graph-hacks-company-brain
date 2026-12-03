# Security and data maintenance

## Existing controls

- Signed-in identities and account/workspace predicates protect reads and writes.
- Personal brains require the creating user's session. Agent keys are scoped
  and revocable; billing and credential management require interactive roles.
- Passwords use scrypt hashing; sessions use HttpOnly cookies and production
  requires secure cookies/HTTPS. Password resets invalidate existing sessions.
- Bucket credentials use authenticated encryption and are not returned in API
  responses. Storage endpoint validation restricts supported HTTPS provider forms.
- Cross-origin unsafe browser requests are rejected. Account API responses use
  no-store; uploads have size/format/extracted-text bounds.
- Payment callbacks/webhooks require server verification and account binding.
- Canonical persistence, outbox projection and startup guards have automated
  coverage. These controls are not an independent security certification.

## Required work before broad paid launch

1. Shared/edge request throttling and bot controls on auth/contact/upload/query;
   exercise concurrency and spending limits. Current throttling is per process.
2. Email verification and complete account deletion/export/retention flows.
3. Separate operator authorization and MFA; workspace owner is not platform admin.
4. Dependency/secret scanning, least-privilege deployment roles and staging
   authorization regression checks. Ordinary RLS is bypassed by table owners.
5. Restore-tested encrypted backups, incident ownership and recovery objectives.
6. Uploaded-file threat handling and parser hardening appropriate to exposure.
7. Review any additional model/analytics/error vendors and document what data
   leaves the app, retention settings and subprocessors before enabling them.

## Data map

| Data | Location | Handling |
| --- | --- | --- |
| User identity and account membership | Canonical SQL | Restricted account/admin APIs |
| Session and reset/invite tokens | Hashed token records in SQL | Never publish raw links; expire/revoke appropriately |
| Original documents | Device or user/company bucket | Authorize download; document bucket retention/versioning |
| Extracted text and vectors | Canonical SQL | Workspace scoped; not “only in the user's bucket” |
| Graph projection | FalkorDB | Derived scoped knowledge; rebuild from canonical records |
| Provider credentials | Encrypted SQL values | Master encryption keys in deployment secret storage |
| Billing references | SQL and payment provider | Never collect card/PAN details in Mapple forms |
| Support requests | Configured support mailbox | Limit access and define retention |
| Analytics/error data | Planned external services | Exclude sensitive content by default |

Deletion must cover SQL documents/chunks, originals and applicable object
versions, graph projection, integration caches and key/session revocation.
Explain backup retention and legal billing-record exceptions accurately. Do
not promise immediate universal deletion until this process exists and is tested.

Use placeholder/synthetic examples in Notion. Do not copy `.env`, private keys,
database URLs with passwords, production logs or customer documents into docs.
