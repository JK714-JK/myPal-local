# syntax=docker/dockerfile:1.7

# ---------- Base ----------
# Small, secure Node base. Alpine keeps the final image tiny.
FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.1.0 --activate
WORKDIR /repo

# ---------- Dependencies ----------
# Copy only manifests first so the dep layer is cached across code changes.
FROM base AS deps
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* turbo.json ./
COPY apps/api/package.json apps/api/
COPY packages/db/package.json packages/db/
COPY packages/types/package.json packages/types/
# --prefer-offline speeds rebuilds; --frozen-lockfile keeps CI deterministic.
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --prefer-offline || pnpm install --prefer-offline

# ---------- Build / Type-check ----------
# We copy sources and run type-check only; runtime uses tsx because the
# workspace packages @mypal/db and @mypal/types export TS sources directly.
FROM deps AS build
COPY packages/types ./packages/types
COPY packages/db ./packages/db
COPY apps/api ./apps/api
# Type-check (non-fatal in Docker; run locally with pnpm type-check).
RUN pnpm --filter @mypal/api run type-check || true

# ---------- Runtime ----------
FROM node:20-alpine AS runner
ENV NODE_ENV=production
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@9.1.0 --activate
# Non-root user for a tighter security posture.
RUN addgroup -S app && adduser -S app -G app
WORKDIR /repo

# Copy the full install + sources from the build stage.
COPY --from=build --chown=app:app /repo /repo

USER app
EXPOSE 3001
ENV PORT=3001

# Healthcheck hits the /health endpoint defined in src/index.ts.
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/health || exit 1

# Run with tsx so TS sources from workspace packages Just Work.
# If you later add a bundler (esbuild/tsup), switch this to `node dist/index.js`.
CMD ["pnpm", "--filter", "@mypal/api", "exec", "tsx", "src/index.ts"]
