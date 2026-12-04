import {defineConfig, envField} from 'astro/config'
import mdx from '@astrojs/mdx'
import {unified} from '@astrojs/markdown-remark'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import sitemap from '@astrojs/sitemap'
import cloudflare from '@astrojs/cloudflare'
import tailwindcss from '@tailwindcss/vite'
import {defaultLocale, locales} from './src/i18n/locales.ts'

// https://astro.build/config
export default defineConfig({
	site: 'https://vikunja.io',
	output: 'static',
	i18n: {
		locales: [...locales],
		defaultLocale,
		routing: {
			prefixDefaultLocale: false,
		},
	},
	prefetch: {
		prefetchAll: true,
	},
	// Preserve the HTML-aware whitespace handling that was the default before Astro v7
	// changed it to `'jsx'`, which strips spaces between inline elements.
	compressHTML: true,
	vite: {
		plugins: [
			tailwindcss(),
		],
		server: {
			watch: {
				// .devenv symlinks into /nix/store and the watcher follows
				// symlinks, so it would scan the whole store at full CPU
				// (withastro/astro#13083).
				ignored: ['**/.devenv/**', '**/.wrangler/**'],
			},
		},
	},
	integrations: [
		mdx(),
		sitemap({
			i18n: {
				defaultLocale,
				locales: Object.fromEntries(locales.map(l => [l, l])),
			},
		}),
	],
	// astro-og-canvas reads its wasm via fs, unavailable in workerd.
	adapter: cloudflare({prerenderEnvironment: 'node'}),
	markdown: {
		// Astro v7 makes Sätteri the default Markdown pipeline, which does not run
		// remark/rehype plugins. Stay on the unified() processor so the rehype plugins
		// below (heading slugs + anchor links) keep working for our .mdx content.
		processor: unified({
			rehypePlugins: [
				rehypeSlug,
				[
					rehypeAutolinkHeadings,
					{
						behavior: 'append',
						content: {
							type: 'text',
							value: '#',
						},
						properties: {
							className: ['anchor-link ml-1'],
						},
					},
				],
			],
		}),
		shikiConfig: {
			themes: {
				light: 'github-light',
				dark: 'github-dark',
			},
			colorReplacements: {
				'min-light': {
					'#c2c3c5': '#808080',
				},
			},
		},
	},
	env: {
		schema: {
			TURNSTILE_SECRET: envField.string({context: 'server', access: 'secret'}),
			LISTMONK_URL: envField.string({context: 'server', access: 'secret', default: 'https://newsletter.vikunja.io'}),
			LISTMONK_API_USER: envField.string({context: 'server', access: 'secret'}),
			LISTMONK_API_TOKEN: envField.string({context: 'server', access: 'secret'}),
			LISTMONK_NEWS_LIST_ID: envField.number({context: 'server', access: 'secret', int: true}),
			LISTMONK_SECURITY_LIST_ID: envField.number({context: 'server', access: 'secret', int: true}),
		},
	},
})