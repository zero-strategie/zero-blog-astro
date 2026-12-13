import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { DIST_DIR, readDistHtml } from '../scripts/lib/dist.mjs';
import { FIXTURE_ARTICLES, FIXTURE_CATEGORIES } from '../scripts/lib/fixtures.mjs';

const SRC_DIR = new URL('../src/', import.meta.url).pathname;
const pages = readDistHtml();
const pageNamed = (suffix) => {
	const page = pages.find(({ file }) => file.endsWith(suffix));
	assert.ok(page, suffix);
	return page.html;
};
const sourceFiles = () =>
	readdirSync(SRC_DIR, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => join(entry.parentPath, entry.name));

// Les rubriques sont les catégories Strapi ; politique reste vide dans les fixtures (état vide).
const EXPECTED_H1 = {
	'open-source': '§01 Open source',
	ia: '§02 IA',
	souverainete: '§03 Souveraineté',
	politique: '§04 Politique',
	geopolitique: '§05 Géopolitique',
};
const EXPECTED_ARTICLES = Object.fromEntries(
	Object.keys(EXPECTED_H1).map((slug) => [
		slug,
		FIXTURE_ARTICLES.filter((article) => article.category?.slug === slug)
			.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
			.map((article) => article.slug),
	]),
);

test('dist/client/rubriques contient exactement les 5 dossiers de rubrique', () => {
	const folders = readdirSync(join(DIST_DIR, 'rubriques'), { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.sort();
	assert.deepEqual(folders, Object.keys(EXPECTED_H1).sort());
});

test('le H1 de chaque rubrique affiche « §0N Libellé »', () => {
	for (const [slug, h1] of Object.entries(EXPECTED_H1)) {
		const html = pageNamed(`rubriques/${slug}/index.html`);
		const text = html
			.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]
			.replace(/<[^>]+>/g, '')
			.trim();
		assert.equal(text, h1, slug);
	}
});

const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';

test('chaque rubrique liste ses articles, du plus récent au plus ancien', () => {
	for (const [slug, ids] of Object.entries(EXPECTED_ARTICLES)) {
		const hrefs = [
			...mainOf(pageNamed(`rubriques/${slug}/index.html`)).matchAll(/href="(\/blog\/[^"]+)"/g),
		]
			.map(([, href]) => href)
			.filter((href) => href !== '/blog/');
		assert.deepEqual(
			hrefs,
			ids.map((id) => `/blog/${id}/`),
			slug,
		);
	}
});

test("une rubrique vide affiche son message et un lien vers l'archive", () => {
	const main = mainOf(pageNamed('rubriques/politique/index.html')).replaceAll('&#39;', "'");
	assert.match(main, /Rien d'imprimé ici pour l'instant/);
	assert.match(main, /href="\/blog\/"/);
	assert.doesNotMatch(mainOf(pageNamed('rubriques/ia/index.html')), /Rien d'imprimé/);
});

const navOf = (html) => (html.match(/<nav\b[^>]*>[\s\S]*?<\/nav>/g) ?? []).join('');
const navLinks = (html) =>
	[...navOf(html).matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, attributes, text]) => ({
		href: attributes.match(/href="([^"]*)"/)?.[1],
		current: /aria-current="page"/.test(attributes),
		text: text.trim(),
	}));

test('la navigation contient les 5 rubriques dans la seconde ligne, après les 4 liens principaux', () => {
	assert.deepEqual(
		navLinks(pageNamed('client/index.html')).map(({ href }) => href),
		[
			'/',
			'/blog/',
			'/zero-audit/',
			'/about/',
			'/rubriques/open-source/',
			'/rubriques/ia/',
			'/rubriques/souverainete/',
			'/rubriques/politique/',
			'/rubriques/geopolitique/',
		],
	);
});

test('sur /rubriques/ia/, seul le lien IA est en aria-current', () => {
	const current = navLinks(pageNamed('rubriques/ia/index.html'))
		.filter(({ current }) => current)
		.map(({ href }) => href);
	assert.deepEqual(current, ['/rubriques/ia/']);
});

test("les gabarits d'URL /blog/${…} et /rubriques/${…} n'existent que dans src/lib/url.ts", () => {
	const offenders = sourceFiles()
		.filter((file) => !file.endsWith('/lib/url.ts'))
		.filter((file) => /[`'"]\/(blog|rubriques)\/\$\{/.test(readFileSync(file, 'utf8')));
	assert.deepEqual(offenders, []);
});

test('rss.xml.ts construit ses liens avec src/lib/url', () => {
	assert.match(readFileSync(join(SRC_DIR, 'pages/rss.xml.ts'), 'utf8'), /lib\/url/);
});

test('les rubriques sont exactement les catégories Strapi, et chaque article en a une', () => {
	assert.deepEqual(
		FIXTURE_CATEGORIES.map(({ slug }) => slug).sort(),
		Object.keys(EXPECTED_H1).sort(),
	);
	for (const { slug, category } of FIXTURE_ARTICLES) {
		assert.ok(Object.keys(EXPECTED_H1).includes(category?.slug), `${slug} : ${category?.slug}`);
	}
	assert.ok(EXPECTED_ARTICLES.politique.length === 0 && EXPECTED_ARTICLES.ia.length > 0);
});

test("la page de rubrique tire ses textes et son lien d'archive de consts.ts et lib/url.ts", () => {
	const page = readFileSync(join(SRC_DIR, 'pages/rubriques/[slug].astro'), 'utf8');
	assert.doesNotMatch(page, /Parcourir l'archive/);
	assert.doesNotMatch(page, /Les articles de la rubrique/);
	assert.doesNotMatch(page, /href="\/blog\/"/);
});
