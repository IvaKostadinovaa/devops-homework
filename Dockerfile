#multi-stage build
#stage 1
FROM node:24-alpine AS build
WORKDIR /app
COPY app/package*.json ./
RUN npm ci --omit=dev

#stage 2
#alpine image
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY app/ ./

#non-root user
USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1

CMD ["node", "server.js"]
