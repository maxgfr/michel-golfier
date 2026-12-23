export type Book = {
  key: string;
  title: string;
  // Title and description of the page in search results: about 60 and 150 characters
  seoTitle: string;
  seoDescription: string;
  // The whole book, for those that can be read online
  path?: string;
  summary: string;
  additionalInformation?: string;
  // Table of contents printed in the book
  contents?: BookSection[];
  images: Array<BookImage>;
  isbn?: string;
  cover: BookImage;
  // Year printed in the book, or in the press for the third one
  published?: string;
  tags: Array<string>;
  entities: SchemaEntity[];
  genre: string[];
};

export type BookSection = {
  title: string;
  // As printed in the book
  pages: string;
  // Page of the PDF where the section starts: covers and unnumbered pages count
  readerPage: number;
};

export type BookImage = {
  source: string;
  alt: string;
  // Real size of the file, so that the page keeps its room before it is loaded
  width: number;
  height: number;
};

export type SchemaEntity =
  | { type: "Place"; name: string; addressRegion?: string; latitude?: number; longitude?: number }
  | { type: "Person"; name: string; description?: string }
  | { type: "Thing"; name: string };

export const Book1992: Book = {
  key: "l-histoire-de-neschers",
  title:
    "L'Histoire d'un village du Puy-de-Dôme de l'an 1830 à nos jours, Neschers",
  seoTitle: "Histoire de Neschers, Puy-de-Dôme | Livre de Michel Golfier",
  seoDescription:
    "Cent cinquante ans de la vie de Neschers, village du Puy-de-Dôme : élus, agriculture, vie des habitants. Un livre de Michel Golfier à lire en ligne.",
  path: "/assets/L-Histoire-de-Neschers.pdf",
  summary:
    "J'ai essayé dans cette monographie de faire resurgir les racines d'un passé, images lointaines et fugaces, mais pourtant si proches de nous sur l'humaine condition. De souffrance en joie, de désespoir en espérance, de recul en progrès, l'homme traversa avec courage les épreuves du temps. Cette monographie n'aurait pu voir le jour sans la consultation évidente de plusieurs centaines de pages de délibérations des différents conseils municipaux du village de Neschers qui se sont succédé depuis plus de 150 ans, d'archives privées, ainsi que d'actes notariés.",
  additionalInformation:
    "<em>Je ne saurais trop vous recommander le site « Fontaines de France », impressionnant panorama sur la richesse artistique, sculptures sortant des mains d'habiles artistes régionaux ou nationaux, fontaines aux multiples aspects, monuments présentant une très grande variété de formes et de styles, des plus complexes aux plus épurés, alliant à la fois beauté et simplicité. Tailler, ciseler, façonner, tels furent les maîtres mots de nos virtuoses du temps jadis, mais aussi de nos contemporains, où fontaines et « l'eau symbole de vie » sont intimement liées dans une unique et profonde harmonie. Actuellement 2868 fontaines sont recensées dans 1617 villes.</em>",
  contents: [
    { title: "Introduction", pages: "1 et 2", readerPage: 7 },
    { title: "Sur les traces du passé", pages: "3 à 10", readerPage: 9 },
    { title: "Graphiques et explications", pages: "11 à 15", readerPage: 18 },
    { title: "Liste des élus dans le premier tiers du XIXe siècle, et déroulement des élections dans les communes et départements sur deux siècles", pages: "16 à 18", readerPage: 23 },
    { title: "Bourbon-Orléans", pages: "19 à 44", readerPage: 26 },
    { title: "IIe République", pages: "45 à 53", readerPage: 53 },
    { title: "Second Empire", pages: "54 à 64", readerPage: 63 },
    { title: "IIIe République avant 1914", pages: "65 à 99", readerPage: 75 },
    { title: "IIIe République après 1914", pages: "100 à 113", readerPage: 111 },
    { title: "IVe et Ve Républiques", pages: "114 à 124", readerPage: 126 },
    { title: "Conclusion", pages: "125 à 133", readerPage: 139 },
    { title: "Bibliographie", pages: "134", readerPage: 149 },
  ],
  images: [
    {
      source: `/img/Presse_92_Page_1.jpg`,
      alt: "Articles de presse publiés en 1998 sur L'Histoire d'un village du Puy-de-Dôme de l'an 1830 à nos jours, Neschers.",
      width: 1920,
      height: 1043,
    },
    {
      source: `/img/Presse_92_Page_2.jpg`,
      alt: "Articles de presse publiés en 1998 sur L'Histoire d'un village du Puy-de-Dôme de l'an 1830 à nos jours, Neschers.",
      width: 1920,
      height: 1722,
    },
    {
      source: `/img/Presse_92_Page_3.jpg`,
      alt: "Articles de presse publiés en 1998 sur L'Histoire d'un village du Puy-de-Dôme de l'an 1830 à nos jours, Neschers.",
      width: 1920,
      height: 1395,
    },
  ],
  cover: {
    source: `/img/livre1.jpg`,
    alt: "Histoire d'un village du Puy-de-Dôme de l'an 1830 à nos jours, Neschers",
    width: 480,
    height: 718,
  },
  published: "1991",
  tags: [
    "Histoire",
    "Neschers",
    "L'Histoire de Neschers",
    "Histoire d'un village du Puy-de-Dôme",
    "Histoire d'un village du Puy-de-Dôme de l'an 1830 à nos jours, Neschers",
    "Auvergne",
    "Puy-de-Dôme",
    "Michel Golfier",
  ],
  entities: [
    { type: "Place", name: "Neschers", addressRegion: "Puy-de-Dôme", latitude: 45.5903, longitude: 3.1633 },
    { type: "Place", name: "Puy-de-Dôme", addressRegion: "Auvergne-Rhône-Alpes" },
    { type: "Thing", name: "Histoire locale" },
    { type: "Thing", name: "Histoire de France" },
  ],
  genre: ["Histoire"],
};

export const Book1998: Book = {
  key: "jean-baptiste-croizet",
  title: "Jean-Baptiste Croizet, curé de Neschers et paléontologue",
  seoTitle: "Jean-Baptiste Croizet, curé et paléontologue | Michel Golfier",
  seoDescription:
    "Biographie de Jean-Baptiste Croizet (1787-1859), curé de Neschers et paléontologue, ami de Cuvier. Un livre illustré de Michel Golfier à lire en ligne.",
  path: "/assets/Jean-Baptiste-Croizet.pdf",
  summary:
    "J'ai surtout voulu, dans cette biographie, mettre l'accent sur le savant, le conférencier, l'écrivain et le voyageur qu'il fut tout au long de sa vie.<br/>Travailleur infatigable, il passa une partie importante de son temps dans la recherche sur les divers fossiles (ossements, poissons, plantes, fleurs), mais n'en oublia pas pour autant la géologie, l'étude des monuments anciens, les conférences, etc.<br/>Il eut pour amis de nombreux savants tels que : le baron Cuvier, Geoffroy Saint Hilaire, le comte de Rési, mais aussi bien d'autres prestigieux personnages ; parmi ses relations figurèrent des ministres et l'on compta même des proches des différentes familles royales qui se succédèrent. Homme d'une grande modestie, comme il le fut d'ailleurs tout au long de son existence, il mena une vie exemplaire en se tenant loin des honneurs.<br/>Le livre compte environ 320 pages abondamment illustrées, agrémentées à la fin de chaque chapitre d'un glossaire, suivi de nombreuses reproductions de cartes anciennes, de planches, de dessins et de graphiques.",
  additionalInformation:
    "<em>Cette biographie est référencée dans une publication anglaise d'antiquité de mars 2012, dont le titre est : « <span lang='en'>Lost and found: the remarkable curatorial history of one of the earliest discoveries of Palaeolithic portable art</span> », pages 237-244. Les auteurs sont : S-M. Bello, G. Delbarre, S.A. Parglitt, A.P. Curraant, R.Krusznski et C.B. Stringer.<br />Jean-Baptiste Croizet découvrit à Neschers un bois de renne gravé représentant partiellement un cheval ; il le revendit, ainsi qu'une partie de sa collection, qui fut estimée par George Robert Watherhouse, l'un des conservateurs du British Museum de Londres. Celui-ci se rendit à Neschers en janvier 1848, il en offrit 440 livres sterling (l'équivalent aujourd'hui d'environ 25500 livres sterling). Aux personnes intéressées, je ne saurais trop vous recommander la lecture de <a href='https://www.academia.edu/8897696/Lost_and_found_the_remarkable_curatorial_history_of_one_of_the_earliest_discoveries_of_Palaeolithic_portable_art' target='_blank'>cet article sur academia.edu</a>.</em>",
  images: [
    {
      source: `/img/Presse_98_Page_1.jpg`,
      alt: "Articles de presse publiés en 1998 sur Jean-Baptiste Croizet, curé de Neschers et paléontologue.",
      width: 1920,
      height: 1618,
    },
    {
      source: `/img/Presse_98_Page_2.jpg`,
      alt: "Articles de presse publiés en 1998 sur Jean-Baptiste Croizet, curé de Neschers et paléontologue.",
      width: 1432,
      height: 1920,
    },
    {
      source: `/img/Presse_98_Page_3.jpg`,
      alt: "Articles de presse publiés en 1998 sur Jean-Baptiste Croizet, curé de Neschers et paléontologue.",
      width: 1920,
      height: 1491,
    },
    {
      source: `/img/Presse_98_Page_4.jpg`,
      alt: "Articles de presse publiés en 1998 sur Jean-Baptiste Croizet, curé de Neschers et paléontologue.",
      width: 1920,
      height: 1872,
    },
  ],
  cover: {
    source: `/img/livre2.jpg`,
    alt: "Jean-Baptiste Croizet, curé de Neschers et paléontologue",
    width: 480,
    height: 707,
  },
  published: "1998",
  tags: [
    "Sciences",
    "Histoire",
    "paléontologie",
    "Neschers",
    "Jean-Baptiste Croizet",
    "Jean-Baptiste Croizet, curé de Neschers et paléontologue",
    "Michel Golfier",
  ],
  entities: [
    { type: "Person", name: "Jean-Baptiste Croizet", description: "Curé de Neschers et paléontologue du XIXe siècle" },
    { type: "Place", name: "Neschers", addressRegion: "Puy-de-Dôme", latitude: 45.5903, longitude: 3.1633 },
    { type: "Thing", name: "Paléontologie" },
    { type: "Thing", name: "Histoire des sciences" },
  ],
  genre: ["Biographie", "Histoire des sciences"],
};

export const Book2017: Book = {
  key: "notes-plauzat-villages-voisins",
  title:
    "Quelques notes prises au fil du temps sur Plauzat et ses villages voisins",
  seoTitle: "Notes sur Plauzat et ses villages voisins | Michel Golfier",
  seoDescription:
    "Plauzat et ses villages voisins d'après les archives : château, vigne, école, foires, vie des habitants. Un livre de Michel Golfier à lire en ligne.",
  path: "/assets/Notes-sur-Plauzat.pdf",
  summary:
    "Quand j'ai commencé la rédaction de cet ouvrage, je me suis souvenu d'une remarque pleine de bon sens venant de la part d'un ami qui me citait très souvent cette pensée dont il était l'auteur : « comment apprécier son présent et construire son avenir si l'on ignore son passé ». Cette réflexion pertinente me guida dans le choix, la recherche et la réalisation de mes précédents livres.<br/>Pour ce troisième bouquin, je me suis inspiré des délibérations du conseil municipal de Plauzat de 1838 à 1920, d'archives privées des XVIIe, XVIIIe et début du XIXe siècles sur Plauzat et ses bourgs environnants, ainsi que de très anciennes brochures. J'ai tenu à ne pas oublier le travail réalisé par l'ensemble des élus locaux tout au long de ces deux siècles passés, tout en ayant aussi une pensée toute particulière pour la totalité de nos concitoyens qui, au fil des siècles, réussirent à devenir, autant que possible, les acteurs de leur propre destinée.<br />En conclusion, c'est un clin d'œil sur le temps qui passe, un regard sur la période écoulée, mais aussi un voyage vers un futur, j'ose l'espérer, même si souvent, hélas ! des événements graves ont lieu sur n'importe quelle partie de notre planète et nous prennent très souvent de court en menaçant parfois la paix mondiale ; mais, en dépit de tout cela, il faut savoir encore garder l'espoir en l'Être humain.",
  additionalInformation:
    "<em>Le livre est disponible à l'achat <a href='https://www.amazon.fr/Quelques-prises-Plauzat-villages-voisins/dp/B0CL5JG19D/' target='_blank'>sur Amazon</a>.</em>",
  contents: [
    { title: "Famille de Montaigu", pages: "5 à 12", readerPage: 11 },
    { title: "Inventaire du château de Plauzat", pages: "13 à 25", readerPage: 19 },
    { title: "Baux d'affermage", pages: "26 à 35", readerPage: 32 },
    { title: "Église et titres cléricaux", pages: "36 à 40", readerPage: 42 },
    { title: "Droit de pacage", pages: "41 à 42", readerPage: 47 },
    { title: "Déclarations de grossesses", pages: "43 à 45", readerPage: 49 },
    { title: "Famille de Montagu, l'Ancien Régime et l'époque révolutionnaire", pages: "46 à 57", readerPage: 52 },
    { title: "Le château de Chadieu et le comte de Batz, fonction des consuls dans le village de Monton, inventaire du château, mariage de la fille du comte de Tane", pages: "58 à 73", readerPage: 64 },
    { title: "Population de Plauzat", pages: "75 à 81", readerPage: 81 },
    { title: "Sur les déserteurs, vol et misère", pages: "82 à 84", readerPage: 88 },
    { title: "La Seconde République", pages: "89 à 97", readerPage: 95 },
    { title: "Le Second Empire et la Troisième République", pages: "98 à 103", readerPage: 104 },
    { title: "État de la route et des chemins vicinaux", pages: "104 à 105", readerPage: 110 },
    { title: "La vigne, le vin et l'alcool", pages: "106 à 118", readerPage: 112 },
    { title: "L'enseignement et l'apprentissage", pages: "119 à 137", readerPage: 125 },
    { title: "Nomination d'un garde champêtre à Plauzat", pages: "138 à 139", readerPage: 144 },
    { title: "Adjudication et foire de Plauzat", pages: "140 à 147", readerPage: 146 },
    { title: "Création d'une subdivision de sapeurs-pompiers communaux à Plauzat", pages: "148 à 151", readerPage: 154 },
    { title: "Projet de transférer la poste dans une autre localité, demande d'ouverture d'un bureau de poste et de télégraphe à Plauzat", pages: "152 à 159", readerPage: 158 },
    { title: "Éclairage public à Plauzat", pages: "160 à 162", readerPage: 166 },
    { title: "Divers moyens de transport", pages: "163 à 170", readerPage: 169 },
    { title: "Différentes aides apportées à la population de Plauzat", pages: "171 à 178", readerPage: 177 },
    { title: "Première Guerre mondiale", pages: "179 à 182", readerPage: 185 },
    { title: "Achat du château par la commune de Plauzat", pages: "183 à 184", readerPage: 189 },
    { title: "Fontaines publiques de Plauzat", pages: "185 à 187", readerPage: 191 },
    { title: "Infrastructure locale", pages: "188 à 190", readerPage: 194 },
    { title: "Usurpation de terrain et modification de plan", pages: "191 à 192", readerPage: 197 },
    { title: "Liste des conseillers municipaux de Plauzat élus de 1838 à 1919", pages: "193 à 217", readerPage: 199 },
    { title: "En guise de conclusion", pages: "218 à 223", readerPage: 224 },
    { title: "Papiers et parchemins timbrés du XVIIe siècle de la généralité de Riom", pages: "224 à 227", readerPage: 230 },
    { title: "Papiers et parchemins timbrés du XVIIIe siècle de la généralité de Riom", pages: "228 à 233", readerPage: 234 },
    { title: "Carte de Cassini, extrait mortuaire, certificat mortuaire", pages: "234 à 236", readerPage: 240 },
    { title: "Papiers et parchemins timbrés du début du XIXe siècle", pages: "237 à 241", readerPage: 243 },
  ],
  images: [
    {
      source: `/img/Presse_17_Page_1.jpg`,
      alt: "Article de presse sorti en 1998 sur Quelques notes prises au fil du temps sur Plauzat et ses villages voisins.",
      width: 364,
      height: 741,
    },
  ],
  isbn: "979-10-699-1354-7",
  cover: {
    source: `/img/livre3.jpg`,
    alt: "Quelques notes prises au fil du temps sur Plauzat et ses villages voisins",
    width: 1293,
    height: 1830,
  },
  published: "2017",
  tags: [
    "Quelques notes prises au fil du temps sur Plauzat et ses villages voisins",
    "Plauzat",
    "Auvergne",
    "Villages du Puy-de-Dôme",
    "Histoire",
    "Michel Golfier",
  ],
  entities: [
    { type: "Place", name: "Plauzat", addressRegion: "Puy-de-Dôme", latitude: 45.6208, longitude: 3.1481 },
    { type: "Place", name: "Puy-de-Dôme", addressRegion: "Auvergne-Rhône-Alpes" },
    { type: "Thing", name: "Histoire locale" },
    { type: "Thing", name: "Histoire de France" },
  ],
  genre: ["Histoire"],
};

export const Book2023: Book = {
  key: "l-homme-et-son-devenir",
  title:
    "L'Homme et son devenir : trois siècles de notes prises en Auvergne et ailleurs",
  seoTitle: "L'Homme et son devenir, trois siècles de notes | Michel Golfier",
  seoDescription:
    "Trois siècles de notes prises en Auvergne et ailleurs : Ancien Régime, Révolution, vigne, enseignement, condition de la femme. Un livre de Michel Golfier.",
  summary:
    "Cet ouvrage tire ses origines d'archives notariales sur l'Auvergne des XVIIe, XVIIIe et XIXe siècles, ainsi que de diverses décisions de conseils municipaux du XIXe et début XXe siècle.<br/>Au cours de ce voyage, plusieurs thèmes sont alors abordés : l'Ancien Régime, la Révolution, l'industrialisation, le travail de la vigne, l'alcool et ses ravages dans la population, l'apprentissage sous l'Ancien Régime, l'enseignement (religieux et laïque), les deux guerres mondiales, la condition de la femme d'hier à aujourd'hui, de sa lente mais progressive indépendance, enfin reconnue comme un Être à part entière, prenant de plus en plus de responsabilité, au sein même de l'encadrement (cadres A dans la fonction publique, cadres supérieures dans le privé, patronnes de start-up, élues parlementaires, mais aussi présentes dans toutes les professions libérales).<br/>Le XXIe siècle n'est pas oublié, d'autres événements sont aussi présents dans cet ouvrage tels que : le terrorisme, l'écologie, l'exploitation des enfants au travail (subissant aussi les abus de prédateurs). Conflits et bruits de bottes sur différentes frontières de notre planète, avec notamment l'invasion de l'Ukraine par la Russie.<br/>La folie meurtrière des hommes allait les emporter vers deux grands conflits, et si aujourd'hui les guerres ont changé de champs de bataille s'exportant vers d'autres continents, en ce début du XXIe siècle, le monde doit faire face à un nouveau danger qu'est le terrorisme salafiste radical proclamant le djihad et la charia, tuant ou blessant des centaines de milliers d'innocents en France, en Europe et dans le monde.",
  images: [],
  cover: {
    source: `/img/livre4.jpg`,
    alt: "L'Homme et son devenir : trois siècles de notes prises en Auvergne et ailleurs",
    width: 400,
    height: 500,
  },
  tags: [
    "L'Homme et son devenir",
    "Auvergne",
    "Histoire",
    "Archives notariales",
    "Michel Golfier",
  ],
  entities: [
    { type: "Place", name: "Auvergne" },
    { type: "Thing", name: "Histoire locale" },
    { type: "Thing", name: "Histoire de France" },
  ],
  genre: ["Histoire"],
};

// In the order they were written
export const books: Book[] = [Book1992, Book1998, Book2017, Book2023];

// What a link to a book needs: the rest stays out of the page that shows it
export type BookLink = Pick<Book, "key" | "title" | "cover">;

export const bookLinks: BookLink[] = books.map(({ key, title, cover }) => ({
  key,
  title,
  cover,
}));
