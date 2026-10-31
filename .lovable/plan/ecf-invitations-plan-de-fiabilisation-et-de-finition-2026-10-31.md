# ECF Invitations — plan de fiabilisation et de finition

## Objectif
Une plateforme cohérente, soignée et réellement utilisable : ce que l’hôte personnalise doit être ce que les invités voient, et chaque bouton doit produire le résultat annoncé.

**Aucune méthode sérieuse ne garantit « zéro bug » pour toujours.** La cible est : aucun défaut bloquant connu, tous les parcours essentiels vérifiés et des tests qui empêchent les régressions.

Ce plan s’appuie sur l’audit précédent et une vérification complémentaire du projet. Les éléments précédemment déclarés terminés seront retestés, pas considérés comme acquis.

**Deux précisions après revérification :** le bouton de partage sauvegarde déjà avant de créer son lien, et les sections masquées sont filtrées avant l’affichage Élite. Ces mécanismes seront testés ; ils ne sont pas considérés comme des bugs établis. Les principaux écarts confirmés concernent les contenus non repris par Élite, les redémarrages d’aperçu et les promesses d’export.

## Règle de travail
- Traiter un lot à la fois ; ne pas passer au suivant tant que ses critères ne sont pas satisfaits.
- Pour chaque lot : reproduire le problème, corriger, tester, vérifier le résultat à l’écran et présenter un bilan.
- Garder les invitations existantes et leurs liens utilisables.
- Ne pas ajouter de fonctions commerciales non demandées pour embellir le site.
- Montrer et faire valider les propositions visuelles avant leur réalisation.

## 1. Sécuriser le parcours principal
**Priorité absolue : création → personnalisation → sauvegarde → partage → réponse → consultation privée.**

- Comparer systématiquement l’éditeur, son aperçu et le lien invité : noms, dates, lieux, photos, couleurs, pagne, modèle et sections visibles.
- Éliminer les conflits entre modèle classique et modèle Élite.
- Distinguer clairement brouillon local, invitation sauvegardée et modifications non encore partagées ; ne jamais annoncer une mise à jour avant sa réussite.
- Vérifier que « Modifier » retrouve les informations et que sauvegarder une invitation existante actualise son lien sans créer un doublon.
- Tester les retours, rechargements, interruptions réseau et erreurs avec des messages compréhensibles, sans perte silencieuse de saisie.
- Vérifier avec un compte confirmé : connexion, récupération du mot de passe, créations et liste privée des invités.
- Tester les réponses ordinaires et les liens personnels préremplis, sans doublons ni accès à la liste privée depuis le lien partagé.

**Validation :** créer une invitation avec de vraies données de test et une photo, sauvegarder, ouvrir le lien dans une session séparée, répondre, retrouver la réponse côté hôte, modifier l’invitation puis relire le même lien. Répéter pour une invitation classique, Élite et un ancien lien pris en charge. Vérifier qu’un autre compte ne peut pas consulter les réponses.

## 2. Rendre la personnalisation fidèle et confortable
- Faire respecter chaque option exposée dans l’éditeur ; lorsqu’une option n’est pas disponible pour un modèle, l’indiquer clairement ou ne pas la proposer.
- Corriger les champs ignorés par Élite et vérifier les sections masquées ; intégrer les sections enrichies dans le lot 3. Vérifier aussi les événements autres que le mariage et les titres sans deux prénoms séparés par « & ».
- Éviter de recommencer l’ouverture à chaque modification ; réserver ce redémarrage à « Rejouer ».
- Conserver le bandeau compact « modèle · événement » et clarifier l’ordre des sections sans répéter les mêmes informations.
- Vérifier la lisibilité des textes avec des noms longs, des fonds clairs/sombres et des motifs de pagne contrastés.

**Validation :** une matrice champ par champ confirme que chaque modification apparaît au bon endroit et que les sections masquées disparaissent réellement. Vérification sur téléphone et ordinateur.

## 3. Terminer Élite dans l’ordre déjà convenu
Les boucles vidéo existantes sont retestées d’abord. Ensuite, chaque sous-étape reçoit sa propre validation avant la suivante.

1. **Musique :** démarrage après ouverture volontaire, bouton son fiable, pause/reprise et absence de sons superposés ; invitation utilisable sans musique.
2. **Contenu complet :** photos, familles, cérémonie/réception, programme, accès, dress code et cadeaux selon les choix de l’hôte. Adaptation des couleurs et du pagne sans détériorer le décor.
3. **Formulaires :** présentation soignée, contrôles de saisie, confirmation, échec et nouvel essai pour réponse et livre d’or.
4. **Vidéo Stories/WhatsApp :** définir clairement le rendu livré ; ne pas présenter un diaporama comme une reproduction de l’ouverture cinématographique. Tester le fichier exporté, son texte, sa durée et le son lorsque disponible.
5. **Présentation VIP :** harmoniser les badges seulement après avoir défini ce qui appartient effectivement à chaque offre ; le paiement est traité au lot 6.

**Validation :** les trois modèles Élite passent le parcours réel avec contenu personnalisé, sections activées/désactivées, lecture avec/sans son et solution de repli si la vidéo ne charge pas. Un export ne compte comme terminé qu’après lecture du fichier obtenu.

## 4. Fiabiliser l’impression et les boutons de sortie
- Distinguer « Imprimer / enregistrer en PDF » d’un véritable téléchargement PDF. Ne conserver le mot « Télécharger » que si un fichier est réellement généré. Préciser le format actuel : carte A5 sur feuille A4, puis contenu complet en A4.
- Attendre la sauvegarde réussie avant de produire un QR associé au lien court ; vérifier également le cas d’un échec de sauvegarde.
- Vérifier la carte A4, ses dimensions, les traits de coupe et l’invitation complète sur plusieurs pages, sans texte coupé ni formulaires interactifs inutiles.
- Vérifier liens, QR, partage WhatsApp et brouillons d’e-mails individuels.
- Ne pas annoncer un e-mail envoyé lorsqu’un brouillon s’est seulement ouvert.

**Validation :** ouvrir les fichiers produits, contrôler les dimensions et toutes les sections, puis vérifier un QR sur un vrai téléphone. La validation d’une impression papier réelle reste distincte de la vérification à l’écran.

## 5. Soigner la présentation
Proposer des maquettes puis les réaliser après validation :

- Accueil : invitation identifiable dès le premier écran sur téléphone, titre plus direct et meilleur équilibre entre texte et exemples.
- Carrousel : moins de cartes superposées, modèle central lisible, navigation et défilement tactile précis.
- Galerie : compositions réellement différentes, plutôt qu’un même carton avec plusieurs fonds.
- Ensemble du site : logo net et lisible, modes clair/sombre, boutons, formulaires, espaces, états vides et erreurs cohérents.
- Animations mesurées sur la plateforme ; effets immersifs réservés aux invitations. Préserver l’identité ECF, le pagne et les événements africains, sans copier les ressources propriétaires de la référence.

**Validation :** aucun débordement ou chevauchement sur les tailles contrôlées ; navigation au clavier, lisibilité et animations réduites vérifiées. Les invitations existantes ne changent pas de style involontairement.

## 6. Alignement commercial et mise en service
- Recenser les promesses de l’accueil et des tarifs : opérationnelles, limitées ou encore à réaliser.
- Retirer ou préciser les annonces non démontrées : contrôle d’entrée QR, paiements, multilingue, envoi automatique, export cinématographique.
- Faire décider les prix et avantages réels avant de réaliser un accès Premium payant ; ne pas inventer de tarifs.
- Configurer l’envoi automatique uniquement avec un domaine d’envoi vérifié, si cette fonction est retenue.
- Optimiser le chargement des photos/vidéos et prévoir les connexions lentes, les appareils modestes et les médias indisponibles.

**Validation finale :** aucun défaut bloquant connu, tests pertinents réussis, parcours hôte/invité vérifiés, aucun accès privé indu, aucune promesse trompeuse et liste explicite des limites restantes. Publication seulement sur demande.

## Détails techniques
- Ajouter des tests ciblés pour les règles de visibilité, la cohérence des modèles, la sauvegarde et les autorisations ; compléter par des parcours automatisés dans le navigateur.
- Vérifier les sorties réellement produites, pas seulement la présence d’un bouton ou l’absence d’erreur de compilation.
- Réutiliser le rendu invité pour l’aperçu, préserver les limites d’accès existantes et tester la compatibilité des invitations déjà enregistrées.
- Contrôler les erreurs de compilation, de lecture vidéo et d’exécution après chaque lot ; tester les chemins de refus et de panne.
- Tenir une liste courte des travaux restants, avec leur critère de validation et leur éventuel blocage.

## Décisions ou vérifications extérieures nécessaires
- Prix, contenu de l’offre et activation du paiement : décision de l’hôte du service.
- Envoi automatique : domaine d’envoi vérifié.
- Contrôles physiques : scan QR et impression papier réelle ; tests iPhone/Safari lorsque ce matériel est disponible.

**Première intervention après approbation : le lot 1, avant toute refonte esthétique.**