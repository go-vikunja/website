import {getCollection} from 'astro:content'
import {type DocEntry, oneLine} from './entry-markdown'

export const docsGroups = [
	['setup', 'Setup'],
	['integrations', 'API & Integrations'],
	['development', 'Development'],
] as const

export interface LlmsSection {
	title: string
	entries: DocEntry[]
}

// Docs ids are frontmatter slugs, so the group comes from the folder.
export async function getLlmsSections(): Promise<LlmsSection[]> {
	const [docs, help] = await Promise.all([getCollection('docs'), getCollection('help')])
	const byTitle = (a: DocEntry, b: DocEntry) => a.data.title.localeCompare(b.data.title)

	return [
		{title: 'Help Center', entries: help.sort(byTitle)},
		...docsGroups.map(([key, label]) => ({
			title: `Docs: ${label}`,
			entries: docs.filter(d => d.filePath?.includes(`src/content/docs/${key}/`)).sort(byTitle),
		})),
	]
}

export function mdUrl(entry: DocEntry, site: URL): string {
	return new URL(`/${entry.collection}/${entry.id}.md`, site).toString()
}

export function llmsLink(entry: DocEntry, site: URL): string {
	return `- [${entry.data.title}](${mdUrl(entry, site)}): ${oneLine(entry.data.description)}`
}
