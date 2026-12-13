import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readDistHtml } from '../scripts/lib/dist.mjs';

const pages = readDistHtml();
const pageNamed = (suffix) =>
	(pages.find(({ file }) => file.endsWith(suffix))?.html ?? '').replaceAll('&#39;', "'");
const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/)?.[0] ?? '';
const page = pageNamed('client/zero-audit/index.html');
const main = mainOf(page);
const offers = [
	...main.matchAll(/<article\b[^>]*class="[^"]*\boffer\b[^"]*"[^>]*>[\s\S]*?<\/article>/g),
].map(([html]) => html);

test('/zero-audit/ existe, est indexable et a un title qui dit le produit', () => {
	assert.ok(page, '/zero-audit/ absente');
	assert.doesNotMatch(page, /<meta name="robots" content="noindex"/);
	assert.match(page, /<title>[^<]*zero-audit[^<]*<\/title>/);
	assert.match(main, /<h1\b[^>]*>[^<]*zero-audit[^<]*<\/h1>/);
});

test('trois offres : libre, licence commerciale, audit réalisé pour vous', () => {
	assert.equal(offers.length, 3);
	assert.match(offers[0], /AGPL/);
	assert.match(offers[0], /href="https:\/\/github\.com\/zero-strategie\/zero-audit"/);
	assert.match(offers[0], /npm install @zero-strategie\/zero-audit-core/);
	assert.match(offers[1], /[Ll]icence commerciale/);
	assert.match(offers[2], /[Aa]udit/);
});

test('les offres payantes sont sur devis et mènent au contact, avec un sujet propre à chacune', () => {
	const subjects = offers.slice(1).map((offer) => {
		assert.match(offer, /[Ss]ur devis/);
		return offer.match(/href="mailto:contact@zero-strategie\.dev\?subject=([^"]+)"/)?.[1];
	});
	assert.ok(subjects.every(Boolean), 'lien mailto manquant');
	assert.notEqual(subjects[0], subjects[1]);
});

test('la page explique la double licence et lie la version en ligne', () => {
	assert.match(main, /<h2\b[^>]*>[^<]*double licence[^<]*<\/h2>/i);
	assert.match(main, /CLA|accord de contribution/);
	assert.match(main, /href="https:\/\/audit\.zero-strategie\.dev\/?"/);
});

test('l’accueil mène à la page zero-audit hors du menu aussi', () => {
	const home = mainOf(pageNamed('/client/index.html'));
	assert.match(home, /href="\/zero-audit\/"/);
});
