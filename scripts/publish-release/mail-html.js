const SITE_URL = 'https://vikunja.io'

// Outlook sizes images by their width attribute and ignores max-width
const MAIL_CONTENT_WIDTH = 600
const GRID_GAP = 8

const IMG_TAG = /<img\b(?:[^>"]|"[^"]*")*>/g
const PICTURE = /<picture>[\s\S]*?<\/picture>/g
// Screenshot.astro renders both color schemes and hides one with CSS mails don't have
const DARK_VARIANT = /<span class="hidden dark:inline">\s*<picture>[\s\S]*?<\/picture>\s*<\/span>/g

/**
 * Turns the HTML of a rendered post into something mail clients display properly.
 */
export function prepareForMail(html) {
	const withoutDarkVariants = html.replace(DARK_VARIANT, '')
	return fitImages(gridsToTables(absolutizeUrls(withoutDarkVariants)), MAIL_CONTENT_WIDTH)
}

function absoluteUrl(url) {
	return /^\/(?!\/)/.test(url) ? SITE_URL + url : url
}

function absolutizeUrls(html) {
	return html
		.replace(/\b(href|src)="([^"]+)"/g, (_, attribute, url) => `${attribute}="${absoluteUrl(url)}"`)
		.replace(/\bsrcset="([^"]+)"/g, (_, candidates) => `srcset="${candidates.split(/,\s+/).map(absoluteUrl).join(', ')}"`)
}

function fitImages(html, maxWidth) {
	return html.replace(IMG_TAG, tag => {
		const width = Number(tag.match(/\swidth="(\d+)"/)?.[1])
		const height = Number(tag.match(/\sheight="(\d+)"/)?.[1])
		if (!width || !height) {
			return tag
		}

		const fitted = Math.min(width, maxWidth)
		const size = `width="${fitted}" height="${Math.round(height * fitted / width)}" style="max-width:100%;height:auto"`
		return tag
			.replace(/\s(?:width|height|style)="[^"]*"/g, '')
			.replace(/\s*\/?>$/, ` ${size}>`)
	})
}

// Mail clients have no CSS grid, so image grids become a single table row
function gridsToTables(html) {
	return html.replace(/<div class="[^"]*\bgrid\b[^"]*">([\s\S]*?)<\/div>/g, (grid, inner) => {
		const pictures = inner.match(PICTURE)
		const hasOnlyPictures = inner.replace(PICTURE, '').replace(/<\/?span[^>]*>|\s/g, '') === ''
		if (!pictures || !hasOnlyPictures) {
			return grid
		}

		const cellWidth = Math.floor(MAIL_CONTENT_WIDTH / pictures.length) - GRID_GAP
		const cells = pictures
			.map(picture => `<td valign="top" style="padding:${GRID_GAP / 2}px">${fitImages(picture, cellWidth)}</td>`)
			.join('')
		return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="table-layout:fixed"><tr>${cells}</tr></table>`
	})
}
