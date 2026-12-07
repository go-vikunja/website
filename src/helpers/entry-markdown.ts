import {experimental_AstroContainer as AstroContainer} from 'astro/container'
import {loadRenderers} from 'astro:container'
import {type CollectionEntry, render} from 'astro:content'
import {getContainerRenderer as getMdxRenderer} from '@astrojs/mdx/container-renderer'
import {createTurndown} from './html-to-markdown'

export type DocEntry = CollectionEntry<'docs' | 'help'>

let container: Promise<AstroContainer> | undefined

export async function entryToMarkdown(entry: DocEntry, site: URL): Promise<string> {
	container ??= loadRenderers([getMdxRenderer()]).then(renderers => AstroContainer.create({renderers}))
	const {Content} = await render(entry)
	const html = await (await container).renderToString(Content)
	return htmlToMarkdownPage(entry.data, html, `/${entry.collection}/${entry.id}`, site)
}

export function htmlToMarkdownPage(meta: {title: string, description: string}, html: string, path: string, site: URL): string {
	const body = createTurndown(site).turndown(html)
	return `# ${meta.title}\n\nCanonical URL: ${new URL(path, site)}\n\n> ${oneLine(meta.description)}\n\n${body}\n`
}

export function oneLine(text: string): string {
	return text.replace(/\s+/g, ' ').trim()
}

export function markdownResponse(markdown: string, site: URL): Response {
	const preamble = `> AI agents: this is one page from Vikunja's docs. Full index of Markdown docs for LLMs: ${new URL('/llms.txt', site)}\n\n`
	return new Response(preamble + markdown, {
		headers: {'Content-Type': 'text/markdown; charset=utf-8'},
	})
}
