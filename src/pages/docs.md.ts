import type {APIRoute, MarkdownInstance} from 'astro'
import {htmlToMarkdownPage, markdownResponse} from '../helpers/entry-markdown'

const page = Object.values(import.meta.glob<MarkdownInstance<{title: string, description: string}>>('./docs.md', {eager: true}))[0]

export const GET: APIRoute = async ({site}) => markdownResponse(htmlToMarkdownPage(page.frontmatter, await page.compiledContent(), '/docs', site!), site!)
