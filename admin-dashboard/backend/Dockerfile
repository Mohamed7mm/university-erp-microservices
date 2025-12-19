FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

ENV PORT=5003
EXPOSE 5003

CMD ["npm", "start"]
