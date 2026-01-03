# -------- BASE IMAGE --------
FROM node:20-alpine

# -------- WORKDIR --------
WORKDIR /app

# -------- DEPENDENCIES --------
COPY package*.json ./
RUN npm install --production

# -------- SOURCE CODE --------
COPY . .

# -------- ENV --------
ENV NODE_ENV=production
ENV PORT=5000

# -------- EXPOSE --------
EXPOSE 5000

# -------- START --------
CMD ["node", "server.js"]
