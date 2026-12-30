FROM node:22-alpine
WORKDIR /app/mcp-server
COPY mcp-server/package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-fund --no-audit
COPY mcp-server/server.js mcp-server/test.js ./
COPY src/components/ /app/src/components/
COPY src/pages/componentLibrary/catalog.js /app/src/pages/componentLibrary/
COPY src/pages/componentLibrary/entries/ /app/src/pages/componentLibrary/entries/
COPY docs/ /app/docs/
USER node
RUN npm test
ENV MCP_HOST=0.0.0.0 PORT=8787 NODE_ENV=production
CMD ["node","server.js"]
