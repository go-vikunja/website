export const NEWSLETTER_LISTS = ['news', 'security'] as const

export type NewsletterList = typeof NEWSLETTER_LISTS[number]

export function isNewsletterList(value: unknown): value is NewsletterList {
	return typeof value === 'string' && (NEWSLETTER_LISTS as readonly string[]).includes(value)
}
