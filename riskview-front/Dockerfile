FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install

ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=https://localhost/api

COPY src/ ./src/
COPY public/ ./public/

COPY next.config.ts ./
COPY next-env.d.ts ./
COPY postcss.config.mjs ./
COPY tailwind.config.ts ./
COPY tsconfig.json ./

RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]