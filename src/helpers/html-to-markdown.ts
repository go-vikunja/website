import TurndownService from 'turndown'

// Root-relative URLs break outside the site; docs/help pages point to their .md twin.
function absolutize(href: string, site: URL): string {
	if (!href.startsWith('/')) {
		return href
	}
	const url = new URL(href, site)
	if (/^\/(docs|help)(\/[^/.]+)?\/?$/.test(url.pathname)) {
		url.pathname = url.pathname.replace(/\/$/, '') + '.md'
	}
	return url.toString()
}

export function createTurndown(site: URL): TurndownService {
	const turndown = new TurndownService({
		headingStyle: 'atx',
		codeBlockStyle: 'fenced',
		bulletListMarker: '-',
	})

	turndown.remove(['style', 'script'])
	// Dark-mode screenshot duplicates
	turndown.remove((node) => node.classList.contains('dark:inline'))

	turndown.addRule('fencedCodeBlock', {
		filter: (node) => node.nodeName === 'PRE' && !!node.querySelector('code'),
		replacement(_content, node) {
			const code = (node as HTMLElement).querySelector('code')!
			const lang = (node as HTMLElement).getAttribute('data-language') ?? ''
			const text = code.textContent || ''
			return `\n\n\`\`\`${lang === 'plaintext' ? '' : lang}\n${text.replace(/\n$/, '')}\n\`\`\`\n\n`
		},
	})

	turndown.addRule('links', {
		filter: (node) => node.nodeName === 'A' && node.hasAttribute('href'),
		replacement(content, node) {
			const el = node as HTMLElement
			// Injected by rehype-autolink-headings
			if (el.classList.contains('anchor-link')) {
				return ''
			}
			if (el.closest('h1, h2, h3, h4, h5, h6')) {
				// ConfigOption's "#" self-link
				return el.textContent?.trim() === '#' ? '' : content
			}
			return `[${content}](${absolutize(el.getAttribute('href')!, site)})`
		},
	})

	turndown.addRule('heading', {
		filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
		replacement(content, node) {
			const level = Number(node.nodeName.charAt(1))
			return `\n\n${'#'.repeat(level)} ${content.replace(/\s+/g, ' ').trim()}\n\n`
		},
	})

	turndown.addRule('images', {
		filter: 'img',
		replacement(_content, node) {
			const el = node as HTMLElement
			const alt = (el.getAttribute('alt') || '').replace(/[[\]]/g, '')
			return `![${alt}](${absolutize(el.getAttribute('src') || '', site)})`
		},
	})

	turndown.addRule('callout', {
		filter: (node) => node.nodeName === 'DIV' && node.classList.contains('callout'),
		replacement(content, node) {
			const label = (node as HTMLElement).classList.contains('callout-warning') ? 'Warning' : 'Note'
			const quoted = content.trim().split('\n').map(l => `> ${l}`.trimEnd()).join('\n')
			return `\n\n> **${label}:**\n>\n${quoted}\n\n`
		},
	})

	return turndown
}
