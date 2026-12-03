# API and integration guide

All paths below are relative to the Mapple origin. JSON requests use
`Content-Type: application/json`. Browser calls include the session cookie.
Agent calls use `Authorization: Bearer <key>` over HTTPS. Never embed secrets
in URLs. Consult the running FastAPI schema for the complete request contract.

| Method / path | Purpose / access |
| --- | --- |
| `POST /api/auth/signup` | Create account: name, email, password |
| `POST /api/auth/login` | Start session: email, password |
| `POST /api/auth/logout` | Revoke current session |
| `GET /api/auth/me` | Authentication, account, subscription, usage and plan |
| `POST /api/auth/forgot-password` | Request email reset; SMTP required |
| `POST /api/auth/reset-password` | Consume token, set password, revoke sessions |
| `GET /api/brains` | List brains visible to this identity |
| `POST /api/brains/{personal,agent,company}` | Create/open included brain of that kind |
| `GET /api/brains/{id}/documents` | List this brain's documents |
| `POST /api/brains/{id}/upload` | Upload `{filename, content_b64}`; write authorization required |
| `POST /api/brains/{id}/retrieve` | Search `{query}`; return passages and provenance |
| `GET /api/brains/{id}/documents/{doc}/original` | Download authorized original |
| `PUT /api/brains/{id}/storage` | Connect/rotate user-owned storage; interactive authorized session |
| `GET /api/storage/providers` | Current mode and available storage options |
| `POST /api/brains/{agentId}/keys` | Create a scoped key; plaintext shown once |
| `GET /api/keys` / `DELETE /api/keys/{id}` | List/revoke authorized keys |
| `POST /ask` | Question + optional brain_id; SSE result stream and quota enforcement |
| `GET /api/team` | Owner/admin team and invitations |
| `POST /api/team/invite` | Owner/admin expiring invitation; email and role |
| `POST /api/auth/accept-invite` | Token + name + password; server binds account/email/role |
| `POST /api/contact` | Deliver bounded support message through SMTP |
| `GET /api/plans` | Public plan catalog and checkout readiness |
| `GET /api/billing/history` | Account payment records; billing-authorized session |
| `GET /api/billing/confirmation` | Server-confirm provider result, not browser plan selection |
| `GET /ready` | Readiness for monitoring; SQL and graph checks in hosted mode |

Billing details and webhook configuration are in [Billing and email](billing.md).

## Integration example

Create an Agent brain in `/workspace`, generate its key, then store that key in
the agent host's secret manager. Send a POST to
`/api/brains/AGENT_BRAIN_ID/retrieve` with a body such as
`{"query":"release decision"}`. Use returned passages with their provenance.
Revoke the key in the same brain when the integration is retired.

The key cannot access personal/company brains or manage billing, credentials,
invitations or other keys. Treat unauthorized/not-found results as failure;
never retry against a different brain as an implicit fallback.

Handle non-2xx responses, expired sessions, 413/422 upload errors, 429 throttles
and unavailable dependencies. Retry only safe/idempotent operations; do not
repeat a purchase blindly. Do not log request authorization, reset/invite
tokens, source text or original file contents.
