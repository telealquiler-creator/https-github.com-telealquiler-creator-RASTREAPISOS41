# RastreaPisos — Referencia de base de datos fija

Este archivo guarda las referencias públicas (sin secretos ni claves privadas) de la base de datos fija de Cloud Firestore para poder recuperarla fácilmente al sincronizar con GitHub o abrir una sesión nueva.

## Coordenadas actuales

- **Firebase Project ID:** `gen-lang-client-0508062650`
- **Firestore Database ID:** `ai-studio-e883d282-5bce-4319-8e76-7f7fc7c9270b`
- **Bases de datos anteriores (solo referencia histórica):**
  - `compact-flash-481518-u3` / `ai-studio-f09a4f9b-6d70-4eb6-a546-cc7d8d73ea72`
  - `gen-lang-client-0574102799` / `ai-studio-rastreapisos2-c7ca763d-83d6-4dea-9167-3142227b1fa1`
  - `gen-lang-client-0574102799` / `ai-studio-rastreapisos2-2d1e78af-b518-4448-b87d-7dcaf9354539`
  - `mystic-setting-x3zd3` / `ai-studio-rastreapisos2-5ca00e7a-29a5-420d-9fc2-8aa1480f19d9`
  - `gen-lang-client-0441785712` / `ai-studio-rastreapisos2-4b7d72b1-0b5c-4389-a2b5-c62de1e44802`
  - `platinum-region-466017-c0` / `ai-studio-rastreapisos2-2afbe8ea-d3b0-4f32-a217-da90433a3239`
  - `gen-lang-client-0508062650` / `ai-studio-rastreapisos2-2598681d-195d-4910-93d7-e445962d8a6f`
  - `compact-flash-481518-u3` / `ai-studio-rastreapisos2-c9c3ec75-beb8-4256-93c4-d6c47a143b51`
  - `gen-lang-client-0574102799` / `ai-studio-rastreapisos2-cd6e1c9a-e324-44c5-86ff-6d1d2d0ab658`
  - `mystic-setting-x3zd3` / `ai-studio-4371719c-be5d-422a-8920-175dcb0db433`
  - `refined-port-c3zd3` / `ai-studio-2ccf93d0-be92-4fb4-a9e6-f6968ea2743b`
- **Archivos de sincronización clave:**
  - `firebase-applet-config.json` (configuración cliente del proyecto actual)
  - `firestore.rules` (reglas de seguridad desplegadas)
  - `firebase-blueprint.json` (esquema de colecciones y campos)

## Checklist al guardar en GitHub
1. Subir el código actualizado junto con `firestore.rules`, `firebase-blueprint.json`, `firebase-applet-config.json` y este archivo `BASE_DE_DATOS_FIJA.md`.
2. Verificar que `firebase-applet-config.json` sigue apuntando a `gen-lang-client-0508062650` y `ai-studio-e883d282-5bce-4319-8e76-7f7fc7c9270b`.
3. Al abrir un proyecto nuevo y pegar la URL de GitHub, comprobar primero si es posible reutilizar esta base de datos (`gen-lang-client-0508062650`) antes de crear una nueva.
4. Tras desplegar cambios en filtros o verificaciones, validar las reglas (`npx eslint firestore.rules`) y desplegarlas en Firestore.
5. Hacer una prueba rápida de guardado (datos, imágenes, filtros, observaciones y facturas/créditos) y recargar para confirmar la persistencia.
