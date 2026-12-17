# BipBip

Prototype local en français. Six lieux lyonnais, tarifs fictifs, coordonnées indicatives. Aucune reprise du site historique. Ne pas utiliser une base de production, le démarrage initialise le schéma et les exemples.

## Démonstration USB

Avec Docker actif, branche un seul téléphone Android déverrouillé et autorise le débogage USB. Dans le dossier BipBip, lance `./demo.sh`. Le script vérifie les lieux, configure le tunnel USB et ouvre le lanceur ou le navigateur. Prévoir Internet pour la carte.

Garde le terminal du serveur ouvert. Après une reconnexion USB, relance la commande dans un second terminal. Sans téléphone, ouvre http://127.0.0.1:3110 sur le PC. Ctrl+C dans le terminal du serveur arrête le web et l’API. PostgreSQL reste disponible.

## Démarrer

Node 24, npm et Docker. Dans ce dossier :

```sh
npm ci
npm run db
npm run dev
```

Attendre la disponibilité de PostgreSQL avant de lancer dev (docker exec bipbip-demo pg_isready -U postgres). Si Docker Compose est disponible, docker compose up -d --wait remplace npm run db. Ne pas lancer les deux. Identifiants de démo uniquement. Arrêt avec Ctrl+C puis docker stop bipbip-demo pour le mode direct.

Ouvrir http://localhost:3110. Next.js transmet /api à NestJS sur 127.0.0.1:3111. PostgreSQL/PostGIS écoute sur 127.0.0.1:55439. Les favoris sont propres au navigateur. Les tuiles OpenStreetMap requièrent Internet.

## Modérer

Après « Proposer un lieu », contrôler les champs et les coordonnées depuis un second terminal. La publication devient visible au rechargement.

```sh
npm run moderate
npm run moderate -- publish 7
```

Remplacer 7 par l'identifiant vérifié. La modération est réservée à l'opérateur local. Pour le contrat, prévoir administration authentifiée, protection contre les abus, migrations versionnées, séparation lieux/offres, import Apidae et données historiques, audit d'accessibilité, itinéraires adaptés, hébergement et sauvegardes.

## Vérifier

npm run build compile API et web. Avec le serveur de développement actif, lancer npx playwright install chromium puis npm test. Les captures sont dans /tmp/bip1366.png et /tmp/bip390.png.

## Android

Ouvrir android dans Android Studio ou exporter ANDROID_HOME vers le SDK (plateforme 36). L'APK de test ouvre le navigateur du téléphone, sans WebView. Avec le serveur actif et un appareil de test autorisé en USB :

```sh
android/gradlew -p android assembleDebug
adb reverse tcp:3110 tcp:3110
adb install -r android/build/outputs/apk/debug/BipBip-debug.apk
```

Toucher BipBip. Refaire adb reverse après déconnexion. Pour un essai à distance ajouter -PsiteUrl=https://demo.example.org au build en remplaçant le domaine. Une release exige une URL HTTPS. Identifiant provisoire, signature de diffusion et distribution à définir.

## Photos de travail

Images Wikimedia Commons converties en WebP. Vérifier auteurs, licences et mentions avant diffusion ou remplacer par les photos autorisées du client.

1. <https://commons.wikimedia.org/wiki/File:Lyon_-_Musée_des_Confluences_(49525806051).jpg>
2. <https://commons.wikimedia.org/wiki/File:Parc_de_la_Tête_d'Or_Vue_sur_le_lac7.jpg>
3. <https://commons.wikimedia.org/wiki/File:Church_of_Notre_Dame_de_Fourviere_-_Lyon,_France_-_panoramio.jpg>
4. <https://commons.wikimedia.org/wiki/File:MBA_Lyon_facade_jour.jpg>
5. <https://commons.wikimedia.org/wiki/File:Lyon_-_Lugdunum_-_Théatre_Romain.jpg>
6. <https://commons.wikimedia.org/wiki/File:Place_de_la_Comédie_(Lyon,_2025).jpg>
