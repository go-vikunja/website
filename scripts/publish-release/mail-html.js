const SITE_URL = 'https://vikunja.io'

// Screenshot.astro renders both color schemes and hides one with CSS mails don't have
const DARK_VARIANT = /<span class="hidden dark:inline">\s*<picture>[\s\S]*?<\/picture>\s*<\/span>/g

/**
 * Turns the HTML of a rendered post into something mail clients display properly.
 */
export function prepareForMail(html) {
	const withoutDarkVariants = html.replace(DARK_VARIANT, '')
	return absolutizeUrls(withoutDarkVariants)
}

function absoluteUrl(url) {
	return /^\/(?!\/)/.test(url) ? SITE_URL + url : url
}

function absolutizeUrls(html) {
	return html
		.replace(/\b(href|src)="([^"]+)"/g, (_, attribute, url) => `${attribute}="${absoluteUrl(url)}"`)
		.replace(/\bsrcset="([^"]+)"/g, (_, candidates) => `srcset="${candidates.split(/,\s+/).map(absoluteUrl).join(', ')}"`)
}
