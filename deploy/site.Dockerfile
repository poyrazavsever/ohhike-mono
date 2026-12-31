# syntax=docker/dockerfile:1.7

FROM node:22-bookworm-slim AS build

ARG VITE_LANDING_SITE_URL=
ARG VITE_APP_URL=
ARG VITE_APP_SITE_URL=

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
ENV VITE_LANDING_SITE_URL=$VITE_LANDING_SITE_URL
ENV VITE_APP_URL=$VITE_APP_URL
ENV VITE_APP_SITE_URL=$VITE_APP_SITE_URL

RUN corepack enable
WORKDIR /workspace

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY src-website/apps/site/package.json src-website/apps/site/package.json
COPY src-mobile/packages/design-tokens/package.json src-mobile/packages/design-tokens/package.json
COPY src-mobile/packages/ui/package.json src-mobile/packages/ui/package.json
COPY tooling/typescript tooling/typescript

RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --filter @ohhike/landing... --frozen-lockfile

COPY src-website/apps/site src-website/apps/site
COPY src-mobile/packages/design-tokens src-mobile/packages/design-tokens
COPY src-mobile/packages/ui src-mobile/packages/ui

RUN pnpm --filter @ohhike/landing build

FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

ARG VERSION=dev

LABEL org.opencontainers.image.title="Ohhike Landing" \
      org.opencontainers.image.description="Ohhike product site" \
      org.opencontainers.image.source="https://github.com/poyrazavsever/ohhike-mono" \
      org.opencontainers.image.version=$VERSION

COPY deploy/site.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/src-website/apps/site/dist /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=6 \
  CMD ["wget", "--quiet", "--tries=1", "--spider", "http://127.0.0.1:8080/healthz"]
