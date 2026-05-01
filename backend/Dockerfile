FROM node:22-alpine AS builder

RUN apk update \
	&& apk add --no-cache openssl \
	&& rm -rf /var/lib/apt/lists/* \
	&& rm -rf /var/cache/apk/*

ENV NODE_ENV=development

WORKDIR /app

# Manifests first for layer caching
COPY package.json yarn.lock ./
COPY backend/package.json ./backend/
COPY packages/db/package.json ./packages/db/
COPY packages/db/prisma ./packages/db/prisma

RUN yarn install --frozen-lockfile --ignore-engines

# Copy remaining source
COPY backend ./backend

ENV NODE_ENV=production

RUN yarn workspace @blipp/backend build

# Drop dev deps (skip postinstall since generated client is already on disk)
RUN yarn install --production --frozen-lockfile --ignore-engines --ignore-scripts


FROM node:22-alpine AS runner

RUN apk update \
	&& apk add --no-cache openssl \
	&& rm -rf /var/lib/apt/lists/* \
	&& rm -rf /var/cache/apk/*

ENV NODE_ENV=production

WORKDIR /app

COPY --from=builder /app/package.json /app/yarn.lock ./
COPY --from=builder /app/node_modules ./node_modules

COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/package.json ./backend/package.json
COPY --from=builder /app/backend/.env ./backend/.env
COPY --from=builder /app/backend/uploads ./backend/uploads

COPY --from=builder /app/packages/db ./packages/db

EXPOSE 5001

CMD ["sh", "-c", "yarn workspace @blipp/db migrate:deploy && yarn workspace @blipp/db create-initial-users && node backend/dist/index.js"]
