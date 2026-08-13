# Application de Gestion des Appels d’Offres

Plateforme web de dématérialisation du processus d'appel d'offres, de soumission et d'engagement contractuel.

## Description

Cette application a pour objectif de digitaliser et centraliser le processus de gestion des appels d'offres, depuis la création et la publication d'un appel d'offres jusqu'à l'évaluation des offres, la sélection du soumissionnaire retenu et la formalisation de l'engagement contractuel.

Le système permet notamment de gérer les appels d'offres, les articles, les soumissionnaires, les offres, les prix et les actes d'engagement, tout en assurant la sécurité des accès grâce à une gestion des utilisateurs et des rôles.

Le projet répond aux problématiques liées à la gestion manuelle ou partiellement informatisée des appels d'offres, notamment les pertes de temps, les risques d'erreurs et le manque de traçabilité.

---

## Objectifs

L'application vise à :

* Centraliser la création, la publication et le suivi des appels d'offres.
* Permettre aux soumissionnaires de déposer des offres structurées et chiffrées par article.
* Automatiser le calcul des montants HT, TVA et TTC.
* Faciliter l'évaluation administrative et technique des offres.
* Permettre la comparaison des prix entre les différents soumissionnaires.
* Assurer la traçabilité du processus d'attribution.
* Formaliser l'attribution à travers l'acte d'engagement.
* Sécuriser l'accès aux fonctionnalités selon le rôle de l'utilisateur.
* Fournir un suivi transparent du processus d'achat.

---

## Fonctionnalités principales

### Gestion des appels d'offres

L'application permet de :

* Créer un appel d'offres.
* Renseigner son numéro, sa référence, son titre et son objet.
* Définir sa description et son type de marché.
* Définir la date de publication et la date limite de dépôt.
* Renseigner l'estimation budgétaire TTC.
* Publier et suivre l'évolution de l'appel d'offres.
* Consulter les articles, offres et actes d'engagement associés.

### Gestion des articles

Chaque appel d'offres peut être composé de plusieurs articles ou lots.

Les fonctionnalités comprennent :

* Ajout d'articles.
* Modification d'articles.
* Suppression d'articles.
* Définition de la désignation.
* Définition de la quantité.
* Définition de l'unité de mesure.
* Association des articles aux lignes de prix des offres.

### Gestion des soumissionnaires

Le système permet de gérer les entreprises et prestataires participant aux appels d'offres :

* Enregistrement d'un soumissionnaire.
* Gestion des informations de contact.
* Consultation de l'historique des offres déposées.
* Mise à jour des coordonnées.

### Gestion des offres

Un soumissionnaire peut déposer une offre pour un appel d'offres donné.

Une offre peut contenir :

* Une date de soumission.
* Les pièces justificatives requises.
* Les résultats de la vérification administrative.
* Une note administrative.
* Des commentaires d'évaluation.
* Plusieurs lignes de prix correspondant aux articles de l'appel d'offres.

Les offres suivent différents statuts :

* Déposée
* Recevable
* Non recevable
* Retenue
* Rejetée

### Gestion des prix

Pour chaque offre, le système permet de gérer le chiffrage article par article :

* Prix unitaire.
* Total hors taxes (HT).
* TVA.
* Montant toutes taxes comprises (TTC).
* Montant global de l'offre.
* Comparaison des prix entre soumissionnaires.

### Acte d'engagement

L'acte d'engagement permet de formaliser l'attribution du marché à l'offre retenue.

Le système permet de :

* Générer l'acte à partir de l'offre retenue.
* Enregistrer la date de signature.
* Enregistrer les montants HT, TVA et TTC.
* Calculer l'écart par rapport à l'estimation initiale.
* Justifier un éventuel écart.
* Suivre le statut de l'acte.

Statuts possibles :

* En préparation
* Signé
* Notifié

### Gestion des utilisateurs

Le système intègre :

* La création des comptes utilisateurs.
* La modification des comptes.
* La désactivation des comptes.
* L'authentification par identifiant et mot de passe.
* La gestion des rôles et des droits d'accès.

---

## Profils utilisateurs

L'application distingue trois principaux profils.

### Administrateur

L'administrateur dispose des droits les plus élevés :

* Gestion des utilisateurs.
* Gestion des rôles.
* Création et publication des appels d'offres.
* Supervision globale du processus.
* Validation des actes d'engagement.

### Gestionnaire des marchés / Commission d'appel d'offres

Le gestionnaire ou la commission est chargé de :

* Créer et piloter les appels d'offres.
* Définir les articles.
* Réceptionner les offres.
* Effectuer les vérifications administratives.
* Évaluer et noter les offres.
* Comparer les prix.
* Initier l'acte d'engagement.

### Soumissionnaire

Le soumissionnaire peut :

* Consulter les appels d'offres publiés.
* Déposer des offres.
* Renseigner les prix proposés.
* Fournir les pièces justificatives nécessaires.
* Suivre ses offres.

---

## Cycle de vie d'un appel d'offres

Un appel d'offres peut évoluer selon les différents statuts suivants :

```text
Brouillon
    ↓
Publié
    ↓
En cours
    ↓
Clôturé
    ↓
Attribué
```

Ces statuts permettent de suivre l'évolution de l'appel d'offres depuis sa préparation jusqu'à son attribution.

---

## Processus global

Le fonctionnement général de l'application peut être résumé comme suit :

```text
Création de l'appel d'offres
            ↓
       Ajout des articles
            ↓
          Publication
            ↓
  Dépôt des offres par les
       soumissionnaires
            ↓
 Vérification administrative
            ↓
    Évaluation des offres
            ↓
    Comparaison des prix
            ↓
     Sélection de l'offre
          retenue
            ↓
    Acte d'engagement
            ↓
          Signature
            ↓
         Notification
```

La chaîne de valeur principale du système est :

```text
Appel d'offres
      ↓
   Article
      ↓
 Offre par soumissionnaire
      ↓
 Prix par article
      ↓
Acte d'engagement
```

Cette organisation correspond au flux fonctionnel défini dans le cahier des charges.

---

## Modèle de données

L'application repose sur sept entités principales :

```text
users
  │
  └── Gestion des utilisateurs et des rôles

appel_offre
  │
  ├── article
  │     │
  │     └── prix
  │
  └── offre
        │
        ├── prix
        │
        └── acte_engagement

soumissionnaire
  │
  └── offre
```

### Relations principales

| Relation                | Description                                               |
| ----------------------- | --------------------------------------------------------- |
| AppelOffre → Article    | Un appel d'offres possède plusieurs articles              |
| AppelOffre → Offre      | Un appel d'offres peut recevoir plusieurs offres          |
| Soumissionnaire → Offre | Un soumissionnaire peut déposer plusieurs offres          |
| Offre → Prix            | Une offre possède plusieurs lignes de prix                |
| Article → Prix          | Un article peut être chiffré dans plusieurs offres        |
| Offre → ActeEngagement  | Une offre retenue peut donner lieu à un acte d'engagement |

Les relations entre les entités sont protégées par des contraintes d'intégrité référentielle de type `RESTRICT`.

---

## Règles de gestion

Le système applique notamment les règles suivantes :

1. Une offre ne peut pas être déposée après la date limite de l'appel d'offres.
2. Le montant TTC doit être cohérent avec le montant HT et le taux de TVA.
3. Une offre doit être administrativement recevable avant de pouvoir être proposée à l'acte d'engagement.
4. Un seul acte d'engagement peut être établi par appel d'offres.
5. Tout écart entre l'acte d'engagement et l'estimation initiale doit être justifié.
6. Un enregistrement parent ne peut pas être supprimé lorsqu'il possède des enregistrements liés.
7. Les fonctionnalités disponibles dépendent du rôle de l'utilisateur authentifié.

---

## Sécurité

La sécurité de l'application repose notamment sur :

* Authentification obligatoire.
* Mots de passe stockés sous forme hachée.
* Gestion des droits d'accès basée sur les rôles (RBAC).
* Traçabilité des actions sensibles.
* Protection contre les injections SQL.
* Protection contre les attaques XSS.
* Utilisation de connexions HTTPS.

Les actions sensibles concernées par la traçabilité comprennent notamment :

* Dépôt d'une offre.
* Modification d'un statut.
* Signature d'un acte d'engagement.

---

## Base de données

Le cahier des charges prévoit une base de données relationnelle MySQL / MariaDB.

Le modèle comprend sept tables principales :

```text
acte_engagement
appel_offre
article
offre
prix
soumissionnaire
users
```

Les clés primaires sont de type `bigint` auto-incrémenté et les relations entre les tables utilisent des clés étrangères avec des contraintes `RESTRICT`.

---

## Exigences non fonctionnelles

### Performance

* Temps de réponse cible inférieur à 2 secondes pour les opérations courantes.
* Disponibilité renforcée pendant les périodes de dépôt des offres.

### Ergonomie

* Interface web responsive.
* Utilisation sur ordinateur et tablette.
* Parcours de dépôt d'offre simple et guidé.

### Archivage

* Conservation des pièces justificatives.
* Conservation des historiques de vérification.
* Archivage des appels d'offres clôturés.
* Conservation des actes d'engagement associés.

---

## Exports

L'application prévoit l'export des données relatives :

* Aux offres.
* Aux prix.
* Aux actes d'engagement.

Les formats prévus sont :

```text
PDF
Excel
```

---

## Installation

### Prérequis

Avant de lancer le projet, assurez-vous de disposer des éléments nécessaires à l'environnement de développement ainsi que d'une base de données relationnelle compatible avec le modèle du projet.

### Base de données

1. Créer la base de données.
2. Créer les sept tables principales.
3. Configurer les relations entre les tables.
4. Vérifier les clés étrangères et les contraintes `RESTRICT`.
5. Configurer les informations de connexion dans l'application.

### Lancement

Après avoir configuré la base de données et les paramètres de l'application :

```bash
git clone [<URL_DU_REPOSITORY>](https://github.com/walid54fc/GestionAppelOffres)
cd GestionAppelOffres
```

Puis lancer le backend et le frontend selon l'organisation du projet.

> Les commandes exactes de lancement dépendent de l'implémentation technique du projet.

---

## Tests

Le projet prévoit un plan de tests permettant notamment de vérifier :

* Les fonctionnalités principales.
* Les calculs HT / TVA / TTC.
* Les contraintes d'intégrité référentielle.
* Les droits d'accès associés à chaque rôle.
* Les différents scénarios du processus d'appel d'offres.

Le critère d'acceptation prévoit un taux de réussite d'au moins 95 % pour le plan de tests.

---

## Livrables

Le projet prévoit les livrables suivants :

* Spécifications fonctionnelles détaillées.
* Maquettes des écrans.
* Base de données conforme au modèle relationnel.
* Application web fonctionnelle.
* Back-office de gestion.
* Espace soumissionnaire.
* Documentation technique.
* Manuel d'utilisation.
* Plan de tests.
* Rapport de recette.

---

## Architecture fonctionnelle

```text
                    APPLICATION WEB
                          │
          ┌───────────────┴───────────────┐
          │                               │
    Back-office                    Espace soumissionnaire
          │                               │
          ├── Appels d'offres             └── Consultation
          ├── Articles                        des appels d'offres
          ├── Soumissionnaires              └── Dépôt des offres
          ├── Offres
          ├── Prix
          ├── Actes d'engagement
          └── Utilisateurs
```

---

## Contraintes et critères d'acceptation

L'application doit notamment garantir :

* Le fonctionnement de tous les cas d'usage définis.
* L'exactitude des calculs HT, TVA et TTC.
* Le respect des contraintes d'intégrité référentielle.
* Le contrôle des droits d'accès selon les rôles.
* Un taux de réussite d'au moins 95 % lors de l'exécution du plan de tests.

---

## Statut du projet

Projet de développement d'une plateforme web de gestion et de dématérialisation du processus d'appel d'offres.

Version du cahier des charges : `1.0`

Date du cahier des charges : `16 juillet 2026`

---

## Auteur

Projet réalisé dans le cadre d'un projet académique / professionnel.

---

## Licence

Ce projet est destiné à un usage académique et de démonstration.
