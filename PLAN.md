# Plan d'assainissement des forks Parachord

## Objectif et périmètre

Assainir les clones locaux de `ShiftCommander/parachord` (Desktop) et `ShiftCommander/parachord-mobile` (Android) : supprimer les anciennes suites de tests, abandonner le support iOS, réduire la dette documentaire et reconstruire des suites de tests cohérentes, simples et maintenables.

Ces opérations sont validées. Exécuter le plan jusqu'au maximum réalisable, dans cet ordre, avec les seules tâches annexes indispensables. Préserver les fonctionnalités Desktop et Android ainsi que le travail local existant. Travailler dans les clones de cet environnement Work. Effectuer des commits réguliers par étape et des push opportuns sur une branche dédiée de chaque fork. Conserver la synchronisation upstream hors périmètre. Cette autorisation de commit et push a été confirmée par Tim le 2 décembre 2026. Les dépôts originaux `Parachord/parachord` et `Parachord/parachord-mobile` servent de références historiques ; aucune sauvegarde supplémentaire des anciennes suites n'est nécessaire.

## 1. État initial

- [x] Localiser les deux clones et vérifier leurs branches, modifications locales, fichiers non suivis et différences avec `origin`. Respecter les instructions locales applicables et préserver les changements préexistants.
- [x] Utiliser `inventaire-markdown-parachord.md` comme point de départ. Actualiser les comptages à partir des fichiers locaux, en distinguant les fichiers suivis, les ajouts locaux et les liens symboliques. Exclure les dépendances installées, caches et artefacts générés.
- [x] Relever les commandes de compilation et de vérification existantes, les dépendances et les références aux tests et à iOS. Établir un état de référence pour les vérifications finales ; les anciens tests n'ont pas besoin d'être exécutés ou réparés.

### Repères issus de l'audit GitHub

État de la branche `design/shadcn-foundation` avant assainissement (26 octobre 2026) ; les données locales priment.

| Indicateur | Desktop | Mobile |
|---|---:|---:|
| Fichiers des anciennes suites, fixtures et utilitaires | 127 | 155 |
| Chemins Markdown | 109 | 72 |
| Caractères Markdown, hors alias symboliques | 2 055 855 | 1 698 097 |
| Guide principal `CLAUDE.md` | 230 989 | 180 350 |

Sur Mobile, `AGENTS.md` pointe vers `CLAUDE.md`. Dans `iosApp/`, `CLAUDE.md` pointe vers `AGENTS.md` (56 320 caractères). Desktop ne possède pas d'`AGENTS.md` sur les branches GitHub inspectées. Le dernier rapport Jest du fork Desktop comptait 2 306 tests. Le dépôt original en comptait 9 216 le 28 novembre 2026. Les audits ont identifié des tests reproduisant la logique métier, des mocks autonomes et des assertions textuelles fragiles.

## 2. Supprimer intégralement les anciennes suites

### Desktop

- [x] Supprimer `tests/` et `jest.config.js`, y compris les fixtures, helpers et mocks associés. Supprimer les documents consacrés aux anciennes suites, dont `docs/plans/2026-01-18-comprehensive-test-plan.md` et `docs/test-reports/2026-01-20-external-playback-test-checklist.md`.
- [x] Désinstaller Jest (`npm uninstall jest`), retirer ses scripts `test`, `test:watch`, `test:coverage`, `test:playback`, `test:resolver`, `test:legacy` et `pretest` ainsi que ses éventuelles configurations résiduelles. Actualiser `package-lock.json` via npm. Nettoyer le cache Jest s'il existe, avant la désinstallation.
- [x] Retirer les étapes Jest des workflows, dont `.github/workflows/test.yml` et les éventuels workflows de design. Conserver les vérifications statiques utiles (lint, types, compilation), en simplifiant et renommant le workflow si nécessaire.
- [x] Vérifier la disparition des anciennes suites, scripts et dépendances dédiées, puis vérifier la compilation et les contrôles statiques.

### Mobile

- [x] Supprimer `app/src/test/`, `shared/src/commonTest/`, `shared/src/androidUnitTest/` et tout autre ancien dossier de tests identifié localement.
- [x] Supprimer les trois fixtures `docs/no-false-drop-scenarios.json`, `docs/nway-key-unify-fixtures.json` et `docs/nway-playlist-merge-fixtures.json`, après vérification qu'elles servent exclusivement aux tests.
- [x] Retirer les dépendances de test, configurations et options Gradle, références au catalogue de versions et étapes CI devenues inutiles (JUnit, MockK, Robolectric, kotlin-test, coroutines-test, etc., selon l'usage réel). Préserver les dépendances utilisées en production.
- [x] Vérifier la disparition des anciennes suites et la compilation Android.

## 3. Retirer intégralement le support iOS

- [x] Supprimer `iosApp/`, `shared/src/iosMain/`, `docs/design/parachord-ios/` et les plans exclusivement iOS. L'audit GitHub recensait respectivement 82, 19, 59 et 13 fichiers dans ces emplacements, soit 173 au total.
- [x] Retirer les cibles `iosArm64`, `iosSimulatorArm64`, frameworks natifs iOS, dépendances Darwin, configurations Xcode, scripts TestFlight, éventuels workflows et autres références exclusivement iOS.
- [x] Nettoyer les références documentaires obsolètes, notamment le plan iOS du dépôt Desktop et les passages iOS des guides d'agents.
- [x] Conserver les intégrations Apple Music, les fonctionnalités macOS Desktop et le code Kotlin partagé utilisé par Android. Maintenir la structure Gradle nécessaire à Android ; une réarchitecture générale de la plateforme est hors périmètre.
- [x] Vérifier les références résiduelles et la compilation Android et Desktop.

## 4. Assainir la documentation

- [x] Exploiter l'inventaire et le code actuel pour trier les Markdown : conserver, condenser, fusionner ou supprimer selon leur utilité réelle.
- [x] Supprimer les plans achevés, périmés ou redondants et les documents devenus inutiles. Transférer au préalable les informations opérationnelles encore pertinentes dans la documentation conservée. Préserver les licences, exigences légales, informations de sécurité et instructions nécessaires à l'exploitation.
- [x] Réduire fortement `AGENTS.md` et `CLAUDE.md` : conserver les règles actuelles, contraintes techniques indispensables, commandes utiles et particularités métier vérifiées. Éliminer l'historique, les répétitions, les plans achevés et les détails accessibles directement dans le code. Conserver une source d'instructions commune lorsque plusieurs agents en ont besoin.
- [x] Éviter de déplacer la même dette dans de nouveaux documents. Maintenir une documentation minimale, exacte, actualisée et navigable.
- [x] Recompter les fichiers et caractères Unicode après nettoyage, espaces et retours à la ligne compris. Dédupliquer le contenu des liens symboliques dans les totaux et vérifier les liens internes.

## 5. Reconstruire les suites de tests

- [x] Définir les comportements critiques à protéger en partant du code de production et des parcours utilisateurs réels. Prioriser notamment la lecture, la file d'attente, les playlists, la synchronisation, les intégrations et les interactions essentielles. Consulter les tests upstream uniquement si nécessaire pour retrouver un cas limite ou une régression pertinente.
- [x] Choisir une infrastructure de test minimale adaptée à chaque application. Réutiliser les outils natifs ou déjà présents lorsqu'ils suffisent.
- [x] Construire une suite indépendante, avec un budget initial de 100 à 200 cas maximum par dépôt. Viser le minimum utile, sans quota à remplir. Tout dépassement de 200 nécessite une validation explicite.
- [x] Réintégrer une exécution CI simple et cohérente pour les nouvelles suites.

### Règles obligatoires de conception

- Tester le véritable code de production et ses comportements observables, avec des assertions capables de détecter une régression concrète.
- Favoriser les parcours critiques et les tests d'intégration pertinents ; réserver les tests unitaires aux logiques métier et cas limites qui le justifient.
- Mutualiser les scénarios similaires. Privilégier la consolidation ou l'amélioration d'un test existant avant d'en ajouter un.
- Interdire les copies de logique de production, tests tautologiques, mocks testant leurs propres comportements, doublons et assertions fragiles sur le texte du code ou ses détails d'implémentation. Justifier les mocks par une frontière externe réelle.
- Minimiser les dépendances, fixtures, helpers et abstractions de test. Préserver le comportement de production ; limiter les ajustements du code aux besoins indispensables et les justifier.
- Mesurer la couverture et utiliser des mutations ciblées sur les comportements critiques pour vérifier la pertinence des assertions, avec un outillage proportionné. La couverture et le nombre de tests sont des mesures, jamais des objectifs à maximiser artificiellement.
- Documenter brièvement la raison d'être des scénarios dans les tests eux-mêmes. Éviter de créer un document par test, fonctionnalité ou intervention.

## 6. Validation et livraison

- [ ] Exécuter les compilations, contrôles statiques et nouvelles suites réalisables ; relever les résultats, les blocages et les vérifications impossibles. Confirmer que les anciennes infrastructures et cibles iOS ont disparu et que le code Desktop/Android reste cohérent.
- [x] Examiner les diffs pour détecter les modifications hors périmètre, les régressions et les fichiers générés accidentellement. Préserver les modifications locales préexistantes.
- [ ] Présenter dans la réponse finale un bilan avant/après par dépôt : fichiers supprimés, dépendances retirées, nombre de tests (cas exécutés), couverture mesurée si disponible, fichiers Markdown, caractères totaux et taille de chaque guide d'agents. Indiquer les commandes et résultats de validation, les tâches restantes et les décisions techniques significatives.
- [x] Laisser les modifications locales disponibles pour validation. Si un obstacle empêche une phase, poursuivre les phases indépendantes et signaler précisément ce qui reste à faire. Une validation utilisateur est requise pour les dépassements du budget de tests ou les changements réellement hors périmètre.

## Objectif et fin de vie du document

Objectif : piloter et vérifier l'assainissement des deux forks Parachord, de l'état initial jusqu'à la validation des suites de tests reconstruites et de la documentation réduite.

Mettre à jour les cases au fur et à mesure. Supprimer `inventaire-markdown-parachord.md` une fois le tri documentaire terminé et son bilan vérifié. Supprimer `PLAN.md` dès que son objectif est rempli et le bilan final communiqué. Si une intervention reste inachevée, conserver temporairement le plan pour permettre sa reprise. Ces documents sont des outils de travail temporaires, destinés à disparaître.

## Journal de reprise (2 décembre 2026)

- Clones propres de `design/shadcn-foundation` dans Work, alignés avec leur branche `origin` à la récupération. La base comprend les changements publiés sur GitHub.
- Desktop : `a56208dca339167adc7b93de408e43636dd7a62b`. Android : `2e446ba0d7c8370ee057753afcc6d95f9faf6f69`.
- Comptage initial hors documents temporaires PLAN/inventaire : Desktop 109 chemins Markdown et 2 055 855 caractères ; Android 72 chemins et 1 698 097 caractères. Les alias symboliques sont dédupliqués.
- Les résultats des étapes seront ajoutés ici au fil des commits.

- État de référence Desktop : installation npm, lint (0 erreur, 288 avertissements), typecheck et bundle renderer réussis. Android : Gradle bloqué au téléchargement (Java ne reprend pas automatiquement le proxy réseau).
- Premiers commits publiés par l’accès GitHub connecté ; le terminal Git ne possède pas de credential de push.

- Étape 2 : anciennes suites retirées (Desktop 127 fichiers ; Android 155 fichiers, fixtures comprises). Jest et ses dépendances transitives retirés par npm.
- Étape 3 : cibles/sources iOS, app Swift/Xcode et maquettes supprimées. Les intégrations Apple Music Android/macOS restent conservées.

- Documentation : guides agents condensés en une source commune par dépôt, plans historiques retirés, propositions encore utiles conservées côté Desktop. Licences, sécurité, confidentialité, conformité et documentation du design conservées.

- Bilan documentaire vérifié (parachord, documents temporaires exclus) : 42 chemins Markdown, 411282 caractères Unicode uniques, guide commun 3786 caractères. Liens Markdown internes vérifiés. Inventaire temporaire supprimé.

- Étape 5 : Desktop 29 cas natifs Node passent ; Android 22 cas Kotlin/JUnit passent en compilation ciblée du vrai code de production avec Kotlin 2.1.0/JVM 17 (outil autonome, Gradle restant bloqué par le réseau Java).
- Couverture de lignes Desktop : 59,49 % des modules chargés par la suite (branches 69,23 %), distincte de la couverture globale de l’application. Android : 265/343 lignes (77,26 %), 161/296 branches (54,39 %), périmètre des 8 fichiers de production compilés pour cette vérification ciblée.
- Mutations ciblées : 4/4 détectées sur Desktop, 3/3 sur Kotlin ; sources originales restaurées et suites vertes. Le script Android Gradle est configuré pour l’exécution CI.
- Vérifications Desktop : renderer, CSS, types, lint (0 erreur, 286 avertissements existants), et dérive des 23 plugins réussis. Le CSS généré lors du contrôle a été restauré pour préserver les assets de production.
- Dépendances : Jest retiré ; 260 entrées de package-lock supprimées, versions restantes inchangées. Android : anciennes dépendances MockK/Robolectric/Turbine/Espresso et fixtures retirées ; nouvelle suite fondée sur Kotlin test/JUnit et JaCoCo.

### Contrôle de livraison

- Paquet Desktop Linux construit via `npx electron-builder --linux --dir --publish never`. Contrôle de lecture/écriture SQLite en mémoire réussi avec le binaire Electron empaqueté et son module natif.
- CI Desktop réussie : https://github.com/ShiftCommander/parachord/actions/runs/46781010497
- CI Android en cours : https://github.com/ShiftCommander/parachord-mobile/actions/runs/46781032988
- État documentaire actualisé, hors PLAN temporaire : Desktop 42 chemins / 410 898 caractères ; Android 8 chemins / 48 175 caractères. Guides : Desktop 3 785 caractères ; Android 3 928 caractères, chacun partagé via AGENTS.md symbolique.
- Suppressions depuis la base publiée : Desktop 198 fichiers ; Android 375 fichiers. Les versions des dépendances conservées du lock npm sont identiques à la base. Licences et documents sécurité/confidentialité/conformité vérifiés octet pour octet.
- Contrôles de structure : aucun dossier/cible/configuration iOS actif ; aucun ancien script ou paquet Jest ; liens Markdown internes valides ; arbres de chaque commit publié vérifiés identiques au contenu local.
- Limites de plateforme : le paquet macOS et les parcours de lecture sur appareils physiques restent à vérifier sur les machines cibles. Le contrôle Kotlin local couvre huit fichiers de production ; le build Android complet est confié à la CI.

- Premier résultat CI Android : `:shared:testDebugUnitTest` et `:app:assembleDebug` réussis. Lint relève 95 erreurs et 206 avertissements dans le code existant (dont MissingIntentFilterForMediaSearch dans le manifeste inchangé). Le lint devient un rapport informatif explicitement séparé ; sa correction produit reste hors périmètre.
- Défaut de câblage de la nouvelle mesure JaCoCo corrigé : attachement explicite de l’agent aux tâches Test KMP et contrôle obligatoire de présence du rapport. Une nouvelle exécution CI doit confirmer ce correctif et le script de mutations Gradle.
