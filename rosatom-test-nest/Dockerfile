# ---------- build stage ----------
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- runtime stage ----------
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

# Compiled app + migrations + data-source
COPY --from=build /app/dist ./dist

EXPOSE 3000

# Run pending migrations (idempotent) then start the API.
CMD ["sh", "-c", "npm run migration:run:prod && node dist/main"]
