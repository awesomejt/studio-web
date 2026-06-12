# Build context: studio/ (parent of studio-web/)
#   docker compose up --build  (umbrella compose from studio/)
#
# ui-core is a local file: pin in package.json. The build copies the source
# into /studio-shared/typescript/ui-core so npm install can resolve it from /app.

# Build stage
FROM node:24-alpine AS build
WORKDIR /app

# ui-core local path dep first — resolves file:../studio-shared/typescript/ui-core from /app
COPY studio-shared/typescript/ui-core /studio-shared/typescript/ui-core

COPY studio-web/package*.json ./
RUN npm install

COPY studio-web/ .
RUN npm run build

# Serve stage
FROM nginx:alpine AS serve
COPY --from=build /app/dist /usr/share/nginx/html
COPY studio-web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
