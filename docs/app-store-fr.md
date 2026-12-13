# Départements · App Store France · 1.0.0

## Fiche proposée

| Champ | Texte |
| --- | --- |
| Nom | Départements |
| Sous-titre | Explorez la France en voyage |
| Catégorie principale | Voyages |
| Catégorie secondaire | Éducation |
| Mots-clés | carte,préfectures,route,régions,géographie,visites,numéros,Corse,territoire,itinérance |
| Contact support | departements@kde.fr |
| Site | https://taviani.github.io/departements/ |
| Assistance | https://taviani.github.io/departements/support/ |
| Confidentialité | https://taviani.github.io/departements/confidentialite/ |

### Texte promotionnel

Quel département venez-vous de traverser ? Consultez la carte, activez les alertes de passage et retrouvez vos visites dans Mon parcours.

### Description

Du Finistère à la Corse, explorez les 96 départements de France métropolitaine. En chemin, retrouvez le nom du département où vous êtes et découvrez sa préfecture.

**Repérez-vous sur la carte**

Touchez un département ou cherchez-le par son nom ou son numéro. Balayez vers la gauche pour en découvrir un au hasard. La carte et la recherche fonctionnent sans compte et sans localisation.

**Suivez les changements de département**

Balayez vers le bas pour retrouver votre département actuel. Si vous activez les alertes de passage, une notification vous indique le département quitté et celui rejoint après confirmation du changement.

**Retrouvez vos voyages**

Activez Mon parcours pour visualiser les départements visités et consulter vos passages. Vos visites sont enregistrées localement. Vous pouvez arrêter l’enregistrement et effacer l’historique à tout moment.

Le suivi en arrière-plan est facultatif. Pour détecter les passages écran verrouillé, autorisez la localisation « Toujours » et gardez le suivi en arrière-plan activé. La réception GPS et la fréquence des relevés peuvent retarder une alerte ou empêcher la détection d’un bref passage. L’utilisation prolongée de la localisation peut réduire l’autonomie.

## Notes pour App Review

No sign-in or purchase is required. The map covers mainland France and Corsica. Tap a department or swipe right to search by number. Swipe down to locate yourself. Browsing works without location permission.

Background location is used only for optional crossing alerts and visit history. To test, open Menu → Notifications, enable notifications and “Passage de département”, then allow Always location access and enable “Suivi en arrière-plan”. Simulate a journey across a French department boundary. For example, start in central Paris and travel west through Neuilly-sur-Seine. Allow at least two distinct, accurate readings in each department, spaced over 300 metres apart. The first confirmed location stays silent. The next confirmed crossing triggers one local notification.

Menu → Mon parcours → Historique de visites enables local visit history. “Supprimer l’historique” deletes the visits after confirmation and stops recording. Turning off “Suivi en arrière-plan” limits monitoring to the foreground. GPS coordinates are processed on device.

## Contrôles avant soumission

- [ ] Confirmer l’éditeur, les droits sur les contenus, le contact de revue et la réception des messages sur departements@kde.fr.
- [ ] Vérifier la fiche existante de com.frenchdepartements.app, la disponibilité du nom, le prix proposé (gratuit), les territoires, la classification, le statut DSA et les contrats dans App Store Connect.
- [ ] Vérifier les déclarations de confidentialité et de chiffrement sur le binaire final, dépendances comprises.
- [ ] Tester sur iPhone via TestFlight, écran verrouillé, avec sortie, retour, perte de signal, arrêt du suivi et suppression des visites. Contrôler la consommation.
- [ ] Charger les captures iPhone et iPad. Sélectionner la compilation testée et vérifier les liens publics depuis un appareil non connecté à GitHub.
- [ ] Choisir la publication manuelle et soumettre après validation.

## Site public

La branche gh-pages contient uniquement le contenu de site/. Pour actualiser les pages après intégration, depuis main à jour, exécuter `git subtree push --prefix=site origin gh-pages`.

Pour utiliser departements.kde.fr, vérifier le domaine dans GitHub Pages et réserver le domaine personnalisé dans les paramètres du dépôt avant d’ajouter chez OVH le CNAME departements vers taviani.github.io. Ne pas modifier le domaine racine. Après émission du certificat, activer HTTPS et contrôler les chemins /support/ et /confidentialite/ sur le sous-domaine avant de remplacer les URL de la fiche.
