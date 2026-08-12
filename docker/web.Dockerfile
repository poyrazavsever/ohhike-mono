# syntax=docker/dockerfile:1.7

FROM node:22-bookworm-slim AS build

ARG VITE_API_BASE_URL=/api/v1
ARG VITE_AUTH_BASE_URL=

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_AUTH_BASE_URL=$VITE_AUTH_BASE_URL

RUN apt-get update \
  && apt-get install --yes --no-install-recommends g++ make python3 \
  && rm -rf /var/lib/apt/lists/*

RUN corepack enable
WORKDIR /workspace

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/web/package.json apps/web/package.json
COPY packages/contracts/package.json packages/contracts/package.json
COPY packages/design-tokens/package.json packages/design-tokens/package.json
COPY packages/ui/package.json packages/ui/package.json
COPY tooling/typescript tooling/typescript

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --filter @ohhike/web... --frozen-lockfile

COPY apps/web apps/web
COPY packages/contracts packages/contracts
COPY packages/design-tokens packages/design-tokens
COPY packages/ui packages/ui
COPY assets/logo/logoWtext-web.png assets/logo/logoWtext-web.png
COPY assets/logo/logoWtextWhite-web.png assets/logo/logoWtextWhite-web.png
COPY assets/maskotlar/elleIsaretEtme-web.png assets/maskotlar/elleIsaretEtme-web.png

RUN pnpm --filter @ohhike/web build

FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

ARG VERSION=dev

LABEL org.opencontainers.image.title="Ohhike Web" \
      org.opencontainers.image.description="Ohhike web app and same-origin API gateway" \
      org.opencontainers.image.source="https://github.com/poyrazavsever/ohhike-mono" \
      org.opencontainers.image.version=$VERSION

COPY docker/web.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/web/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=6 \
  CMD ["wget", "--quiet", "--tries=1", "--spider", "http://127.0.0.1:8080/healthz"]
