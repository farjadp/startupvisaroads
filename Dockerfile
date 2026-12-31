FROM node:20-alpine AS base

FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

FROM base AS builder
RUN apk add --no-cache openssl
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Use production schema (postgresql) for build
RUN cp prisma/schema.production.prisma prisma/schema.prisma
RUN npx prisma generate

ENV NEXT_TELEMETRY_DISABLED=1
# Public site origin baked into statically-generated pages (canonical/OG/sitemap).
# Override at build: docker build --build-arg NEXT_PUBLIC_SITE_URL=https://yourdomain.com
# (On Cloud Run you can ALSO set a SITE_URL runtime env var to fix dynamic routes
#  such as sitemap.xml and article canonicals without rebuilding.)
ARG NEXT_PUBLIC_SITE_URL=https://visaroads.com
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# GA4 measurement ID (public, baked into the client bundle): the "VisaRoads"
# property. Empty = no tag.
# Website v2 (Silk Road). Set to 0 to roll back to the v1 design.
ARG NEXT_PUBLIC_SITE_V2=1
ENV NEXT_PUBLIC_SITE_V2=$NEXT_PUBLIC_SITE_V2
# Website v2 for other languages, comma-separated (e.g. "en"). Empty = those
# languages keep the v1 design. Baked into the bundle at build time: switching
# a language on or off is a one-line change here and a new build
# (docs/i18n/en-switch-on.md).
ARG NEXT_PUBLIC_SITE_V2_LOCALES=en,ru
ENV NEXT_PUBLIC_SITE_V2_LOCALES=$NEXT_PUBLIC_SITE_V2_LOCALES

ARG NEXT_PUBLIC_GA_ID=G-SZ34QLY2ZV
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
# OpenAI Ads pixel id (public; also read server-side by the Conversions API).
ARG NEXT_PUBLIC_OPENAI_PIXEL_ID=CNvC3s4VfqPbmcicTxeQ9q
ENV NEXT_PUBLIC_OPENAI_PIXEL_ID=$NEXT_PUBLIC_OPENAI_PIXEL_ID

# Optional: attributes App Store installs from the article app card.
ARG NEXT_PUBLIC_APP_STORE_PROVIDER_TOKEN=
ENV NEXT_PUBLIC_APP_STORE_PROVIDER_TOKEN=$NEXT_PUBLIC_APP_STORE_PROVIDER_TOKEN
# Build with a placeholder DATABASE_URL so Next.js doesn't fail at build time
ENV DATABASE_URL="postgresql://placeholder:placeholder@localhost/placeholder"
RUN npm run build

FROM base AS runner
RUN apk add --no-cache openssl
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
# Code-drawn article covers (lib/cover-art): fonts, flags and the mark.
# Pango finds the fonts through this fontconfig file.
COPY --from=builder --chown=nextjs:nodejs /app/assets ./assets
ENV FONTCONFIG_FILE=/app/assets/covers/fonts.conf
COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./package.json

RUN mkdir .next
RUN chown nextjs:nodejs .next

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 8080
ENV PORT=8080
ENV HOSTNAME="0.0.0.0"

# Migrations run in the entrypoint, where a database at its connection
# ceiling can no longer keep the server from listening on $PORT.
COPY --chown=nextjs:nodejs docker-entrypoint.sh ./docker-entrypoint.sh

CMD ["./docker-entrypoint.sh"]
