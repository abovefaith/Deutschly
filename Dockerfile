# --- Build the Ionic/Angular web app ---
FROM node:24-alpine AS web
WORKDIR /app
COPY package.json package-lock.json ./
# --ignore-scripts skips the root postinstall (the API is installed in the next stage)
RUN npm ci --ignore-scripts
COPY angular.json tsconfig.json tsconfig.app.json ionic.config.json .browserslistrc ./
COPY src ./src
RUN npx ng build

# --- API + static web app in one small image ---
FROM node:24-alpine
ENV NODE_ENV=production \
    PORT=3000 \
    DATABASE_PATH=/data/deutschly.db \
    WEB_DIR=/app/www
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/src ./src
COPY --from=web /app/www /app/www
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/api/health || exit 1
CMD ["node", "--disable-warning=ExperimentalWarning", "src/index.ts"]
