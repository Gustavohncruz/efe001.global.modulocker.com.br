FROM node:iron-alpine3.21 AS appbuild

RUN apk add --no-cache libc6-compat
WORKDIR /usr/app

ARG ENVIRONMENT
ARG BASE_URL

COPY . .
RUN yarn --frozen-lockfile
RUN yarn build

FROM nginx:1.23.1-alpine

# Entra como template: o entrypoint da imagem roda `envsubst` sobre
# /etc/nginx/templates/*.template e escreve o resultado em /etc/nginx/conf.d/.
# É assim que os upstreams do NOC mudam por ambiente sem rebuild da imagem.
COPY ./nginx-custom.conf.template /etc/nginx/templates/default.conf.template

COPY --from=appbuild /usr/app/dist /usr/share/nginx/html

EXPOSE 80

# Sem ENTRYPOINT próprio: o da imagem (/docker-entrypoint.sh) é quem processa os
# templates antes de subir o nginx. Declará-lo aqui pularia essa etapa.
CMD ["nginx", "-g", "daemon off;"]
