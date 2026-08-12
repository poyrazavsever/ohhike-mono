# syntax=docker/dockerfile:1.7

FROM node:22-bookworm-slim AS build

ARG VITE_LANDING_SITE_URL=
ARG VITE_APP_URL=
ARG VITE_APP_SITE_URL=
ARG VITE_REPOSITORY_URL=https://github.com/poyrazavsever/ohhike-mono

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV VITE_LANDING_SITE_URL=$VITE_LANDING_SITE_URL
ENV VITE_APP_URL=$VITE_APP_URL
ENV VITE_APP_SITE_URL=$VITE_APP_SITE_URL
ENV VITE_REPOSITORY_URL=$VITE_REPOSITORY_URL

RUN corepack enable
WORKDIR /workspace

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/landing/package.json apps/landing/package.json
COPY packages/design-tokens/package.json packages/design-tokens/package.json
COPY packages/ui/package.json packages/ui/package.json
COPY tooling/typescript tooling/typescript

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --filter @ohhike/landing... --frozen-lockfile

COPY apps/landing apps/landing
COPY packages/design-tokens packages/design-tokens
COPY packages/ui packages/ui

RUN pnpm --filter @ohhike/landing build

FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

ARG VERSION=dev

LABEL org.opencontainers.image.title="Ohhike Landing" \
      org.opencontainers.image.description="Ohhike product and self-hosting landing page" \
      org.opencontainers.image.source="https://github.com/poyrazavsever/ohhike-mono" \
      org.opencontainers.image.version=$VERSION

COPY docker/landing.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/apps/landing/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=6 \
  CMD ["wget", "--quiet", "--tries=1", "--spider", "http://127.0.0.1:8080/healthz"]
