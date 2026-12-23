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
  images: Array<BookImage>;
  isbn?: string;
  cover: BookImage;
  // Year printed in the book, or in the press for the third one
  published?: string;
  tags: Array<string>;
  entities: SchemaEntity[];
  genre: string[];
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
    "Cet ouvrage tire ses origines d'archives notariales sur l'Auvergne des XVIIe, XVIIIe et XIXe siècles, ainsi que de diverses décisions de conseils municipaux du XIXe et début XXe siècle.<br/>Au cours de ce voyage, plusieurs thèmes sont alors abordés : L'Ancien Régime, la Révolution, l'industrialisation, le travail de la vigne, l'alcool et ses ravages dans la population, l'apprentissage sous l'Ancien Régime, l'enseignement (religieux et laïque), les deux guerres mondiales, la condition de la femme d'hier à aujourd'hui, de sa lente mais progressive indépendance, enfin reconnue comme un Être à part entière, prenant de plus en plus de responsabilité, au sein même de l'encadrement (cadres A dans la fonction publique, cadres supérieures dans le privé, patronnes de start-up, élues parlementaires, mais aussi présentes dans toutes les professions libérales).<br/>Le XXIe siècle n'est pas oublié, d'autres événements sont aussi présents dans cet ouvrage tels que : le terrorisme, l'écologie, l'exploitation des enfants au travail (subissant aussi les abus de prédateurs). Conflits et bruits de bottes sur différentes frontières de notre planète, avec notamment l'invasion de l'Ukraine par la Russie.<br/>La folie meurtrière des hommes allait les emporter vers deux grands conflits, et si aujourd'hui les guerres ont changé de champs de bataille s'exportant vers d'autres continents, en ce début du XXIe siècle, le monde doit faire face à un nouveau danger qu'est le terrorisme salafiste radical proclamant le djihad et la charia, tuant ou blessant des centaines de milliers d'innocents en France, en Europe et dans le monde.",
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
