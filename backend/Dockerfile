FROM node:23-alpine

USER node

WORKDIR /app
COPY package.json ./
RUN npm config set loglevel verbose
RUN npm install

COPY --chown=node:node . /app

CMD ["npm","run", "dev"]

