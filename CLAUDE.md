# TestTrack - Zeiterfassung

Toggl-ähnlicher Wochenplaner als Vue.js + NestJS Microservice.

## Projektstruktur

```
backend/          NestJS API (Port 3000)
  src/
    main.ts                   Einstiegspunkt, CORS, ValidationPipe
    app.module.ts             Root-Modul
    time-entries/
      time-entries.module.ts  Feature-Modul
      time-entries.controller.ts  REST-Controller (CRUD)
      time-entries.service.ts     In-Memory-Speicher
      time-entry.entity.ts        TypeScript-Interface
      dto/                        Create/Update DTOs

frontend/         Vue 3 + Vite (Port 5173)
  src/
    main.ts                   App-Bootstrap
    App.vue                   Root-Komponente
    api/timeEntries.ts        Fetch-basierter API-Client
    types/TimeEntry.ts        Shared Types
    components/
      WeeklyPlanner.vue       Wochenansicht mit Drag-to-Select
      TimeEntryModal.vue      Eingabedialog für neue Einträge
```

## Befehle

```bash
# Backend
cd backend && npm install && npm run start:dev

# Frontend
cd frontend && npm install && npm run dev

# Type-Check Frontend
cd frontend && npx vue-tsc --noEmit

# Build
cd backend && npm run build
cd frontend && npm run build
```

## API-Endpunkte

| Methode | Pfad                    | Beschreibung                     |
|---------|-------------------------|----------------------------------|
| GET     | /time-entries?weekStart= | Einträge einer Woche laden       |
| POST    | /time-entries            | Neuen Eintrag erstellen          |
| PUT     | /time-entries/:id        | Eintrag aktualisieren            |
| DELETE  | /time-entries/:id        | Eintrag löschen                  |

## Konventionen

- Sprache im Code: Englisch, UI-Texte: Deutsch
- Backend: NestJS-Module pro Feature, DTOs für Validierung
- Frontend: Vue 3 Composition API mit `<script setup lang="ts">`
- Proxy: Vite leitet `/time-entries` an Backend weiter (Dev)
- Speicher: Aktuell In-Memory, für Produktion durch DB ersetzen
