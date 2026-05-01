# Blipp v2

Välkommen till nya Blippsystemet! Det går att nå [här](https://blipp.cortegen.se/)

## Installation

### Backend
```bash
cd backend/ && npm install && npx prisma generate
```

### Frontend
```bash
cd frontend && npm install
```

Blipp_v2 använder Prisma för att hantera databasen, och för att kunna använda Prisma typerna i frontenden så skapar vi en symlink från backend-mappen till en mapp i fronden som heter `src/prisma-types`. Stå i `frontend/` och kör:

```bash
mkdir src/prisma-types
ln -s ../../../backend/node_modules/.prisma/client src/prisma-types/client
````

För att kunna köra appen så måste du har `.env` filera i både frontenden och backenden. Fråga Ricky eller Bits om dessa.


## Lokal utveckling
Om du vill köra appen lokalt så måste du köra både frontenden och backenden. För att köra frontenden så stå i `frontend/` och kör:

```bash
npm run dev
````

För att köra backenden så stå i `backend/` och kör:

```bash
npm run dev
````

Du måste ha en Postgres-databas igång för att köra appen. I .env filen i backenden så kan du byta ut `DATABASE_URL`. För att populera databasen med tabeller och data så kör:

```bash
npx prisma db push
````

För att skapa admin och byggc användare så kör detta från `backend/`:

```bash
npm run create_initial_users
```

## Docker
Du kan köra appen genom Docker och enklast är genom att köra `docker compose up -d --build` i rotkatalogen. Detta kommer att starta frontenden och backenden tillsammans med en Postgres-databas. Du kan sedan nå appen på http://localhost:4173.


Om du av någon anledning vill bygga frontenden/backenden specifikt så finns det två Docker-filer i repot. En för frontenden och en för backenden. För att bygga Docker-imagen för frontenden så stå i `blipp_v2/` och kör:

```bash
docker build -f ./frontend/Dockerfile -t blipp_v2_frontend .
```

Anledningen till detta är för att pga av Prisma och att vi behöver kopiera in typerna från backenden till frontenden och Docker bara har tillgängligt till kontextet från där man kör Docker kommandot. Du kan också speca någon annan platform ifall du skulle vilja.

För att bygga Docker-imagen för backenden så stå i `backend/` och kör:

```bash
docker build -t blipp_v2_backend .
```

## Prisma
Som du säkert märkt så använder vi Prisma för att hantera databasen. Prisma är ett ORM som använder TypeScript. Om du vill lägga till en tabell/relation så görs detta i `backend/prisma/schema.prisma`. Sedan får du köra `npx prisma generate` i backenden för att generera kod för typer etc.

Varje gång du gör en ändring i schemat så måste du köra `npx prisma migrate dev` för att generera migration-filer. Dessa commitas sedan. När man startar upp appen genom Docker kommer migration-filerna att migreras automatiskt.

## Deploy
Vi rekommenderar att du först testar dina ändringar på `staging` domänen innan du mergar till `master`. För att göra detta så gör du följande:

1. Mergar in dina ändringar i `staging`.
2. Connectar till CCC-servern med SSH som `git`-användaren.
3. `cd /home/git/blipp_v2`
4. `git checkout staging`
5. `git pull`
6. Kör `docker ps` för att se om staging-containrarna är uppe. Isåfall så kör `./stop-staging-docker-compose.sh` för att stoppa dem.
7. Kör `./start-staging-docker-compose.sh` för att starta om appen.
8. Kolla in ändringarna på sidan https://test-blipp.cortegen.se.
9. Stäng ner staging-containrarna när du har testat färdigt, för att inte slösa på servern.


För att deploya appen så är det bara att merga in dina ändringar i `master`. Se till att `docker compose up -d --build` inte failar för det kommer köras på servern. Du kan se statusen av deployen i tabben "Actions" i GitHub. Ändringarna kommer att publiceras på https://blipp.cortegen.se.
