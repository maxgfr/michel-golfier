import type { NextPage } from "next";
import NextLink from "next/link";
import { BookList } from "../src/components/book-list";
import { Layout } from "../src/components/layout";
import { BASE_URL } from "../src/config";
import { type BookLink, bookLinks } from "../src/data";
import { SEO } from "../src/components/seo";
import {
	personSchema,
	breadcrumbSchema,
	websiteSchema,
	WEBSITE_ID,
	PERSON_ID,
} from "../src/utils/jsonld";
import { frenchTypography } from "../src/utils/text";

const paragraphs = [
	"Michel Golfier est né le 29 novembre 1949 à Clermont-Ferrand. Après avoir travaillé trente-huit ans dans la fonction publique hospitalière, il se consacre à l'écriture. L'ensemble de ses ouvrages reflète bien toute sa sensibilité pour le terroir.",
	"Attaché à ses racines auvergnates, il est notamment l'auteur de quatre livres ayant tous le même dénominateur commun, à savoir la vie locale d'autrefois, remontant parfois le temps jusqu'au milieu du XXe siècle. Faisant sienne cette citation d'un écrivain africain, Amadou Hampaté Bâ, « quand un vieillard meurt, c'est une bibliothèque qui brûle », cela est vrai quel que soit le pays ou le peuple. Faute d'avoir su ou pu interroger nos anciens, nous n'avons pas été capables d'accueillir la mémoire, ou tellement peu.",
	"Dans son premier livre, il décrit la vie des villageois et du monde rural de son village sur 150 ans à travers certains événements agricoles ou politiques qui marquèrent la France à différentes époques. Neschers a eu un passé préhistorique et historique important ; y furent trouvées, notamment, des monnaies celtiques, des poteries et des traces de construction gallo-romaine, mais aussi une sculpture en calcaire tendre « Le cavalier à l'anguipède ».",
	"Dans le second, il retrace l'existence et l'œuvre d'un éminent et remarquable savant paléontologiste du XIXe siècle qui de surcroît fut curé de Neschers. Il fit tout au long de sa vie de nombreuses découvertes d'ossements fossilisés, mais aussi d'un bois de renne gravé par la main de l'homme représentant un cheval, daté d'environ 12 000 ans. Il donna de nombreuses conférences en France et en Europe et fut membre de plusieurs instituts.",
	"Dans un troisième, il évoque à l'aide d'archives privées des XVIIe, XVIIIe et XIXe siècles, de délibérations des conseils municipaux de Plauzat de 1838 à 1920, etc., la vie des hommes, faite de labeur dans cette France paysanne sous la royauté, mais aussi de leur émancipation au cours du temps et au gré des événements, grâce notamment à l'école de la République, mais aussi aux progrès réalisés dans divers domaines, tels que l'hygiène, la médecine, sans oublier bien évidemment la chirurgie ; tout cela contribua grandement à faire reculer l'âge de la mort. L'apport des sciences et des nouvelles techniques facilitèrent de beaucoup la vie quotidienne de nos concitoyens. Mais hélas ! ils n'allaient pas échapper aux divers conflits qui allaient marquer et endeuiller les familles dans ce XXe siècle.",
	"Dans un quatrième ouvrage, « L'Homme et son devenir : trois siècles de notes prises en Auvergne et ailleurs », il puise dans des archives notariales sur l'Auvergne des XVIIe, XVIIIe et XIXe siècles, ainsi que dans diverses décisions de conseils municipaux du XIXe et début du XXe siècle. Plusieurs thèmes y sont abordés : l'Ancien Régime, la Révolution, l'industrialisation, le travail de la vigne, l'enseignement religieux et laïque, les deux guerres mondiales, mais aussi la condition de la femme d'hier à aujourd'hui et sa lente mais progressive indépendance. Le XXIe siècle n'est pas oublié, avec le terrorisme, l'écologie, l'exploitation des enfants, ainsi que les conflits contemporains, notamment l'invasion de l'Ukraine par la Russie.",
];

type Props = { books: BookLink[] };

const Page: NextPage<Props> = ({ books }) => {
	return (
		<>
			<SEO
				title="Biographie de Michel Golfier, auteur auvergnat"
				description="Né en 1949 à Clermont-Ferrand, Michel Golfier est l'auteur de quatre livres sur la vie locale d'autrefois en Auvergne, notamment à Neschers et à Plauzat."
				url={`${BASE_URL}/biographie`}
				ogType="profile"
				profile={{ firstName: "Michel", lastName: "Golfier" }}
				jsonLd={[
					websiteSchema,
					{
						"@type": "ProfilePage",
						"@id": `${BASE_URL}/biographie#webpage`,
						url: `${BASE_URL}/biographie`,
						name: "Biographie de Michel Golfier, auteur auvergnat",
						isPartOf: { "@id": WEBSITE_ID },
						mainEntity: { "@id": PERSON_ID },
					},
					personSchema,
					breadcrumbSchema([
						{ name: "Accueil", item: BASE_URL },
						{ name: "Biographie" },
					]),
				]}
			/>
			<Layout>
				<div className="split">
					<h1 className="split-title">Biographie</h1>
					<div className="prose">
						{paragraphs.map((text, i) => (
							<p key={i}>{frenchTypography(text)}</p>
						))}
						<BookList title="Ses ouvrages" books={books} />
						<p className="aside">
							Une question sur ses livres&nbsp;?{" "}
							<NextLink href="/contact">Contactez Michel Golfier</NextLink>.
						</p>
					</div>
				</div>
			</Layout>
		</>
	);
};

export async function getStaticProps(): Promise<{ props: Props }> {
	return { props: { books: bookLinks } };
}

export default Page;
