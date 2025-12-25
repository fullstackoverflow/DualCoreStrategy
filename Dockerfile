FROM node:22-alpine AS builder

WORKDIR /app

COPY . .

WORKDIR /app/backend

RUN npm ci

RUN npm run build

WORKDIR /app/frontend

RUN npm ci

RUN npm run build

FROM node:22-alpine AS runtime

WORKDIR /app

COPY backend/package*.json ./

COPY --from=builder /app/backend/dist ./

COPY --from=builder /app/backend/node_modules ./node_modules

COPY --from=builder /app/frontend/dist ./public

ENV NODE_ENV=production

ENV DB_PATH=/app/data/database.sqlite

CMD [ "node", "main.mjs" ]