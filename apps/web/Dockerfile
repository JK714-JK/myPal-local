# syntax=docker/dockerfile:1.7

# ---------- Base ----------
FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.1.0 --activate
WORKDIR /repo

# ---------- Dependencies ----------
FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* turbo.json ./
COPY apps/web/package.json apps/web/
COPY packages/types/package.json packages/types/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --prefer-offline || pnpm install --prefer-offline

# ---------- Build ----------
FROM deps AS build
COPY packages/types ./packages/types
COPY apps/web ./apps/web

# Public env vars that must be baked into the static bundle at build time.
# Pass these via `--build-arg` or the docker-compose `build.args` block.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

RUN pnpm --filter @mypal/web run build

# ---------- Runtime ----------
# `output: 'standalone'` means we don't need to carry node_modules at runtime.
FROM node:20-alpine AS runner
ENV NODE_ENV=production
RUN addgroup -S app && adduser -S app -G app
WORKDIR /app

# Copy the standalone server + static assets.
COPY --from=build --chown=app:app /repo/apps/web/.next/standalone ./
COPY --from=build --chown=app:app /repo/apps/web/.next/static ./apps/web/.next/static

USER app
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/ || exit 1

# Standalone Next.js drops a server.js into apps/web/.
CMD ["node", "apps/web/server.js"]
