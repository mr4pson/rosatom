# ---------- build stage ----------
# ng-openapi is pure Node (no JRE needed) and generates from the committed
# openapi.json, so codegen works offline during the image build.
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# 1) generate the typed API client from the committed openapi.json
# 2) production build
RUN npm run generate:api && npm run build

# ---------- runtime stage ----------
FROM nginx:1.27-alpine AS runtime

# Angular 19 outputs a browser/ subfolder under the app name.
COPY --from=build /app/dist/rosatom-test-ng/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
