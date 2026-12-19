# Security

## Reporting a vulnerability

Email security_contact_address with what you found and how to reproduce it. Please don't open a public issue, and don't include real client secrets, tokens or customer data in the report.

We reply within three working days, and we tell you when the fix ships. We don't take legal action against research done in good faith that respects store and customer data.

## What counts

- **This template**: code that lets a request act without a verified session, leaks a token or secret, or skips webhook signature checks
- **The Opencals packages it uses** (`@opencals/app-bridge-next`, `@opencals/app-bridge`, `@opencals/ui`, `@opencals/admin-sdk`): report those here too

A vulnerability in an app someone built from this template belongs to that app's developer.

## Keeping an app safe

- Keep `.env.local` and every secret out of git. Only `.env.example` is committed, with empty values.
- Wrap every server action in `opencals.action`, and scope its reads and writes to the session's store and member.
- Never log or store session tokens or Admin API tokens. The package stores Admin API tokens only encrypted.
- In production, set `OPENCALS_TOKEN_KEY` and use durable storage (README, "Storage in production").
