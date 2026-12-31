# syntax=docker/dockerfile:1.7

FROM node:22-bookworm-slim AS build

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN corepack enable
RUN apt-get update \
    && apt-get install --yes --no-install-recommends g++ make python3 \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY src-backend/package.json src-backend/package.json
COPY src-mobile/packages/contracts/package.json src-mobile/packages/contracts/package.json
COPY tooling/typescript tooling/typescript

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --filter @ohhike/api... --frozen-lockfile

COPY src-backend src-backend
COPY src-mobile/packages/contracts src-mobile/packages/contracts

RUN pnpm --filter @ohhike/api build \
    && pnpm --filter @ohhike/api deploy --prod --legacy /output/api \
    && cp -R src-backend/dist src-backend/drizzle src-backend/catalog /output/api/

FROM node:22-bookworm-slim AS runtime

ARG VERSION=dev

LABEL org.opencontainers.image.title="Ohhike API" \
      org.opencontainers.image.description="Ohhike API and SQLite data service" \
      org.opencontainers.image.source="https://github.com/poyrazavsever/ohhike-mono" \
      org.opencontainers.image.version=$VERSION

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3001
ENV DATABASE_PATH=/data/ohhike.sqlite

RUN groupadd --system --gid 10001 ohhike \
    && useradd --system --uid 10001 --gid ohhike --home-dir /app --shell /usr/sbin/nologin ohhike \
    && mkdir -p /app /data \
    && chown -R ohhike:ohhike /app /data

WORKDIR /app
COPY --from=build --chown=ohhike:ohhike /output/api ./

USER ohhike
EXPOSE 3001

HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=6 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3001/api/v1/system/ready').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]

CMD ["node", "dist/server.js"]
