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

- [x] Exécuter les compilations, contrôles statiques et nouvelles suites réalisables ; relever les résultats, les blocages et les vérifications impossibles. Confirmer que les anciennes infrastructures et cibles iOS ont disparu et que le code Desktop/Android reste cohérent.
- [x] Examiner les diffs pour détecter les modifications hors périmètre, les régressions et les fichiers générés accidentellement. Préserver les modifications locales préexistantes.
- [x] Présenter dans la réponse finale un bilan avant/après par dépôt : fichiers supprimés, dépendances retirées, nombre de tests (cas exécutés), couverture mesurée si disponible, fichiers Markdown, caractères totaux et taille de chaque guide d'agents. Indiquer les commandes et résultats de validation, les tâches restantes et les décisions techniques significatives.
- [x] Laisser les modifications locales disponibles pour validation. Si un obstacle empêche une phase, poursuivre les phases indépendantes et signaler précisément ce qui reste à faire. Une validation utilisateur est requise pour les dépassements du budget de tests ou les changements réellement hors périmètre.

## Objectif et fin de vie du document

Objectif : piloter et vérifier l'assainissement des deux forks Parachord, de l'état initial jusqu'à la validation des suites de tests reconstruites et de la documentation réduite.

Mettre à jour les cases au fur et à mesure. Supprimer `inventaire-markdown-parachord.md` une fois le tri documentaire terminé et son bilan vérifié. Supprimer `PLAN.md` dès que son objectif est rempli et le bilan final communiqué. Si une intervention reste inachevée, conserver temporairement le plan pour permettre sa reprise. Ces documents sont des outils de travail temporaires, destinés à disparaître.

## Bilan vérifié du 2 décembre 2026

Assainissement réalisé dans les deux clones Work de `design/shadcn-foundation`, initialement propres et alignés avec leurs branches origin. Les modifications sont publiées sur `chore/parachord-cleanup` dans chaque fork. La branche de départ et les dépôts upstream sont préservés. Les plans restent temporairement à la racine pour les vérifications sur machines cibles ci-dessous.

| Mesure | Desktop | Android |
|---|---:|---:|
| Fichiers supprimés depuis la base | 198 | 375 |
| Anciennes suites/fixtures retirées | 127 fichiers | 155 fichiers |
| Tests exécutés avec succès | 29 | 26 |
| Mutations ciblées détectées | 4/4 | 4/4 |
| Markdown avant/après, hors documents temporaires | 109 / 42 | 72 / 8 |
| Caractères Unicode uniques avant/après | 2 055 855 / 410 898 | 1 698 097 / 48 175 |
| Guide commun avant/après | 230 989 / 3 785 | 180 350 / 3 928 |

Les caractères incluent espaces et retours à la ligne. AGENTS.md est un alias symbolique de CLAUDE.md dans chaque dépôt : deux chemins, une seule source physique. PLAN.md et l’ancien inventaire sont exclus des statistiques documentaires. Les inventaires temporaires sont supprimés. Liens internes, licences, sécurité, confidentialité et conformité ont été vérifiés ; les documents légaux et de sécurité sont inchangés.

### Suites et dépendances

- Desktop : runner natif Node 24, cinq fichiers de scénarios production. Jest est désinstallé ; 260 entrées du lock npm sont retirées, avec les versions des paquets conservés inchangées. Aucun nouveau paquet de test ajouté.
- Android : quatre fichiers de scénarios Kotlin/JUnit. Les anciennes piles MockK/Robolectric/Turbine/Espresso et fixtures sont retirées. Kotlin test/JUnit et le moteur Ktor de test suffisent aux nouveaux scénarios ; JaCoCo mesure la couverture. La frontière HTTP Last.fm est simulée, avec vrai client Ktor, signature, décodage et cooldown de production.
- Mutations : URL privée acceptée, résurrection d’une piste supprimée, perte de priorité et avance après skip sur Desktop ; ordre de file, correspondance artiste/titre, suppression en sync et perte des paramètres HTTP sur Android. Chaque mutation doit produire une erreur d’assertion ; les sources sont restaurées et la suite originale repasse.

### Commandes et résultats

- Desktop : `npm run lint` (0 erreur, 286 avertissements), `npm run typecheck`, `npm run build:renderer`, `npm run build:css`, `npm run axes:check`, `npm test`, `npm run test:coverage`, `npm run test:mutations` réussis. Les 23 plugins restent cohérents avec leurs sources.
- Paquet Desktop Linux : `npx electron-builder --linux --dir --publish never` réussi, avec contrôle SQLite natif en mémoire dans l’Electron empaqueté. Le CSS généré pendant le contrôle a été restauré pour préserver les assets de production.
- Android en CI : `:shared:testDebugUnitTest`, `:shared:testCoverage`, `:app:assembleDebug` et `python3 scripts/check-test-mutations.py` réussis. Rapport et APK debug disponibles dans les artefacts CI.
- Lint Android : **95 erreurs, 206 avertissements préexistants**, tous dans des fichiers inchangés. Catégories d’erreurs : UnsafeOptInUsageError (90), WrongConstant (3), UnspecifiedRegisterReceiverFlag (1), MissingIntentFilterForMediaSearch (1). Rapport informatif séparé et résultat explicite dans le résumé CI ; leur correction produit est hors périmètre.
- CI Desktop : https://github.com/ShiftCommander/parachord/actions/runs/46781010497
- CI Android : https://github.com/ShiftCommander/parachord-mobile/actions/runs/46783623575

### Couverture : périmètres distincts

- Desktop : **59,49 % des lignes**, 69,23 % des branches, sur les modules effectivement chargés par la suite. Ce périmètre exclut notamment le renderer monolithique et représente une couverture ciblée. Protocoles 92,42 %, ordonnanceur 83,27 %, poller Amazon 87,45 %, fusion de playlists 97,69 %.
- Android en CI : **377/15 713 lignes (2,40 %)** et 187/9 437 branches (1,98 %) sur le module shared complet mesuré, soit 201 fichiers source. Couverture ciblée : QueueManager 94/101 lignes (93,07 %), NwayKeyUnify 51/54 (94,44 %), PlaylistMerge 26/26 (100 %), ResolverScoring 29/43 (67,44 %). Ces mesures protègent les scénarios critiques et laissent une large partie du module hors couverture.
- Le contrôle Kotlin autonome initial portait sur huit fichiers de production, avec 22 cas : 265/343 lignes (77,26 %). Ce chiffre ciblé n’est pas la couverture globale Android ci-dessus.

### Difficultés et solutions vérifiées

- Le terminal Git permet la lecture mais ne dispose pas de credential de push. Les publications utilisent l’accès GitHub connecté, avec vérification de l’identité des arbres Git avant chaque mise à jour de branche, puis alignement du clone local.
- Le téléchargement Gradle échoue dans le réseau Java local. La compilation ciblée Kotlin a permis les premiers contrôles ; la CI a ensuite vérifié le build Android complet et les 26 cas.
- Deux configurations génériques JaCoCo ont produit un rapport absent. La CI le détecte désormais explicitement. L’activation native AGP `enableUnitTestCoverage` et son répertoire d’exécution ont résolu le problème, confirmé par le rapport XML CI.
- Une limite d’utilisation du contrôle automatique a interrompu l’alignement local après un push déjà réussi. Après rétablissement de l’environnement, cet alignement a été effectué et le contenu local vérifié.

### Vérifications restant sur machines cibles

- [ ] Construire le paquet macOS et vérifier le helper MusicKit sur Mac.
- [ ] Contrôler les parcours visuels et de lecture sur Mac et Android physiques : lecture, pause/skip, file d’attente et playlists avec comptes réels.

Ces vérifications nécessitent les machines et comptes cibles. Les changements applicatifs de correction lint ou de nouvelles fonctionnalités restent hors périmètre. Les plans seront retirés après cette validation finale, conformément à leur règle de fin de vie.
