# HotelBooking

Application web de gestion des réservations d'un hôtel : chambres, clients, recherche de disponibilités, réservations, tableau de bord et planning hebdomadaire.

## Technologies

- **Back-end** : NestJS (TypeScript), TypeORM
- **Base de données** : PostgreSQL
- **Front-end** : React, Vite, React Router, Axios
- **Design** : Tailwind CSS, lucide-react, Sonner

## Structure du dépôt

```
hotel-booking-api/     API REST NestJS
  src/rooms/           chambres
  src/clients/         clients
  src/reservations/    réservations (double réservation, prix, annulation)
  src/availability/    recherche des chambres libres
hotel-booking-front/   interface React
  src/pages/           Tableau de bord, Chambres, Clients, Disponibilités, Réservations, Planning
  src/components/ui/   composants communs (boutons, modales, confirmations…)
```

## Installation et lancement

Prérequis : Node.js et PostgreSQL, avec une base de données créée (par exemple `hotel_booking`).

### 1. API

Créer un fichier `hotel-booking-api/.env` :

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_password=votre_mot_de_passe
DB_NAME=hotel_booking
PORT=3000
```

Puis :

```bash
cd hotel-booking-api
npm install
npm run start:dev
```

Les tables sont créées automatiquement au démarrage. L'API tourne sur http://localhost:3000.

### 2. Interface

```bash
cd hotel-booking-front
npm install
npm run dev
```

L'application est accessible sur http://localhost:5173.

## Diagramme de cas d'utilisation

```mermaid
flowchart LR
    R(("Réceptionniste"))

    subgraph HB["HotelBooking"]
        UC1(["Gérer les chambres"])
        UC2(["Gérer les clients"])
        UC3(["Rechercher les chambres disponibles"])
        UC4(["Réserver une chambre"])
        UC5(["Annuler une réservation"])
        UC6(["Consulter les réservations"])
        UC7(["Consulter le tableau de bord"])
        UC8(["Consulter le planning"])
    end

    R --> UC1
    R --> UC2
    R --> UC3
    R --> UC4
    R --> UC5
    R --> UC6
    R --> UC7
    R --> UC8
    UC4 -. "include" .-> UC3
```

## Diagramme de classes

```mermaid
classDiagram
    class Client {
        -id : number
        -firstName : string
        -lastName : string
        -email : string
        -phone : string
        -createdAt : Date
    }

    class Room {
        -id : number
        -number : string
        -type : string
        -capacity : number
        -pricePerNight : number
        -isActive : boolean
        -deletedAt : Date
    }

    class Reservation {
        -id : number
        -checkIn : date
        -checkOut : date
        -guests : number
        -totalPrice : number
        -status : ReservationStatus
        -createdAt : Date
    }

    class ReservationStatus {
        <<enumeration>>
        confirmed
        cancelled
        completed
    }

    Client "1" -- "0..*" Reservation : effectue
    Room "1" -- "0..*" Reservation : concerne
    Reservation ..> ReservationStatus
```