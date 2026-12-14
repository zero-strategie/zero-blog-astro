/**
 * Site-wide values and user-facing strings. They move to the Strapi `global`
 * single type once the frontend reads it (AGENTS.md 5.6); until then this is
 * their only home.
 */
import type { ContentType, SourceLevel } from './types/domain';

export const SITE_TITLE = 'zero-stratégie';
export const SITE_TAGLINE = 'carnet indépendant — open source, IA, souveraineté';
export const SITE_DESCRIPTION =
	"Veille sur l'IA souveraine et l'open source pour les professionnels qui ne peuvent pas exposer leurs données : ce que dit le droit, ce qui marche.";
/** Title de l'accueil : la marque d'abord, puis l'offre. Les autres pages gardent « Page — zero-stratégie ». */
export const HOME_TITLE = 'zero-stratégie — IA souveraine et open source, sans exposer vos données';
export const DEFAULT_SHARE_IMAGE_PATH = '/og-default.png';

/**
 * `sections` : premiers segments d'URL qui allument aussi ce lien (les pages
 * produit vivent hors de /outils/ mais appartiennent à cette entrée du menu).
 */
export const NAV_LINKS: readonly { href: string; label: string; sections?: readonly string[] }[] = [
	{ href: '/', label: 'Accueil' },
	{ href: '/blog/', label: 'Archive' },
	{ href: '/outils/', label: 'Outils', sections: ['zero-audit'] },
	{ href: '/about/', label: 'À propos' },
];

export const SOURCE_URL = 'https://github.com/zero-strategie/zero-blog-astro';
export const AUTHOR_SITE_URL = 'https://me.zero-strategie.dev/';
export const CONTACT_EMAIL = 'contact@zero-strategie.dev';
const contactHref = (subject: string): string =>
	`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
export const RSS_PATH = '/rss.xml';

// Licence provisoire (Q1), à faire confirmer par le client.
export const LICENSE = {
	name: 'CC BY-SA 4.0',
	url: 'https://creativecommons.org/licenses/by-sa/4.0/deed.fr',
} as const;
export const SKIP_LINK_LABEL = 'Aller au contenu';

// Les rubriques sont les catégories Strapi : `slug` doit être celui de la catégorie dans cms-zero.
// Le numéro et le libellé court restent ici, c'est de la mise en page (tampon, navigation).
export const CATEGORIES = [
	{ slug: 'open-source', number: '01', label: 'Open source' },
	{ slug: 'ia', number: '02', label: 'IA' },
	{ slug: 'souverainete', number: '03', label: 'Souveraineté' },
	{ slug: 'politique', number: '04', label: 'Politique' },
	{ slug: 'geopolitique', number: '05', label: 'Géopolitique' },
] as const;

export const CATEGORY_SLUGS = CATEGORIES.map(({ slug }) => slug) as [
	(typeof CATEGORIES)[number]['slug'],
	...(typeof CATEGORIES)[number]['slug'][],
];

type Category = (typeof CATEGORIES)[number];
export type CategorySlug = Category['slug'];

export const CATEGORY_BY_SLUG = Object.fromEntries(
	CATEGORIES.map((category) => [category.slug, category]),
) as Record<CategorySlug, Category>;

export const isCategorySlug = (slug: string): slug is CategorySlug =>
	Object.hasOwn(CATEGORY_BY_SLUG, slug);

/** La rubrique d'une catégorie Strapi, si elle en est une. */
export const rubriqueOf = (category?: { slug: string }): CategorySlug | undefined =>
	category && isCategorySlug(category.slug) ? category.slug : undefined;

export const categoryHeading = (slug: CategorySlug): string => {
	const { number, label } = CATEGORY_BY_SLUG[slug];
	return `§${number} ${label}`;
};

export const EMPTY_CATEGORY_MESSAGE = "Rien d'imprimé ici pour l'instant";
export const ARCHIVE_LINK_LABEL = "Parcourir l'archive";
export const categoryDescription = (label: string): string =>
	`Les articles de la rubrique ${label}.`;

export const NAV_LABEL = 'Navigation principale';
export const CATEGORIES_NAV_LABEL = 'Rubriques';
export const LICENSE_PREFIX = 'contenu sous licence';
export const FOOTER_LINKS = [
	{ href: RSS_PATH, label: 'RSS' },
	{ href: SOURCE_URL, label: 'GitHub' },
] as const;

export const MANIFESTO = {
	kicker: 'Ligne éditoriale',
	title:
		'L’IA et l’open source, pour ceux qui ne peuvent pas exposer les données qu’on leur confie.',
	paragraphs: [
		"zero-stratégie relaie et explique l'actualité de l'open source, de l'intelligence artificielle et de la souveraineté numérique, pour les professionnels qui ne peuvent pas exposer leurs données (cabinets, professions tenues au secret, PME, développeurs) : où sont hébergées les données, ce que disent les textes, quels outils tiennent leurs promesses.",
		"Chaque article s'appuie sur des sources citées et datées. Les faits sont présentés tels qu'ils sont, les positions de chaque partie attribuées à leurs auteurs, et toute opinion est signalée comme telle.",
	],
} as const;
export const FEATURED_LABEL = 'À la une';
export const SUMMARY_LABEL = 'Sommaire';
export const EMPTY_HOME_MESSAGE = "Rien d'imprimé pour l'instant. Revenez au prochain tirage.";

export const UPDATED_ON_LABEL = 'Mis à jour le';
export const readingTimeLabel = (minutes: number): string => `${minutes} min de lecture`;

export const ARCHIVE_TITLE = 'Archive';
export const ARCHIVE_DESCRIPTION = 'Tous les articles publiés, du plus récent au plus ancien.';
export const EMPTY_ARCHIVE_MESSAGE = "Rien d'imprimé pour l'instant. Revenez au prochain tirage.";

export const ABOUT = {
	title: 'À propos',
	description:
		'Nicolas AMOS DJORO, développeur freelance : IA souveraine et outils open source pour les professionnels qui ne peuvent pas exposer leurs données.',
	author: 'Nicolas AMOS DJORO',
	lead: "Je suis Nicolas AMOS DJORO, développeur freelance. J'aide les professionnels tenus au secret à utiliser l'IA sans faire sortir les données de leurs clients de chez eux.",
	paragraphs: [
		"zero-stratégie est mon carnet de veille : des notes sourcées sur l'open source, l'intelligence artificielle et la souveraineté numérique, écrites pour être lues, discutées et réutilisées.",
		'Le site est volontairement léger : pas de pistage, pas de script, pas de régie publicitaire. Les articles sont publiés sous licence libre, et le code du carnet est ouvert.',
	],
	servicesTitle: 'Ce que je fais pour les cabinets',
	services: [
		'Installer un assistant IA hébergé chez vous ou sur un serveur en France, pour rédiger, résumer et chercher dans vos dossiers sans envoyer de données à un service américain.',
		'Auditer les outils IA déjà utilisés au cabinet : où partent les données, sous quel contrat, avec quel risque pour le secret professionnel.',
		"Brancher l'IA sur vos logiciels et vos documents existants, avec des briques open source que vous gardez si nous arrêtons de travailler ensemble.",
	],
	contactTitle: 'Me contacter',
	contactText: 'Un projet, une question sur vos outils actuels ? Écrivez-moi.',
	contact: { label: CONTACT_EMAIL, href: contactHref('Prise de contact depuis zero-stratégie') },
	authorSite: { label: 'Mon profil et mes références', href: AUTHOR_SITE_URL },
	source: {
		text: 'Une correction sur un article ? Le dépôt source est aussi ouvert :',
		label: 'écrire via le dépôt source',
		href: SOURCE_URL,
	},
} as const;

/**
 * Page /outils/ : la liste des outils. Un outil « en préparation » n'a pas de
 * lien : ne rien y promettre (date, prix, fonctions) tant qu'il n'est pas sorti.
 */
export const TOOLS = {
	title: 'Outils',
	description:
		'Des outils libres pour utiliser le numérique sans céder vos données : zero-audit, l’audit SEO technique, et un outil de masquage de données en préparation.',
	lead: 'Des outils libres pour utiliser le numérique sans céder vos données. Le code est public, vous pouvez les installer chez vous.',
	items: [
		{
			name: 'zero-audit',
			status: 'Disponible',
			text: "L'audit SEO technique libre : il explore votre site, liste ce qui gêne son référencement et garde l'historique de chaque audit. Le calcul du score est lisible dans le code, et les résultats restent sur votre machine si vous l'installez.",
			link: { label: 'Découvrir zero-audit', href: '/zero-audit/' },
		},
		{
			name: 'Masquage de données',
			status: 'En préparation',
			text: "Masquer les données sensibles d'un document avant de l'envoyer à une IA. La lettre annoncera sa sortie.",
		},
	],
	newsletterTitle: 'Être prévenu des sorties',
} as const;

/**
 * Page produit /zero-audit/. Les faits viennent du dépôt zero-audit (README,
 * COPYRIGHT, CLA.md) : ne rien promettre ici qui n'y figure pas.
 */
export const ZERO_AUDIT = {
	title: 'zero-audit, l’audit SEO technique libre — zero-stratégie',
	description:
		"zero-audit liste ce qui gêne le référencement d'un site. Libre sous AGPL, en licence commerciale pour l'intégrer, ou audit réalisé pour vous, sur devis.",
	heading: 'zero-audit',
	back: { label: '← Tous les outils', href: '/outils/' },
	lead: "zero-audit explore un site comme le ferait un moteur de recherche et liste ce qui gêne son référencement : pages en erreur, redirections en chaîne, titres et descriptions manquants ou en double, liens internes cassés, HTTPS incomplet, robots.txt, sitemap et llms.txt. Chaque audit est conservé tel quel, pour voir ce qui a changé d'une fois sur l'autre.",
	onlineText: 'Le plus simple pour voir ce que ça donne :',
	online: { label: 'essayer la version en ligne', href: 'https://audit.zero-strategie.dev/' },
	offersTitle: 'Trois façons de l’utiliser',
	offers: [
		{
			name: 'Libre',
			price: 'Gratuit',
			text: "Le moteur est publié sous licence AGPL-3.0 : vous l'installez, l'utilisez en ligne de commande ou comme bibliothèque, l'étudiez et le modifiez.",
			code: 'npm install @zero-strategie/zero-audit-core',
			link: { label: 'Le code sur GitHub', href: 'https://github.com/zero-strategie/zero-audit' },
		},
		{
			name: 'Licence commerciale',
			price: 'Sur devis',
			text: "Pour les agences et éditeurs de logiciels qui veulent intégrer ou héberger zero-audit dans leur propre produit sans les obligations de l'AGPL, notamment sans publier leur code.",
			link: { label: 'Demander un devis', href: contactHref('zero-audit : licence commerciale') },
		},
		{
			name: 'Audit réalisé pour vous',
			price: 'Sur devis',
			text: "Je lance l'audit de votre site, je trie les résultats et je vous remets un plan de correction par ordre de priorité, expliqué sans jargon.",
			link: { label: 'Demander un devis', href: contactHref('zero-audit : audit de mon site') },
		},
	],
	faqTitle: 'La double licence, en clair',
	faq: [
		{
			question: 'Pourquoi deux licences ?',
			answer:
				"Le code public reste sous AGPL-3.0 : tout le monde peut l'utiliser et l'améliorer. Zero Stratégie propose en plus une licence commerciale, pour ceux que les obligations de l'AGPL empêchent de l'intégrer à un produit fermé. C'est aussi sous cette autre licence que tourne la version en ligne.",
		},
		{
			question: 'Ai-je besoin de la licence commerciale ?',
			answer:
				"Pour auditer vos propres sites avec l'outil tel quel, non : l'AGPL suffit. La question se pose si vous modifiez zero-audit et le proposez à d'autres, par exemple comme service en ligne, sans vouloir publier vos modifications. Dans le doute, écrivez-moi ; ceci n'est pas un avis juridique.",
		},
		{
			question: 'Et si je contribue au code ?',
			answer:
				"Chaque contribution passe par un accord de contribution (CLA) : vous restez propriétaire de votre code et accordez à Zero Stratégie le droit de le distribuer aussi sous licence commerciale. C'est ce qui permet la double licence.",
		},
	],
} as const;

/** Lien de l'accueil vers la page produit. */
export const HOME_PRODUCT = {
	text: 'Un outil libre issu de ce carnet :',
	link: { label: 'zero-audit, l’audit SEO technique', href: '/zero-audit/' },
} as const;

/**
 * La lettre (composant Newsletter) : formulaire HTML pur, posté sur listmonk
 * (zero-infra, roles/listmonk). `listUuid` doit rester listmonk_list_uuid ;
 * `thanksUrl` doit rester listmonk_thanks_url, seule redirection que listmonk accepte.
 */
export const NEWSLETTER = {
	title: 'La lettre',
	text: "Un article par semaine sur l'IA souveraine et l'open source, pour garder la main sur vos données, dans votre boîte mail.",
	action: 'https://lettre.zero-strategie.dev/subscription/form',
	listUuid: 'd8ea5f62-94d1-4c0f-aa82-4130fff09ccb',
	thanksUrl: 'https://zero-strategie.dev/lettre/merci/',
	emailLabel: 'Votre adresse e-mail',
	submitLabel: "S'inscrire",
	honeypotLabel: 'Ne pas remplir ce champ',
	privacy:
		'Sans pistage : ni pixel, ni lien espion. Un mail de confirmation, puis désinscription en un clic dans chaque lettre.',
} as const;

export const NEWSLETTER_THANKS = {
	title: 'Presque fini',
	description:
		'Confirmez votre inscription à la lettre de zero-stratégie depuis le mail que vous venez de recevoir.',
	paragraphs: [
		'Un mail de confirmation vient de partir vers votre adresse. Cliquez sur le lien qu’il contient : sans ce clic, vous ne recevrez rien.',
		'Rien dans votre boîte ? Regardez dans les indésirables, ou écrivez-moi.',
	],
	back: { label: "Revenir à l'accueil", href: '/' },
} as const;

/** Appel de fin d'article (composant ArticleCta) : lien direct vers le contact, sans script. */
export const ARTICLE_CTA = {
	label: 'Vos données',
	text: "Vous voulez utiliser l'IA sans exposer les données de vos clients ?",
	link: { label: 'Parlons-en', href: contactHref('IA et données clients : parlons-en') },
} as const;

export const NOT_FOUND = {
	kicker: '404',
	title: 'Page introuvable',
	description: "Cette adresse n'existe pas ou plus.",
	message:
		"Cette page n'a pas été imprimée, ou elle a été retirée du tirage. Reprenez par l'un des points d'entrée ci-dessous.",
	homeLabel: "Retour à l'accueil",
	categoriesLabel: 'Ou feuilletez une rubrique',
} as const;

/** Content locale sent to Strapi on every localised request. */
export const LOCALE = 'fr';
/** `<html lang>` and `inLanguage`. */
export const LANG = 'fr';

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
	actualite: 'Actualité',
	analyse: 'Analyse',
	enquete: 'Enquête',
	explainer: 'Décryptage',
	opinion: 'Opinion',
};

export const SOURCE_LEVEL_LABELS: Record<SourceLevel, string> = {
	primaire: 'Source primaire',
	institutionnelle: 'Source institutionnelle',
	presse: 'Presse',
	secondaire: 'Source secondaire',
	projet: 'Projet',
};

export const ARTICLE_LABELS = {
	by: 'Par',
	verifiedOn: 'Vérifié le',
	opinionNotice:
		"Tu lis un texte d'opinion : il défend le point de vue de son auteur et n'engage que lui. Les faits sur lesquels il s'appuie sont sourcés en fin d'article.",
	opinionQuoteNotice:
		"Ce passage exprime une opinion, pas un constat. Les faits sur lesquels il s'appuie sont sourcés en fin d'article.",
	erratum: 'Rectificatif',
	faq: 'Questions fréquentes',
	sources: 'Sources',
	noSources: 'Cet article ne cite aucune source.',
	publishedOn: 'publié le',
	consultedOn: 'consulté le',
	tags: 'Mots-clés',
	missingSource: (index: number): string => `Source ${index} introuvable`,
	citation: (index: number, title: string): string => `Source ${index} : ${title}`,
} as const;

export const TAG_PAGE = {
	title: (name: string): string => `#${name}`,
	description: (name: string): string => `Les articles marqués « ${name} ».`,
} as const;
