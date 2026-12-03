import {LISTMONK_API_TOKEN, LISTMONK_API_USER, LISTMONK_URL} from 'astro:env/server'

interface Subscriber {
	id: number
	email: string
	status: 'enabled' | 'disabled' | 'blocklisted'
	lists: {id: number, subscription_status: 'unconfirmed' | 'confirmed' | 'unsubscribed'}[]
}

export class ListmonkError extends Error {
	constructor(readonly status: number, message: string) {
		super(message)
	}
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
	const response = await fetch(`${LISTMONK_URL}/api${path}`, {
		method,
		headers: {
			'Authorization': `token ${LISTMONK_API_USER}:${LISTMONK_API_TOKEN}`,
			'Content-Type': 'application/json',
		},
		body: body === undefined ? undefined : JSON.stringify(body),
	})
	const data = await response.json().catch(() => null)
	if (!response.ok) {
		throw new ListmonkError(response.status, data?.message ?? response.statusText)
	}
	return data.data
}

async function findSubscriber(email: string): Promise<Subscriber | undefined> {
	// `search` is a case-insensitive substring match, so pick the exact address.
	const params = new URLSearchParams({search: email, per_page: 'all'})
	const {results} = await request<{results: Subscriber[]}>('GET', `/subscribers?${params}`)
	return results.find(s => s.email.toLowerCase() === email.toLowerCase())
}

// Double opt-in lists make listmonk send the confirmation mail.
export async function subscribe(email: string, listIds: number[]) {
	try {
		await request('POST', '/subscribers', {email, name: '', status: 'enabled', lists: listIds})
		return
	} catch (e) {
		if (!(e instanceof ListmonkError) || e.status !== 409) {
			throw e
		}
	}

	const existing = await findSubscriber(email)
	if (!existing || existing.status === 'blocklisted') {
		return
	}

	// Adding with status "unconfirmed" would downgrade confirmed subscriptions.
	const confirmed = new Set(existing.lists.filter(l => l.subscription_status === 'confirmed').map(l => l.id))
	const missing = listIds.filter(id => !confirmed.has(id))
	if (missing.length === 0) {
		return
	}

	await request('PUT', '/subscribers/lists', {
		ids: [existing.id],
		action: 'add',
		target_list_ids: missing,
		status: 'unconfirmed',
	})
	await request('POST', `/subscribers/${existing.id}/optin`, {})
}
