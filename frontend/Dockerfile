# Stage 1: Build static SPA bundle with Vite
FROM node:24-alpine AS builder
WORKDIR /app

ARG VITE_API_URL=/api/v1
ENV VITE_API_URL=$VITE_API_URL

COPY package*.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# Stage 2: Serve static build + reverse proxy + Certbot SSL auto-detect via Nginx
FROM nginx:1.27-alpine AS runner
RUN mkdir -p /etc/nginx/snippets /etc/nginx/templates-ssl /var/www/certbot

COPY nginx/app-locations.conf /etc/nginx/snippets/app-locations.conf
COPY nginx/http-only.conf /etc/nginx/templates-ssl/http-only.conf
COPY nginx/https-enabled.conf.template /etc/nginx/templates-ssl/https-enabled.conf.template
COPY nginx/40-ssl-config.sh /docker-entrypoint.d/40-ssl-config.sh
RUN chmod +x /docker-entrypoint.d/40-ssl-config.sh

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]
