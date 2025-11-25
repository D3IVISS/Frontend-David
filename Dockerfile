# Etapa 1: Construcción
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Etapa 2: Servidor con 'serve'
FROM node:20-alpine

WORKDIR /app

# Instalar 'serve' globalmente
RUN npm install -g serve

# Copiar archivos construidos
COPY --from=build /app/dist .

# Exponer el puerto que usará 'serve'
EXPOSE 3000

# Comando para servir la app
CMD ["serve", "-s", ".", "-l", "3000"]