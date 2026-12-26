# Опциональный способ публикации на своём сервере
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
