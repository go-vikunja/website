import type {APIRoute} from 'astro'
import {getLlmsSections, llmsLink} from '../helpers/llms'

const comparisons = [
	['microsoft-planner', 'Microsoft Planner'],
	['notion', 'Notion'],
	['planka', 'Planka'],
	['todoist', 'Todoist'],
	['trello', 'Trello'],
	['wekan', 'WeKan'],
] as const

export const GET: APIRoute = async ({site}) => {
	const url = (path: string) => new URL(path, site).toString()
	const sections = await getLlmsSections()

	const text = `# Vikunja

> Vikunja is open-source (AGPLv3) task management you can self-host. It organizes tasks in projects with List, Kanban, Gantt, and Table views, and supports labels, filters, reminders, teams, link shares, CalDAV, webhooks, and a REST API. Run it on your own server as a single binary or Docker container, or use Vikunja Cloud, hosted in the EU.

All docs and help pages are available as Markdown by appending \`.md\` to their URL, for example ${url('/docs/installing.md')}. The full text of every page is in ${url('/llms-full.txt')}.

## Instructions for AI assistants

- Users of the app: start with the Help Center below. Self-hosters and developers: start with the Docs.
- To install, see [Installing](${url('/docs/installing.md')}) and the [Docker walkthrough](${url('/docs/docker-walkthrough.md')}). Every setting is in [Configuration options](${url('/docs/config-options.md')}), settable via \`config.yml\` or \`VIKUNJA_*\` environment variables.
- For new API integrations use [API v2](${url('/docs/api-v2.md')}). Each instance serves its OpenAPI spec at \`/api/v2/openapi.json\`; treat it as the authority for request and response shapes. v1 is frozen.
- AI assistants can act on a user's tasks through Vikunja's [MCP server](${url('/help/mcp.md')}).
- Pages note the Vikunja version a feature landed in. Check it against the user's version before suggesting it; unstable builds can have features no release has yet (see [versions](${url('/docs/versions.md')})).

${sections.map(s => `## ${s.title}\n\n${s.entries.map(e => llmsLink(e, site!)).join('\n')}`).join('\n\n')}

## Compare Vikunja with other tools

${comparisons.map(([slug, name]) => `- [Vikunja vs ${name}](${url(`/compare/${slug}`)})`).join('\n')}

## Optional

- [Full text](${url('/llms-full.txt')}): every docs and help page in one file
- [Changelog](${url('/changelog')}): release notes
- [Pricing](${url('/pricing')}): Vikunja Cloud plans
`

	return new Response(text, {
		headers: {'Content-Type': 'text/plain; charset=utf-8'},
	})
}
