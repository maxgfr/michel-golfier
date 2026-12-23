import type { NextPage } from "next";
import NextLink from "next/link";
import { Book } from "../src/components/book";
import { Layout } from "../src/components/layout";
import { BASE_URL } from "../src/config";
import { SEO } from "../src/components/seo";
import { personSchema, websiteSchema } from "../src/utils/jsonld";
import { Book1992, Book1998, Book2017, Book2023 } from "../src/data";
import styles from "../styles/home.module.css";

const books = [Book1992, Book1998, Book2017];

const Page: NextPage = () => {
  return (
    <>
      <SEO
        title="Michel Golfier, auteur auvergnat d'histoire locale"
        description="Michel Golfier, auteur auvergnat, présente ses quatre livres d'histoire locale sur Neschers, Plauzat et Jean-Baptiste Croizet, dont trois à lire en ligne."
        jsonLd={[
          websiteSchema,
          personSchema,
          {
            "@type": "ItemList",
            name: "Ouvrages de Michel Golfier",
            numberOfItems: books.length + 1,
            itemListElement: [
              ...books.map((book, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: `${BASE_URL}/ouvrages/${book.key}`,
                name: book.title,
              })),
              {
                "@type": "ListItem",
                position: books.length + 1,
                name: Book2023.title,
              },
            ],
          },
        ]}
      />
      <Layout>
        <div className="split">
          <div className="split-title">
            <h1 className={styles.name}>Michel Golfier</h1>
            <p className={styles.role}>Auteur auvergnat</p>
            <figure className={styles.epigraph}>
              <blockquote>
                <p>
                  &laquo;&nbsp;Quand un vieillard meurt, c&rsquo;est toute une bibliothèque qui brûle&nbsp;&raquo;
                </p>
              </blockquote>
              <figcaption>&mdash; Amadou Hampaté Bâ</figcaption>
            </figure>
            <p>
              Attaché à mes racines auvergnates, je suis l&rsquo;auteur de quatre livres
              ayant tous le même dénominateur commun, à savoir la vie locale
              d&rsquo;autrefois, remontant parfois le temps sur plusieurs siècles. Faute
              d&rsquo;avoir su ou pu interroger nos anciens, nous n&rsquo;avons pas été
              capables, ou tellement peu, d&rsquo;accueillir la mémoire.
            </p>
          </div>

          <section id="ouvrages" aria-labelledby="ouvrages-title">
            <h2 id="ouvrages-title" className={styles.sectionTitle}>
              Mes ouvrages
            </h2>
            <Book
              title={Book1992.title}
              summary={[
                "Dans mon premier livre, je décris la vie des villageois et du monde rural de mon village sur 150 ans à travers certains événements politiques ou agricoles qui marquèrent la France à différentes époques et qui eurent des répercussions dans les villages de l'Hexagone. Neschers a eu un passé préhistorique et historique important, comme dans beaucoup de bourgs de notre région d'ailleurs. Furent trouvées notamment des monnaies celtiques, des poteries, des traces de construction gallo-romaine, mais aussi une sculpture en arkose « le cavalier à l'anguipède ».",
              ]}
              cover={Book1992.cover}
              href="/ouvrages/l-histoire-de-neschers"
            />
            <Book
              title={Book1998.title}
              summary={[
                "Dans un second, je retrace l'existence et l'œuvre d'un éminent et remarquable savant paléontologiste du XIXe siècle qui de surcroît fut curé de Neschers. Tout au long de sa destinée, il fit de nombreuses découvertes d'ossements fossilisés, mais aussi d'un bois de renne sculpté où était représenté un cheval. Il donna de nombreuses conférences en France et en Europe, et fut membre de plusieurs instituts.",
              ]}
              cover={Book1998.cover}
              href="/ouvrages/jean-baptiste-croizet"
            />
            <Book
              title={Book2017.title}
              summary={[
                "Dans le troisième, j'évoque à l'aide d'archives privées des XVIIe, XVIIIe et XIXe siècles, de délibérations des conseils municipaux de Plauzat de 1838 à 1920, etc., la vie des hommes, faite de labeur dans cette France paysanne sous la royauté, mais aussi de leur émancipation au cours du temps et au gré des événements, grâce surtout aux progrès et avancées réalisés dans divers domaines tels que l'hygiène et la médecine, qui contribuèrent grandement à faire reculer l'âge de la mort ; l'éducation fut un facteur important pour la prise de conscience d'un grand nombre d'entre eux pour la liberté et la démocratie, sans oublier bien évidemment l'apport des sciences et de nouvelles techniques qui facilitèrent grandement la vie quotidienne de nos concitoyens. Mais hélas ! ils n'allaient pas échapper à divers conflits.",
              ]}
              cover={Book2017.cover}
              href="/ouvrages/notes-plauzat-villages-voisins"
            />
            <Book
              title={Book2023.title}
              summary={[
                "Cet ouvrage tire ses origines d'archives notariales sur l’Auvergne des XVIIe, XVIIIe et XIXe siècles, ainsi que de diverses décisions de conseils municipaux du XIXe et début XXe siècle.",
                "Au cours de ce voyage, plusieurs thèmes sont alors abordés : L’Ancien Régime, la Révolution, l’industrialisation, le travail de la vigne, l’alcool et ses ravages dans la population, l’apprentissage sous l’Ancien Régime, l’enseignement (religieux et laïque), les deux guerres mondiales, la condition de la femme d’hier à aujourd’hui, de sa lente mais progressive indépendance, enfin reconnue comme un Être à part entière, prenant de plus en plus de responsabilité, au sein même de l’encadrement (cadres A dans la fonction publique, cadres supérieures dans le privé, patronnes de start-up, élues parlementaires, mais aussi présentes dans toutes les professions libérales).",
                "Le XXIe siècle n’est pas oublié, d’autres événements sont aussi présents dans cet ouvrage tels que : le terrorisme, l’écologie, l’exploitation des enfants au travail (subissant aussi les abus de prédateurs). Conflits et bruits de bottes sur différentes frontières de notre planète, avec notamment l’invasion de l’Ukraine par la Russie.",
                "La folie meurtrière des hommes allait les emporter vers deux grands conflits, et si aujourd'hui les guerres ont changé de champs de bataille s'exportant vers d'autres continents, en ce début du XXIe siècle, le monde doit faire face à un nouveau danger qu'est le terrorisme salafiste radical proclamant le djihad et la charia, tuant ou blessant des centaines de milliers d'innocents en France, en Europe et dans le monde.",
                <>
                  Afin d&apos;acquérir un ou plusieurs exemplaires, contactez-moi via le{" "}
                  <NextLink href="/contact">formulaire de contact</NextLink>. Je vous
                  répondrai dans les plus brefs délais.
                </>,
              ]}
              cover={Book2023.cover}
              href="/contact"
            />
          </section>
        </div>
      </Layout>
    </>
  );
};

export default Page;
