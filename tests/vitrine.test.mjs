import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readDistHtml } from '../scripts/lib/dist.mjs';
import { FIXTURE_ARTICLES } from '../scripts/lib/fixtures.mjs';

const pages = readDistHtml();
const pageNamed = (suffix) =>
	(pages.find(({ file }) => file.endsWith(suffix))?.html ?? '').replaceAll('&#39;', "'");
const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
const about = pageNamed('client/about/index.html');
const home = pageNamed('/client/index.html');
const CONTACT = 'mailto:contact@zero-strategie.dev';

test('/about/ nomme l’auteur, dit pour qui il travaille et donne un contact direct', () => {
	const main = mainOf(about);
	assert.match(main, /Nicolas AMOS DJORO/);
	assert.match(main, /expertise comptable/);
	assert.match(main, new RegExp(`<a\\b[^>]*href="${CONTACT}[^"]*"`));
	assert.match(main, /<a\b[^>]*href="https:\/\/me\.zero-strategie\.dev\/?"/);
});

test('/about/ présente les services aux cabinets dans une liste', () => {
	assert.match(mainOf(about), /<h2\b[^>]*>[^<]*cabinets[^<]*<\/h2>\s*<ul\b/);
});

test('l’accueil a un title, une description et un H1 qui disent l’offre', () => {
	const title = home.match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
	assert.match(title, /^zero-stratégie — /);
	assert.match(title, /IA souveraine/);
	assert.match(title, /experts-comptables/);
	const description = home.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';
	assert.match(description, /experts-comptables/);
	assert.ok(description.length <= 160, `description de ${description.length} caractères`);
	assert.match(mainOf(home).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '', /cabinets?/);
});

test('chaque article finit par un appel à parler, en lien vers le contact, sans script', () => {
	for (const { slug } of FIXTURE_ARTICLES) {
		const main = mainOf(pageNamed(`/blog/${slug}/index.html`));
		const cta = main.match(
			/<aside\b[^>]*class="[^"]*\barticle-cta\b[^"]*"[^>]*>[\s\S]*?<\/aside>/,
		)?.[0];
		assert.ok(cta, `CTA absent de ${slug}`);
		assert.match(cta, new RegExp(`href="${CONTACT}[^"]*"`), slug);
		assert.match(cta, /Parlons-en/, slug);
		assert.ok(
			main.indexOf('article-cta') > main.indexOf('class="content"'),
			`CTA avant le texte dans ${slug}`,
		);
	}
});

test('le CTA est un composant réutilisable lu depuis consts.ts', () => {
	const component = readFileSync(
		new URL('../src/components/ArticleCta.astro', import.meta.url),
		'utf8',
	);
	assert.match(component, /ARTICLE_CTA/);
	assert.doesNotMatch(component, /<script/);
});
