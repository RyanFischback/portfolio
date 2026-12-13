FROM node:22-alpine
WORKDIR /app
COPY public public
COPY scripts scripts
COPY package.json .
ENV HOST=0.0.0.0
USER node
EXPOSE 3000
CMD ["npm","start"]
