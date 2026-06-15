# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

# build tools required so better-sqlite3 can compile its native binding
# if no prebuilt binary matches the target platform
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["node", "dist/index.js"]
