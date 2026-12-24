# La Dernière Braise sur le serveur CEEP3 : les fichiers du jeu servis tels quels (aucune construction).
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY index.html style.css manifest.webmanifest sw.js icon-192.png icon-512.png la-derniere-braise.apk /srv/
COPY js /srv/js
COPY vendor /srv/vendor
COPY modeles /srv/modeles
EXPOSE 8080
