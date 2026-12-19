FROM node:24-bookworm-slim
WORKDIR /opt/bridge
COPY bridge/package.json bridge/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY LICENSE NOTICE ./
COPY bridge/src/ ./src/
USER node
CMD ["node", "src/index.js"]
