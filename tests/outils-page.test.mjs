import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readDistHtml } from '../scripts/lib/dist.mjs';

const pages = readDistHtml();
const pageNamed = (suffix) =>
	(pages.find(({ file }) => file.endsWith(suffix))?.html ?? '').replaceAll('&#39;', "'");
const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
const page = pageNamed('client/outils/index.html');
const main = mainOf(page);
const tools = [
	...main.matchAll(/<article\b[^>]*class="[^"]*\btool\b[^"]*"[^>]*>[\s\S]*?<\/article>/g),
].map(([html]) => html);

test('/outils/ existe, est indexable, avec un title et un H1 « Outils »', () => {
	assert.ok(page, '/outils/ absente');
	assert.doesNotMatch(page, /<meta name="robots" content="noindex"/);
	assert.match(page, /<title>Outils — zero-stratégie<\/title>/);
	assert.match(main, /<h1\b[^>]*>[^<]*Outils[^<]*<\/h1>/);
	const description = page.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';
	assert.ok(
		description.length > 0 && description.length <= 160,
		`${description.length} caractères`,
	);
});

test('deux outils : zero-audit disponible, le masquage de données en préparation', () => {
	assert.equal(tools.length, 2);
	assert.match(tools[0], /<h2\b[^>]*>[^<]*zero-audit[^<]*<\/h2>/);
	assert.match(tools[0], /Disponible/);
	assert.match(tools[0], /href="\/zero-audit\/"/);
	assert.match(tools[1], /données/);
	assert.match(tools[1], /En préparation/);
});

test('un outil en préparation n’a aucun lien : rien à essayer ni à acheter', () => {
	assert.doesNotMatch(tools[1], /<a\b/);
});

test('la page propose la lettre pour être prévenu des sorties, sans script', () => {
	assert.match(
		main,
		/<form\b[^>]*action="https:\/\/lettre\.zero-strategie\.dev\/subscription\/form"/,
	);
	assert.doesNotMatch(page, /<script\b(?![^>]*application\/ld\+json)/);
});

test('/zero-audit/ ramène à la page Outils', () => {
	assert.match(mainOf(pageNamed('client/zero-audit/index.html')), /href="\/outils\/"/);
});

test('outils.astro lit ses textes dans consts.ts', () => {
	const source = readFileSync(new URL('../src/pages/outils.astro', import.meta.url), 'utf8');
	assert.match(source, /\bTOOLS\b/);
});
