FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --ignore-scripts || true
COPY . .
EXPOSE 3000
CMD ["node", "src/server.js"]
