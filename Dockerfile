FROM ghcr.io/pnpm/pnpm:latest
RUN pnpm runtime set node lts -g
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm ci --prod
COPY . .
USER nobody
# EXPOSE 1337
CMD [ "node", "index.js" ]
