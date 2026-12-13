import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readDistHtml } from '../scripts/lib/dist.mjs';
import { FIXTURE_ARTICLES } from '../scripts/lib/fixtures.mjs';

// Doit rester l'UUID de listmonk_list_uuid dans zero-infra (roles/listmonk).
const LIST_UUID = 'd8ea5f62-94d1-4c0f-aa82-4130fff09ccb';
const ACTION = 'https://lettre.zero-strategie.dev/subscription/form';
const THANKS = 'https://zero-strategie.dev/lettre/merci/';

const pages = readDistHtml();
const pageNamed = (suffix) =>
	(pages.find(({ file }) => file.endsWith(suffix))?.html ?? '').replaceAll('&#39;', "'");
const formOf = (html) => html.match(/<form\b[^>]*>[\s\S]*?<\/form>/)?.[0] ?? '';
const inputNamed = (form, name) =>
	form.match(new RegExp(`<input\\b[^>]*\\bname="${name}"[^>]*>`))?.[0] ?? '';

const withNewsletter = [
	['accueil', pageNamed('/client/index.html')],
	...FIXTURE_ARTICLES.map(({ slug }) => [slug, pageNamed(`/blog/${slug}/index.html`)]),
];

test('l’accueil et chaque article ont le formulaire de la lettre, en POST vers listmonk', () => {
	for (const [name, html] of withNewsletter) {
		const form = formOf(html);
		assert.ok(form, `formulaire absent : ${name}`);
		assert.match(form, /\bmethod="post"/, name);
		assert.match(form, new RegExp(`\\baction="${ACTION}"`), name);
	}
});

test('le formulaire porte la liste, la page merci, l’e-mail requis et le pot de miel vide', () => {
	const form = formOf(pageNamed('/client/index.html'));
	assert.match(
		inputNamed(form, 'l'),
		new RegExp(`type="hidden"[^>]*value="${LIST_UUID}"|value="${LIST_UUID}"[^>]*type="hidden"`),
	);
	assert.match(inputNamed(form, 'next'), new RegExp(`value="${THANKS}"`));
	const email = inputNamed(form, 'email');
	assert.match(email, /type="email"/);
	assert.match(email, /\brequired\b/);
	const id = email.match(/\bid="([^"]+)"/)?.[1];
	assert.ok(id && form.includes(`for="${id}"`), 'le champ e-mail n’a pas de label');
	const nonce = inputNamed(form, 'nonce');
	assert.ok(nonce, 'pot de miel absent');
	assert.doesNotMatch(nonce, /\bvalue="[^"]+"/);
	assert.match(nonce, /tabindex="-1"/);
});

test('le formulaire dit « sans pistage » et la désinscription', () => {
	const form = formOf(pageNamed('/client/index.html'));
	const section = pageNamed('/client/index.html').match(
		/<section\b[^>]*class="[^"]*\bnewsletter\b[^"]*"[^>]*>[\s\S]*?<\/section>/,
	)?.[0];
	assert.ok(section && section.includes(form));
	assert.match(section, /sans pistage/i);
	assert.match(section, /désinscription/i);
});

test('/lettre/merci/ existe, explique la confirmation par mail et n’est pas indexée', () => {
	const merci = pageNamed('client/lettre/merci/index.html');
	assert.ok(merci, '/lettre/merci/ absente');
	assert.match(merci, /<h1\b[^>]*>[^<]+<\/h1>/);
	assert.match(merci, /confirm/i);
	assert.match(merci, /<meta name="robots" content="noindex"/);
	assert.doesNotMatch(formOf(merci), /<form/);
});

test('le composant Newsletter lit ses textes et son UUID dans consts.ts, sans script', () => {
	const component = readFileSync(
		new URL('../src/components/Newsletter.astro', import.meta.url),
		'utf8',
	);
	assert.match(component, /NEWSLETTER/);
	assert.doesNotMatch(component, /<script/);
	assert.match(
		readFileSync(new URL('../src/consts.ts', import.meta.url), 'utf8'),
		new RegExp(LIST_UUID),
	);
});
