const appConfig = require('../app.json').expo;

export const legalMeta = {
  appName: 'Départements',
  version: appConfig.version,
  publisherName: 'Départements',
  contactEmail: 'departements@kde.fr',
  lastUpdated: '13 décembre 2026',
};

export const legalSections = [
  {
    title: 'Éditeur',
    paragraphs: [
      `Application : ${legalMeta.appName}`,
      `Version : ${legalMeta.version}`,
      `Éditeur : ${legalMeta.publisherName}`,
      `Contact : ${legalMeta.contactEmail}`,
    ],
  },
  {
    title: 'Politique de confidentialité',
    paragraphs: [
      'La carte et la recherche fonctionnent sans compte ni autorisation de localisation. L’application ne contient ni publicité ni outil de mesure d’audience.',
      'Avec votre accord, la position sert à identifier votre département sur l’appareil. Les coordonnées GPS ne sont pas enregistrées dans Mon parcours ni transmises à l’éditeur.',
      'Si vous activez les alertes de passage ou l’historique, le suivi peut continuer écran verrouillé. Pour le limiter à l’application ouverte, désactivez « Suivi en arrière-plan » dans Notifications. Vous pouvez retirer les autorisations dans les réglages du téléphone.',
      'Pour confirmer un passage, l’application conserve localement les derniers codes de département, un compteur et un horodatage. Ces informations sont réinitialisées à l’arrêt du suivi continu. Les alertes sont générées sur l’appareil.',
      'Mon parcours enregistre, si vous le choisissez, les départements visités et leurs horaires sur votre appareil, jusqu’à suppression. Arrêter l’enregistrement permet de conserver ou de supprimer les visites. Pour les effacer plus tard, choisissez « Supprimer l’historique » dans Mon parcours.',
      'Les préférences et le compteur de lancements sont enregistrés localement. Les données locales peuvent faire partie des sauvegardes de votre appareil selon vos réglages.',
      `Si vous écrivez à ${legalMeta.contactEmail}, votre adresse et le contenu du message sont communiqués au support pour traiter votre demande.`,
    ],
  },
  {
    title: "Conditions d'utilisation",
    paragraphs: [
      `${legalMeta.appName} est fournie à titre informatif et éducatif, sans garantie d'exactitude, d'exhaustivité ou de disponibilité.`,
      "Les limites administratives, noms de départements et localisations de préfectures sont issues de sources publiques et peuvent ne pas refléter les dernières réformes territoriales.",
      "L'éditeur décline toute responsabilité en cas d'erreur, d'omission ou d'utilisation du contenu de l'application.",
      "L'utilisation de l'application implique l'acceptation des présentes conditions.",
    ],
  },
  {
    title: 'Sources et crédits',
    paragraphs: [
      'IGN, Admin Express COG 2018, Licence ouverte. Contours simplifiés à partir de France GeoJSON de Grégoire David (github.com/gregoiredavid/france-geojson).',
      'Préfectures : coordonnées et libellés compilés à partir de sources publiques.',
      'Liste des 96 départements métropolitains (dont la Corse 2A et 2B).',
      'Icônes : @expo/vector-icons (Ionicons).',
    ],
  },
  {
    title: 'Propriété intellectuelle',
    paragraphs: [
      "Le code source de l'application est distribué sous licence MIT, sauf mention contraire pour les ressources tierces.",
      'Les données géographiques et administratives citées ci-dessus restent la propriété de leurs auteurs respectifs.',
      `© ${new Date().getFullYear()} ${legalMeta.publisherName}. Tous droits réservés sur les éléments originaux de l'application.`,
    ],
  },
];
