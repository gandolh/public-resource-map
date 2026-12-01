FROM node:24.22.1-alpine AS deps
# better-sqlite3 ships a linuxmusl-x64 prebuild; the toolchain is a fallback for
# a version bump that ever drops it.
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json ./shared/
COPY backend/package.json ./backend/
COPY ui/package.json ./ui/
RUN npm ci -w @public-resource-map/shared -w @public-resource-map/backend --include-workspace-root

FROM deps AS builder
COPY tsconfig.base.json ./
COPY shared ./shared
COPY backend ./backend
RUN npm run build -w @public-resource-map/shared \
 && npm run build -w @public-resource-map/backend

FROM node:24.22.1-alpine AS proddeps
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package.json package-lock.json ./
COPY shared/package.json ./shared/
COPY backend/package.json ./backend/
COPY ui/package.json ./ui/
RUN npm ci --omit=dev \
      --workspace @public-resource-map/shared \
      --workspace @public-resource-map/backend
# Keep every linux prebuild; delete only what this image can never be. A
# whitelist here is a trap: these are FILES (`prebuilds/linuxmusl-x64.node`),
# so a `case` on bare directory names matches nothing and removes the lot.
RUN cd node_modules \
 && find . -name '*.o' -delete \
 && find . -type d -name obj.target -prune -exec rm -rf {} + \
 && rm -rf better-sqlite3/deps better-sqlite3/src \
 && find . -type d -name prebuilds -exec sh -c \
      'rm -f "$1"/darwin-*.node "$1"/win32-*.node "$1"/android-*.node' _ {} \;

FROM node:24.22.1-alpine AS prod
LABEL org.opencontainers.image.title="public-resource-map API"
WORKDIR /app
COPY --from=proddeps /app/node_modules ./node_modules
COPY --from=proddeps /app/backend/node_modules ./backend/node_modules
COPY --from=builder /app/shared/dist ./shared/dist
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/vendor ./backend/vendor
COPY backend/drizzle ./backend/drizzle
COPY package.json ./
COPY shared/package.json ./shared/
COPY backend/package.json ./backend/
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8790 \
    DATABASE_PATH=/data/app.db
VOLUME /data
EXPOSE 8790
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" || exit 1
CMD ["node", "backend/dist/server.js"]
