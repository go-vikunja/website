import type {APIRoute} from 'astro'
import {htmlToMarkdownPage, markdownResponse} from '../helpers/entry-markdown'
import * as page from './docs.md'

export const GET: APIRoute = async ({site}) => markdownResponse(htmlToMarkdownPage(page.frontmatter, await page.compiledContent(), site!))
