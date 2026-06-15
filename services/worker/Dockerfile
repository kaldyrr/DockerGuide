FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

RUN addgroup -S app && adduser -S app -G app
USER app

CMD ["node", "src/worker.js"]

