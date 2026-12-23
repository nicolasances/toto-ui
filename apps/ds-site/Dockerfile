# Builds the ds-site into a small image that runs Next's standalone server.
# Build it from the REPO ROOT, because the site uses the workspace versions of toto-design and toto-react:
#   docker build -f apps/ds-site/Dockerfile .
# See docs/06-docs-site.md ("Hosting").

FROM node:22-alpine AS build

WORKDIR /app

# Manifests first, so the dependency layer is cached until a package.json or the lockfile changes
COPY package.json package-lock.json ./
COPY apps/ds-site/package.json apps/ds-site/
COPY packages/toto-design/package.json packages/toto-design/
COPY packages/toto-design-audit/package.json packages/toto-design-audit/
COPY packages/toto-react/package.json packages/toto-react/
COPY templates/next-app/package.json templates/next-app/
RUN npm ci

COPY . .

# The site imports the built toto-design and toto-react: build them first
RUN npm run build --workspace toto-design \
    && npm run build --workspace toto-react \
    && npm run build --workspace ds-site

FROM node:22-alpine AS production

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=8080

WORKDIR /app

# In a monorepo, the standalone output keeps the workspace layout: the entry point is apps/ds-site/server.js
COPY --from=build --chown=node:node /app/apps/ds-site/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/ds-site/.next/static ./apps/ds-site/.next/static
COPY --from=build --chown=node:node /app/apps/ds-site/public ./apps/ds-site/public

USER node

EXPOSE 8080

CMD ["node", "apps/ds-site/server.js"]
