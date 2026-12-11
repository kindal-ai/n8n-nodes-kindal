# n8n-nodes-kindal

[Kindal](https://kindal.ai) reads the sources you follow (news sites, X accounts, newsletters, podcasts, research) and writes a brief whenever something worth knowing happens. From a brief it writes articles, newsletters, X threads and LinkedIn posts in your voice.

This package brings Kindal into n8n:

- **Kindal Trigger**: start a workflow when a new brief arrives (filtered by importance or source) or when new content is written.
- **Kindal**: get briefs, content and sources, and create content from a brief.

## Installation

In n8n, go to **Settings → Community Nodes**, install `n8n-nodes-kindal`, or search "Kindal" in the nodes panel.

## Credentials

1. In Kindal, open **Settings → API** and click **Create API key**.
2. Pick **Read only**, or **Read and create** if the workflow should write content (each piece uses Kindal credits, like in the app).
3. In n8n, create a **Kindal API** credential and paste the key. It starts with `kd_` and is shown once.

## Operations

| Resource | Operations |
|---|---|
| Brief | Get, Get Many (filter by source, minimum importance, created after) |
| Content | Create from a brief (article, newsletter, X post, X thread, LinkedIn post), Get (Markdown, HTML, SEO fields, cover image), Get Many |
| Source | Get Many |

## Example workflows

- New major brief → write an article → publish to your CMS.
- New brief → send the summary to Slack or email.
- New article → create a Google Doc for review.

## Compatibility

Tested with n8n 1.x and later.

## Resources

- [Kindal](https://kindal.ai)
- [Kindal API reference](https://kindal.ai/docs/api)
