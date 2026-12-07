import type {APIRoute} from 'astro'
import {getCollection} from 'astro:content'
import {entryToMarkdown, markdownResponse} from '../../helpers/entry-markdown'

export async function getStaticPaths() {
	const entries = await getCollection('help')
	return entries.map((entry) => ({
		params: {slug: entry.id},
		props: {entry},
	}))
}

export const GET: APIRoute = async ({props, site}) => markdownResponse(await entryToMarkdown(props.entry, site!), site!)
