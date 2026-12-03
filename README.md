# Candidatures

Application web **mono-utilisateur**, en français, pour la recherche d'emploi : profil et analyse de CV, offres issues de sources autorisées, lettres de motivation, suivi des candidatures et relances.

## Architecture et choix
- **Next.js 14 (App Router) + TypeScript** : interface et API dans un seul service.
- **PostgreSQL + Prisma** (migrations dans `prisma/migrations`).
- **Authentification** : mot de passe unique (hash scrypt), session iron-session en cookie httpOnly.
- **LLM** : tout serveur compatible OpenAI (`/v1/chat/completions`), par défaut le serveur local `hermes-4-14b`.
- **Connecteurs** : `src/lib/connectors` (France Travail, Adzuna). Un connecteur sans clé est désactivé : **aucun résultat n'est jamais simulé**.
- **Fichiers** : CV dans le volume privé `storage`, servis uniquement via une route authentifiée.

## Prérequis
Docker et Docker Compose.

## Lancement
```bash
cp .env.example .env
# 1. Mot de passe de la base: modifier POSTGRES_PASSWORD et DATABASE_URL dans .env
# 2. SESSION_SECRET: chaine aléatoire de 32+ caractères (ex: openssl rand -hex 32)
# 3. Hash du mot de passe de l'application:
docker run --rm -v "$PWD":/app -w /app node:20-slim sh -c "npm install --silent && npm run hash-password -- 'votre-mot-de-passe'"
#    puis coller le résultat dans APP_PASSWORD_HASH (entre guillemets simples, car il contient des $).
docker compose up --build
```
L'application est disponible sur http://localhost:8110. Les migrations sont appliquées automatiquement au démarrage (`prisma migrate deploy`).

Données de démonstration : Paramètres → « Charger la démo » (ou `npm run seed`). Tout est marqué **DÉMO**.

## Variables d'environnement
| Variable | Rôle |
|---|---|
| `DATABASE_URL`, `POSTGRES_*` | Base PostgreSQL |
| `APP_PASSWORD_HASH` | Hash du mot de passe unique |
| `SESSION_SECRET` | Secret de session (32+ car.) |
| `STORAGE_DIR`, `MAX_UPLOAD_MB` | Stockage privé et taille max des CV |
| `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY` | Serveur LLM compatible OpenAI |
| `FRANCE_TRAVAIL_CLIENT_ID`, `FRANCE_TRAVAIL_CLIENT_SECRET` | API Offres d'emploi France Travail (inscription gratuite sur francetravail.io) |
| `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | API Adzuna (developer.adzuna.com) |

## Intégrations externes à configurer
1. **France Travail** : créer une application sur francetravail.io, activer l'API « Offres d'emploi v2 ».
2. **Adzuna** : clés gratuites sur developer.adzuna.com.
3. **LLM** : serveur compatible OpenAI accessible depuis le conteneur.

Ajouter une source : implémenter `JobSourceConnector` et l'enregistrer dans `src/lib/connectors/index.ts`.

## Limites
- **LinkedIn** n'est pas lu automatiquement (accès protégé par connexion, conditions d'utilisation) : importez un CV ou collez le texte.
- Pas de recherche d'entreprises automatique : saisie manuelle, aucune adresse e-mail n'est générée (statuts *vérifié* / *suggéré* / *manuel* avec source).
- Un modèle de 14 milliards de paramètres peut se tromper : l'analyse doit être validée, les lettres relues. Les relances ne sont jamais envoyées automatiquement.
- Les PDF scannés (images) ne sont pas lus : coller le texte.
- Cookie de session non `secure` par défaut (usage HTTP local) : activer HTTPS via un reverse proxy et passer `secure: true` dans `src/lib/session.ts` si exposé.

## Données personnelles
- Export JSON : Paramètres → « Exporter mes données ». Suppression définitive : Paramètres (confirmation « SUPPRIMER »).
- Les logs ne contiennent ni CV ni coordonnées.

## Sauvegarde
```bash
docker compose exec db pg_dump -U candidatures candidatures > sauvegarde.sql
docker run --rm -v candidatures-app_storage:/s -v "$PWD":/b busybox tar czf /b/cv-storage.tgz -C /s .
```
Conserver ces sauvegardes chiffrées : elles contiennent des données personnelles.

## Tests
```bash
npm install && npm test
```
