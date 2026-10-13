FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG NEXT_PUBLIC_AUTH_API_URL
ARG NEXT_PUBLIC_TIMELINE_API_URL
ARG NEXT_PUBLIC_TRUSTED_REDIRECT_DOMAIN
ENV NEXT_PUBLIC_AUTH_API_URL=$NEXT_PUBLIC_AUTH_API_URL \
    NEXT_PUBLIC_TIMELINE_API_URL=$NEXT_PUBLIC_TIMELINE_API_URL \
    NEXT_PUBLIC_TRUSTED_REDIRECT_DOMAIN=$NEXT_PUBLIC_TRUSTED_REDIRECT_DOMAIN
RUN pnpm build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html
EXPOSE 80
