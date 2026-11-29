FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
# Uses the lockfile when it exists (commit package-lock.json!), otherwise installs fresh.
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY . .
# VITE_API_URL stays empty: the browser calls /api on the same origin, nginx proxies it.
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
