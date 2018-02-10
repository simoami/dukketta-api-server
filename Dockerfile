FROM node:6.10.0-alpine

# Global NPM dependencies
RUN npm install pm2 -g && npm cache clean

# Prepare workspace
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app

ARG NODE_ENV
ENV NODE_ENV ${NODE_ENV:-production}
ARG HOST
ENV HOST ${HOST:-0.0.0.0}
ARG PORT
ENV PORT ${PORT:-3000}

# Downstream dependency install
COPY package.json /usr/src/app/
RUN npm install --only=prod
RUN if [ "$NODE_ENV" != "production" ]; then npm install --only=dev; fi
RUN npm cache clean

COPY . /usr/src/app
RUN chown -R node:node /usr/src/app/
USER node

CMD ["sh", "-c", "pm2-docker start --auto-exit --env $NODE_ENV process.yml"]
