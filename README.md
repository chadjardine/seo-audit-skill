# seo-audit-skill

A Claude skill that runs a real SEO audit — Ahrefs data plus a live crawl — and builds the client-ready report at the end without being asked.

Most AI SEO audits are a list of plausible-sounding recommendations. This one is built around a different constraint: **every claim in the report has to trace back to a number someone can check.** The skill encodes the API call sequence, the schema traps that silently return wrong data, and a claim-verification pass that runs before anything reaches the document.

The output is three files: a branded PDF, an editable `.docx`, and an implementation sheet the client's developer can work from.

## What it actually does

| Stage | What happens |
|---|---|
| **Pull** | Ahrefs via MCP — domain rating, organic keywords, top pages, backlink profile, referring domains, competitors. The skill knows which endpoints return cents rather than dollars, and which need a `mode` parameter to mean what you think. |
| **Crawl** | A live on-page pass over the real site. Titles, meta, headings, canonicals, schema, indexability. Catches the things Ahrefs can't see. |
| **Index** | Confirms Google actually holds each content page, counts internal links to every page to find orphans, and dates any ranking decline before naming a cause. |
| **AI visibility** | Whether the brand appears in ChatGPT, Perplexity, Gemini, and AI Overviews — increasingly the question clients actually ask. |
| **Verify** | Every number in the draft gets re-checked against the source response before it's allowed into the report. |
| **Build** | `report_builder.js` generates the deliverable. Content is data-driven from a findings JSON, so absent sections simply don't render — no orphan headings. |

Scales from a five-page brochure site to a large content operation; the call sequence adapts to what's actually there.

## The reason it exists

Two failure modes make AI-generated SEO audits worthless, and both are process problems rather than knowledge problems:

**Confident wrong numbers.** The Ahrefs API has several endpoints where a plausible-looking call returns data that doesn't mean what it appears to — monetary values in cents, metrics that need an explicit mode, history endpoints that silently truncate. A model that doesn't know these returns a beautifully formatted report with wrong figures in it. The skill encodes the gotchas.

**Recommendations with no diagnosis.** "Improve your meta descriptions" is not an audit finding. The skill requires each recommendation to name the specific pages, the specific gap, and the expected effect — or be dropped.

## Install

```bash
git clone https://github.com/chadjardine/seo-audit-skill.git
cp -r seo-audit-skill/skills/* ~/.claude/skills/
```

Or into a single project's `.claude/skills/`.

### Requirements

- **Ahrefs MCP connector.** `references/connector-setup.md` walks through connecting it, including the org-owner step on Team and Enterprise plans. An Ahrefs subscription with API access is required — this skill reads your data, it doesn't provide any.
- **Node with the `docx` package** for the report builder: `npm install docx`
- The `docx` skill, for document mechanics.

### Your branding

The report ships with a neutral default palette and type scale, documented in `references/report-template.md` and meant to be overridden. `preparedBy` is a required field — the builder will not run without it, so reports can't accidentally go out attributed to nobody.

Drop `logo-white.png` and `logo-dark.png` into `assets/`, or point `$SEO_AUDIT_LOGO_DIR` at them. Both are optional; the builder falls back to a text wordmark set from `preparedBy`.

`assets/sample-data.json` is a complete findings file for a fictional company — useful for seeing the schema and for testing a build without running a full audit:

```bash
cd skills/seo-audit/assets
npm install docx
node report_builder.js sample-data.json out.docx
```

## What to expect

It is slow. A full audit is a lot of sequential API calls plus a crawl, and the verification pass deliberately re-reads source data rather than trusting the draft. That tradeoff is the point.

It will also tell you when the data doesn't support a finding, which reads as less impressive and is more useful.

## Author

Built by [Chad Jardine](https://github.com/chadjardine), founder of CMO Zen.

## License

[MIT](LICENSE)
