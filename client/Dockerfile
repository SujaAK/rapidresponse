# ── Build stage ──
# Builds the React app. Build context is the REPO ROOT (set in
# docker-compose.yml) so this stage can also pick up the Nginx config from
# infra/ in the stage below — a single self-contained image instead of
# relying on host volume mounts for the build output and config.
FROM node:20-alpine AS build

WORKDIR /app

COPY client/package*.json ./
RUN npm ci

COPY client/ .
RUN npm run build

# ── Serve stage ──
# Nginx now serves a baked-in build and ships with its own load-balancer
# config — no more "run npm run build manually before docker compose up".
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY infra/nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
