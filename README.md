# Outils Malins

Trois mini-outils web gratuits, conçus pour fonctionner sans compte, serveur applicatif ni base de données.

## Les outils

- **Créateur de CV** — aperçu en direct, impression ou enregistrement en PDF via la fonction d’impression du navigateur.
- **Nettoyeur de métadonnées d’image** — réexporte localement les fichiers JPEG, PNG et WebP pour retirer les métadonnées EXIF courantes, notamment les données GPS.
- **Décodeur de permissions** — guide consultable sur les autorisations courantes d’iOS, Android et du Web.

## Vie privée

Le CV n’est pas enregistré par le site. Les images sont décodées puis réexportées dans le navigateur : elles ne sont pas téléversées. Le site ne contient ni analytique, ni cookies, ni appels à une API. L’impression ou le téléchargement final est déclenché par la personne qui utilise l’outil.

Le réencodage retire les métadonnées EXIF courantes, mais ne constitue pas une garantie forensique que chaque format et logiciel supprimera toute métadonnée imaginable. Il modifie également le fichier image; conservez l’original si vous en avez besoin.

Le décodeur fournit des explications générales. Les permissions exactes et leur portée dépendent du système d’exploitation, de sa version, de l’appareil et de l’application. Consultez la documentation du fabricant pour prendre une décision concernant une application précise.

Références : [Apple — Contrôler l’accès des apps aux informations](https://support.apple.com/guide/iphone/control-access-to-information-in-apps-iph251e92810/ios) · [Aide Android — Modifier les autorisations des applications](https://support.google.com/android/answer/9431959?hl=fr).

## Utilisation et hébergement

Ouvrir `index.html` dans un navigateur moderne ou publier le dossier à la racine d’un site statique tel que GitHub Pages. Aucun processus de compilation n’est requis.

## Transparence

**Projet vibe codé avec l’aide de ChatGPT.** Le concept, l’orientation et la validation finale appartiennent à la personne qui maintient le projet. Les contenus et conseils sont à relire et à améliorer.

## Licence

Code sous licence MIT. Voir [`LICENSE`](LICENSE).
