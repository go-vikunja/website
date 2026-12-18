const SITE_URL = 'https://vikunja.io'

/**
 * Turns the HTML of a rendered post into something mail clients display properly.
 */
export function prepareForMail(html) {
	return absolutizeUrls(html)
}

function absoluteUrl(url) {
	return /^\/(?!\/)/.test(url) ? SITE_URL + url : url
}

function absolutizeUrls(html) {
	return html
		.replace(/\b(href|src)="([^"]+)"/g, (_, attribute, url) => `${attribute}="${absoluteUrl(url)}"`)
		.replace(/\bsrcset="([^"]+)"/g, (_, candidates) => `srcset="${candidates.split(/,\s+/).map(absoluteUrl).join(', ')}"`)
}
