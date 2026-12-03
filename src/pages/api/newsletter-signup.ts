import type {APIContext} from 'astro'
import {LISTMONK_NEWS_LIST_ID, LISTMONK_SECURITY_LIST_ID, TURNSTILE_SECRET} from 'astro:env/server'
import {ListmonkError, subscribe} from '../../helpers/listmonk'
import {isNewsletterList, type NewsletterList} from '../../helpers/newsletter'

export const prerender = false

const LIST_IDS: Record<NewsletterList, number> = {
	news: LISTMONK_NEWS_LIST_ID,
	security: LISTMONK_SECURITY_LIST_ID,
}

export async function POST({request}: APIContext) {
	const body = await request.formData()

	const lists = body.getAll('list')
	if (lists.length === 0) {
		return new Response(JSON.stringify({message: 'Please select at least one newsletter!'}), {status: 400})
	}
	if (!lists.every(isNewsletterList)) {
		return new Response(JSON.stringify({message: 'The selected newsletter does not exist!'}), {status: 400})
	}

	// Turnstile injects a token in "cf-turnstile-response".
	const token = body.get('cf-turnstile-response')
	const ip = request.headers.get('CF-Connecting-IP')

	// Validate the token by calling the "/siteverify" API.
	let formData = new FormData()
	formData.append('secret', TURNSTILE_SECRET)
	// @ts-ignore
	formData.append('response', token)
	// @ts-ignore
	formData.append('remoteip', ip)

	const result = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
		body: formData,
		method: 'POST',
	})

	const outcome = await result.json()
	if (!outcome.success) {
		return new Response(JSON.stringify({message: 'The provided captcha was not valid!'}), {status: 400})
	}

	const email = body.get('email')
	if (typeof email !== 'string' || email === '') {
		return new Response(JSON.stringify({message: 'Please enter your email address!'}), {status: 400})
	}

	try {
		await subscribe(email, lists.map(list => LIST_IDS[list]))
	} catch (e) {
		if (e instanceof ListmonkError && e.status === 400) {
			return new Response(JSON.stringify({message: 'The provided email address is not valid!'}), {status: 400})
		}
		console.error('Newsletter sign up failed:', e)
		return new Response(JSON.stringify({message: 'Could not subscribe you right now.'}), {status: 502})
	}

	return new Response(JSON.stringify({
			message: 'success',
		}),
	)
}
