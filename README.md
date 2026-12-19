# Coworkia — Frontend

Coworkia est une application de gestion d'espaces de coworking. Son MVP, réalisé dans le cadre d'une étude de faisabilité technique, couvre le site pilote **Paris République** : consultation des espaces, réservation par créneau et suivi de l'occupation.

Ce dépôt contient le frontend Angular **21**. Il propose une interface adaptée aux deux profils de l'application : utilisateur (`ROLE_USER`) et manager (`ROLE_MANAGER`). Le frontend échange des données JSON avec l'API REST du backend Java Spring Boot.

## Démarrage local

### Prérequis

- Node.js compatible avec Angular 21.
- npm.
- Le backend Coworkia démarré et accessible sur `http://localhost:8080`.

Un IDE comme Visual Studio Code est facultatif. Angular CLI est installé avec les dépendances du projet ; il n'est pas nécessaire de l'installer globalement.

### 1. Cloner le dépôt

```bash
git clone https://github.com/gmerialdo/coworkia-frontend.git
cd coworkia-frontend
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer la connexion au backend

Les services Angular utilisent actuellement `http://localhost:8080/api` comme URL de l'API. Vérifiez que le backend est démarré à cette adresse.

### 4. Démarrer l'application

```bash
npm start
```

L'application est accessible sur `http://localhost:4200`.

### 5. Compiler le projet

```bash
npm run build
```

Les fichiers compilés sont générés dans le répertoire `dist/`.

## Fonctionnalités

### Authentification et navigation

- Connexion avec identifiant et mot de passe auprès du backend.
- Stockage du jeton JWT, de son type et du rôle dans `sessionStorage`.
- Transmission automatique du jeton aux requêtes API avec un intercepteur HTTP.
- Déconnexion et redirection après authentification.
- Protection des routes selon l'authentification et le rôle.

### Espace utilisateur

- Consultation des sites et de leurs informations.
- Visualisation du plan du site Paris République, de ses zones et espaces de travail.
- Consultation des disponibilités selon une date et un créneau.
- Sélection d'un espace disponible et confirmation d'une réservation.
- Actualisation des disponibilités après réservation.
- Consultation des réservations personnelles, séparées entre réservations à venir et passées.

### Espace manager

L'interface réservée au rôle `ROLE_MANAGER` comprend :

- Un tableau de bord présentant les fonctionnalités de gestion du site.
- La consultation des réservations du site, distinguant les réservations à venir et passées.
- Le suivi du taux d'occupation journalier.
- L'historique du taux d'occupation sur une période définie.
- L'accès au plan du site, sans les fonctionnalités de réservation.

## Architecture

Le projet est organisé en composants Angular, services dédiés aux échanges avec l'API REST et modèles TypeScript pour les données échangées.

### Fonctionnalités Angular

| Fonctionnalité | Responsabilité |
| --- | --- |
| `Login` | Connexion des utilisateurs |
| `SiteList` et `SiteDetail` | Consultation des sites |
| `SiteMap` et `ZoneDetail` | Consultation du plan, des zones et des espaces |
| `Bookings` | Consultation des disponibilités et réservation |
| `MyBookings` | Consultation des réservations personnelles |
| `Manager` et `ManagerBookings` | Tableau de bord et réservations du site |
| `Occupancy` | Suivi et historique de l'occupation |

### Services Angular

Les services centralisent les échanges avec le backend et séparent la logique de communication de la logique d'affichage.

| Service | Responsabilité |
| --- | --- |
| `AuthService` | Authentification, gestion du JWT et du rôle |
| `SiteService` | Récupération des sites |
| `ZoneService` | Récupération des zones |
| `WorkspaceService` | Récupération des espaces de travail |
| `BookingService` | Création des réservations |
| `AvailabilityService` | Consultation des disponibilités |
| `MyBookingService` | Récupération des réservations personnelles |
| `ManagerBookingService` | Récupération des réservations du site pour le manager |
| `OccupancyService` | Récupération des statistiques et de leur historique |

## Gestion des erreurs

L'application prend en compte les principaux codes HTTP retournés par le backend :

| Code | Signification |
| --- | --- |
| `400` | Données ou paramètres invalides |
| `401` | Authentification requise ou invalide |
| `403` | Accès interdit |
| `404` | Ressource introuvable |
| `409` | Conflit de réservation : l'espace est déjà réservé |
