# ==============================================================================
# STAGE 1: Build de l'application
# ==============================================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Installation des dépendances (mise en cache des couches package.json)
COPY package*.json ./
RUN npm ci

# Copie du reste du code source et build
COPY . .
RUN npm run build

# ==============================================================================
# STAGE 2: Exécution en production (Image légère)
# ==============================================================================
FROM node:20-alpine AS runner

WORKDIR /app

# Définition de l'environnement de production
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Copie des fichiers compilés nécessaires depuis le builder
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000

# Commande de démarrage du serveur Next.js de production
CMD ["npm", "start"]
