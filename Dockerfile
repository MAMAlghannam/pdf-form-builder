FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src/server.js ./
COPY --from=builder /app/src/public/index.html ./public/

USER node
EXPOSE 3000
CMD ["node", "server.js"]
