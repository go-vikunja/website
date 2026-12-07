import type {APIRoute} from 'astro'
import {entryToMarkdown} from '../helpers/entry-markdown'
import {getLlmsSections, mdUrl} from '../helpers/llms'

export const GET: APIRoute = async ({site}) => {
	const sections = await getLlmsSections()
	const parts: string[] = ['# Vikunja documentation (full text)\n']

	for (const section of sections) {
		parts.push(`# ${section.title}\n`)
		for (const entry of section.entries) {
			parts.push(`<!-- Source: ${mdUrl(entry, site!)} -->\n\n${await entryToMarkdown(entry, site!)}`)
		}
	}

	return new Response(parts.join('\n---\n\n'), {
		headers: {'Content-Type': 'text/plain; charset=utf-8'},
	})
}
