# Kimbolton Castle Rotary Club

Planning repository for a standalone, modern public website for Kimbolton Castle Rotary Club and its charitable work, replacing the club domain's redirect to the Kimbolton Country Fayre website.

## Start here

| Document | Purpose |
| --- | --- |
| [PLAN.md](PLAN.md) | Product scope, visual design frameworks, sitemap, content migration, CMS, wider Rotary feeds, architecture, testing and launch strategy. |
| [TODO.md](TODO.md) | Phased, dependency-aware implementation checklist, task IDs, acceptance gates and post-launch backlog. |

## Proposed delivery

- Independent Next.js/React/TypeScript application, Tailwind, shadcn/ui with Radix, restrained Motion/Aceternity/Magic UI enhancements.
- Editorial club news and projects, public events, membership/volunteering, charitable trust and approved content administration.
- District 1070, Rotary GB&I and Rotary International integrations, with attributed headlines, public events, monitored ingestion and approved fallbacks.
- Separate deployment using Coolify/Traefik and Cloudflare; retain the Country Fayre as a separate event website.

**Current status:** planning only. No application has been scaffolded or deployed. Feed endpoints, rights, domain configuration and operational decisions require verification before launch. Start with discovery and gate G0 in TODO.md; keep all credentials, private records and unapproved personal information out of this public repository.
