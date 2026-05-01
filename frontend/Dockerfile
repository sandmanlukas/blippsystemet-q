FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json yarn.lock ./
COPY frontend/package.json ./frontend/
COPY packages/db/package.json ./packages/db/
COPY packages/db/prisma ./packages/db/prisma

RUN yarn install --frozen-lockfile --ignore-engines

COPY frontend ./frontend

ARG VITE_MODE=production
ENV VITE_MODE=$VITE_MODE

RUN yarn workspace @blipp/frontend build --mode $VITE_MODE


FROM node:22-alpine AS runner
RUN npm install -g serve

COPY --from=builder /app/frontend/dist /app/dist

WORKDIR /app/dist

EXPOSE 4173

CMD ["serve", "-s", ".", "-l", "4173"]
