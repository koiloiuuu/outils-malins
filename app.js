const tabs = [...document.querySelectorAll('.tool-tab')];
const panels = [...document.querySelectorAll('.tool-panel')];
tabs.forEach(tab => tab.addEventListener('click', () => {
  tabs.forEach(item => { const active = item === tab; item.classList.toggle('is-active', active); item.setAttribute('aria-selected', String(active)); });
  panels.forEach(panel => { const active = panel.id === tab.dataset.panel.replace(/^/, 'panel-'); panel.classList.toggle('is-visible', active); panel.hidden = !active; });
}));

const cvForm = document.querySelector('#cv-form');
const cvText = (selector, value, fallback) => { const node = document.querySelector(`[data-cv="${selector}"]`); node.textContent = value.trim() || fallback; node.classList.toggle('cv-empty', !value.trim()); };
const lineSection = (selector, value, fallback) => {
  const container = document.querySelector(`[data-cv="${selector}"]`);
  container.replaceChildren();
  const lines = value.split('\n').map(line => line.trim()).filter(Boolean);
  if (!lines.length) { const empty = document.createElement('p'); empty.className = 'cv-empty'; empty.textContent = fallback; container.append(empty); return; }
  for (const line of lines) { const item = document.createElement('p'); item.className = 'cv-line'; item.textContent = line; container.append(item); }
};
function renderCv() {
  const data = Object.fromEntries(new FormData(cvForm).entries());
  cvText('name', data.name, 'Votre prénom et nom'); cvText('title', data.title, 'Intitulé du poste recherché');
  cvText('email', data.email, 'votre@email.fr'); cvText('phone', data.phone, 'Téléphone'); cvText('location', data.location, 'Ville');
  cvText('summary', data.summary, 'Votre présentation apparaîtra ici.'); lineSection('experience', data.experience, 'Vos expériences apparaîtront ici.');
  lineSection('education', data.education, 'Vos formations apparaîtront ici.');
  const skills = document.querySelector('[data-cv="skills"]'); skills.replaceChildren();
  const values = data.skills.split(',').map(value => value.trim()).filter(Boolean);
  if (!values.length) { const empty = document.createElement('span'); empty.className = 'cv-empty'; empty.textContent = 'Vos compétences apparaîtront ici.'; skills.append(empty); }
  else values.forEach(value => { const badge = document.createElement('span'); badge.textContent = value; skills.append(badge); });
}
cvForm.addEventListener('input', renderCv); cvForm.addEventListener('reset', () => requestAnimationFrame(renderCv));
document.querySelector('#print-cv').addEventListener('click', () => { renderCv(); window.print(); });

const fileInput = document.querySelector('#image-file'); const imageResult = document.querySelector('#image-result');
const dropZone = document.querySelector('#drop-zone'); let imageUrl = '';
function clearImage() { fileInput.value = ''; imageResult.hidden = true; dropZone.hidden = false; if (imageUrl) URL.revokeObjectURL(imageUrl); imageUrl = ''; }
function formatBytes(bytes) { return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} Ko` : `${(bytes / 1024 / 1024).toFixed(1)} Mo`; }
async function cleanImage(file) {
  const status = document.querySelector('#image-status');
  if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type)) { status.textContent = 'Choisissez une image JPEG, PNG ou WebP.'; imageResult.hidden = false; return; }
  if (file.size > 20 * 1024 * 1024) { status.textContent = 'Cette image dépasse la limite de 20 Mo.'; imageResult.hidden = false; return; }
  status.textContent = 'Nettoyage en cours dans le navigateur…'; imageResult.hidden = false; dropZone.hidden = true;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
    const context = canvas.getContext('2d', { alpha: file.type !== 'image/jpeg' });
    if (!context) throw new Error('Canvas indisponible');
    if (file.type === 'image/jpeg') { context.fillStyle = '#fff'; context.fillRect(0,0,canvas.width,canvas.height); }
    context.drawImage(bitmap, 0, 0); bitmap.close();
    const blob = await new Promise((resolve, reject) => canvas.toBlob(output => output ? resolve(output) : reject(new Error('Export impossible')), file.type, .94));
    const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.slice('image/'.length);
    imageUrl = URL.createObjectURL(blob);
    const preview = document.querySelector('#image-preview'); preview.src = imageUrl;
    document.querySelector('#image-info').textContent = `${canvas.width} × ${canvas.height} px · ${formatBytes(blob.size)} (original : ${formatBytes(file.size)})`;
    const download = document.querySelector('#download-image'); download.href = imageUrl; download.download = `${file.name.replace(/\.[^.]+$/, '')}-sans-metadonnees.${extension}`;
    status.textContent = 'Image réexportée. Les métadonnées EXIF courantes ne sont pas recopiées.';
  } catch (error) {
    status.textContent = 'Cette image n’a pas pu être réexportée dans ce navigateur. Essayez un fichier JPEG, PNG ou WebP standard.';
    dropZone.hidden = false;
  }
}
fileInput.addEventListener('change', () => cleanImage(fileInput.files?.[0]));
document.querySelector('#clear-image').addEventListener('click', clearImage);
dropZone.addEventListener('dragover', event => { event.preventDefault(); dropZone.classList.add('is-dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-dragover'));
dropZone.addEventListener('drop', event => { event.preventDefault(); dropZone.classList.remove('is-dragover'); const file = event.dataTransfer.files?.[0]; if (file) cleanImage(file); });

const permissions = [
  {name:'Localisation',category:'POSITION',icon:'⌖',platform:'iOS · Android · Web',what:'Autorise l’application à connaître une position estimée ou précise de l’appareil. Selon le système, l’accès peut être limité à l’usage de l’app ou autorisé en arrière-plan.',why:'Utile pour une carte, la météo locale, un itinéraire ou le suivi d’une livraison.',check:'Une appli de lampe torche ou de notes a rarement besoin de votre position. Choisissez « pendant l’utilisation » ou une position approximative si cela suffit.'},
  {name:'Caméra',category:'IMAGE ET SON',icon:'▣',platform:'iOS · Android · Web',what:'Permet de prendre des photos ou vidéos, ou de lire un code avec la caméra. Certains systèmes affichent un indicateur quand elle est utilisée.',why:'Cohérent pour un appel vidéo, un appareil photo, un scanner de documents ou de QR code.',check:'Un jeu ou une calculatrice n’en a généralement pas besoin. Refusez si la fonction de l’appli ne l’explique pas.'},
  {name:'Microphone',category:'IMAGE ET SON',icon:'♬',platform:'iOS · Android · Web',what:'Permet de capter le son autour de l’appareil pendant que l’application l’utilise.',why:'Utile pour un appel, un mémo vocal, une dictée ou une recherche vocale.',check:'Accordez-le au moment d’utiliser la fonction. Vérifiez les indicateurs système si le micro semble actif sans raison.'},
  {name:'Photos et vidéos',category:'FICHIERS',icon:'▧',platform:'iOS · Android',what:'Permet à l’application de consulter, sélectionner ou modifier des images. Les systèmes récents permettent souvent de ne partager que les photos choisies.',why:'Normal pour un éditeur photo, un réseau social ou une appli qui joint des images.',check:'Préférez la sélection de photos spécifiques quand elle est proposée, au lieu d’un accès complet à toute la photothèque.'},
  {name:'Fichiers et stockage',category:'FICHIERS',icon:'▤',platform:'Android · Certaines applis',what:'Permet de lire ou enregistrer certains fichiers. L’étendue de l’accès dépend de la version du système et du sélecteur utilisé.',why:'Peut servir à ouvrir un document, sauvegarder un téléchargement ou joindre un fichier.',check:'Une appli qui n’a pas de fonction liée aux fichiers n’a généralement pas besoin d’un accès large au stockage.'},
  {name:'Contacts',category:'INFORMATIONS PERSONNELLES',icon:'♙',platform:'iOS · Android',what:'Permet de lire ou parfois modifier le carnet d’adresses de l’appareil.',why:'Parfois utilisé pour trouver des connaissances dans une messagerie ou remplir un destinataire.',check:'La synchronisation des contacts peut transmettre les coordonnées d’autres personnes. Cherchez une option de saisie manuelle ou de partage limité.'},
  {name:'Notifications',category:'ALERTES',icon:'◉',platform:'iOS · Android · Web',what:'Autorise l’application à afficher des notifications. Le contenu peut être visible sur l’écran verrouillé selon vos réglages.',why:'Pratique pour recevoir un message, un rappel ou une alerte attendue.',check:'Refusez les alertes qui ne vous sont pas utiles et masquez leur contenu sur l’écran verrouillé si nécessaire.'},
  {name:'Bluetooth et appareils à proximité',category:'CONNEXIONS',icon:'ᛒ',platform:'iOS · Android',what:'Peut permettre de détecter ou de communiquer avec des accessoires proches. Les détails et regroupements de permissions varient selon le téléphone.',why:'Utile pour des écouteurs, une montre, une enceinte ou un appareil domotique.',check:'Vérifiez que l’application contrôle bien un accessoire. Désactivez l’accès lorsque vous n’en avez plus besoin.'},
  {name:'Calendrier',category:'INFORMATIONS PERSONNELLES',icon:'▦',platform:'iOS · Android',what:'Permet de consulter ou d’ajouter des événements, selon l’autorisation accordée.',why:'Logique pour un agenda, une appli de réservation ou des rappels de rendez-vous.',check:'Un accès en lecture peut révéler vos habitudes et rendez-vous. Choisissez l’accès minimal proposé.'},
  {name:'Activité physique et mouvements',category:'CAPTEURS',icon:'⌁',platform:'iOS · Android',what:'Peut donner accès à des données de mouvement, de pas ou d’activité détectées par les capteurs ou services de santé.',why:'Utile pour le sport, le comptage de pas, la navigation ou une fonction de santé.',check:'Vérifiez quelles données sont partagées et si une connexion à une plateforme santé est nécessaire.'},
  {name:'Réseau local',category:'CONNEXIONS',icon:'⌘',platform:'iOS · Certaines applis',what:'Permet de découvrir ou communiquer avec des appareils sur le même réseau Wi-Fi, comme une imprimante ou une télévision.',why:'Attendu pour diffuser une vidéo, imprimer ou configurer un appareil connecté.',check:'Une appli qui ne se connecte à aucun appareil domestique n’a probablement pas besoin de cette fonction.'},
  {name:'Presse-papiers',category:'CONTENU COPIÉ',icon:'▣',platform:'iOS · Android · Web',what:'Permet à l’application de lire ou coller le texte et les éléments que vous avez copiés. Certains systèmes affichent une alerte à la lecture.',why:'Nécessaire pour coller volontairement un code, une adresse ou un texte dans l’appli.',check:'Copiez vous-même le contenu au moment de l’utiliser. Évitez de garder des mots de passe ou codes sensibles dans le presse-papiers.'},
  {name:'Suivi entre applications',category:'PUBLICITÉ ET SUIVI',icon:'◎',platform:'iOS',what:'Sur iOS, la demande de suivi concerne l’association de certaines activités entre applis et sites d’autres entreprises à des fins définies par le système.',why:'Certaines applis la demandent pour mesurer la publicité ou relier l’activité entre services.',check:'Vous pouvez refuser le suivi tout en continuant à utiliser de nombreuses applications. Le comportement précis dépend de l’appli et de ses réglages.'},
  {name:'Reconnaissance faciale ou biométrique',category:'IDENTIFICATION',icon:'◉',platform:'iOS · Android',what:'Permet parfois d’utiliser la fonction biométrique du système pour confirmer une action. En général, l’application reçoit le résultat de la vérification plutôt que l’image biométrique brute.',why:'Connexion plus rapide ou confirmation d’un paiement dans l’application.',check:'Utilisez l’invite système connue de votre appareil. Ne saisissez pas votre empreinte ou votre visage dans un écran web inhabituel.'},
  {name:'Appels et historique téléphonique',category:'TÉLÉPHONE',icon:'☏',platform:'Android · Selon appli',what:'Peut permettre de passer des appels, consulter l’état téléphonique ou accéder à des journaux, suivant la permission exacte et la version Android.',why:'Peut être requis pour une appli de téléphone ou une fonction d’identification d’appel.',check:'Demandez-vous pourquoi un jeu ou une appli de shopping aurait besoin de votre historique d’appels.'},
  {name:'SMS',category:'MESSAGES',icon:'▱',platform:'Android · Selon appli',what:'Peut permettre de lire, envoyer ou recevoir des SMS, selon l’autorisation demandée. Les protections varient selon la fonction et le rôle de l’application.',why:'Utile pour une appli de messagerie ou, dans certains cas, remplir un code de confirmation.',check:'Ne donnez pas un accès étendu aux SMS à une appli qui n’en a pas besoin. Vous pouvez souvent saisir le code reçu manuellement.'},
  {name:'Accès en arrière-plan',category:'ACTIVITÉ DE L’APPLI',icon:'◷',platform:'iOS · Android',what:'Permet à certaines tâches de continuer ou de se mettre à jour quand l’appli n’est pas à l’écran. Ce n’est pas toujours une permission unique : les réglages batterie et activité comptent aussi.',why:'Peut être nécessaire pour une sauvegarde, une navigation ou un suivi explicitement demandé.',check:'Désactivez l’actualisation en arrière-plan si les mises à jour permanentes ne sont pas utiles.'},
  {name:'Appareils de santé',category:'SANTÉ',icon:'♡',platform:'iOS · Android',what:'Permet de lire ou d’écrire certaines données de santé dans le service prévu par le système. Les catégories partagées peuvent être réglées séparément.',why:'Utile pour synchroniser une activité sportive ou consulter des données dans une appli santé.',check:'Autorisez uniquement les types de données utiles à la fonction et vérifiez les accès dans l’application santé du téléphone.'}
];

const permissionList = document.querySelector('#permission-list'); const detail = document.querySelector('#permission-detail'); let selectedPermission = permissions[0];
function renderPermissionDetail(item) {
  selectedPermission = item;
  detail.replaceChildren();
  const category = document.createElement('p'); category.className = 'perm-category'; category.textContent = `${item.category} · ${item.platform}`;
  const title = document.createElement('h3'); title.textContent = item.name;
  const whatTitle = document.createElement('h4'); whatTitle.textContent = 'Ce que cela autorise';
  const what = document.createElement('p'); what.textContent = item.what;
  const whyTitle = document.createElement('h4'); whyTitle.textContent = 'Quand cela peut être normal';
  const why = document.createElement('p'); why.textContent = item.why;
  const checkTitle = document.createElement('h4'); checkTitle.textContent = 'Votre réflexe';
  const check = document.createElement('p'); check.className = 'check-box'; check.textContent = item.check;
  detail.append(category,title,whatTitle,what,whyTitle,why,checkTitle,check);
}
function renderPermissionList(filter = '') {
  const query = filter.trim().toLocaleLowerCase('fr-FR');
  const matches = permissions.filter(item => `${item.name} ${item.category} ${item.platform} ${item.what} ${item.why}`.toLocaleLowerCase('fr-FR').includes(query));
  permissionList.replaceChildren();
  if (!matches.length) { const empty = document.createElement('p'); empty.className = 'permission-note'; empty.textContent = 'Aucune permission ne correspond à cette recherche.'; permissionList.append(empty); return; }
  matches.forEach((item, index) => {
    const button = document.createElement('button'); button.className = 'permission-choice'; button.type = 'button'; button.setAttribute('role','option'); button.setAttribute('aria-selected',String(item === selectedPermission));
    const icon = document.createElement('span'); icon.className = 'perm-symbol'; icon.setAttribute('aria-hidden','true'); icon.textContent = item.icon;
    const text = document.createElement('span'); const name = document.createElement('strong'); name.textContent = item.name; const category = document.createElement('small'); category.textContent = item.category; text.append(name,category); button.append(icon,text);
    button.addEventListener('click', () => { renderPermissionDetail(item); renderPermissionList(document.querySelector('#permission-search').value); });
    if (index === 0 && !matches.includes(selectedPermission)) button.setAttribute('aria-selected','true');
    permissionList.append(button);
  });
  if (!matches.includes(selectedPermission)) { selectedPermission = matches[0]; renderPermissionDetail(selectedPermission); }
}
document.querySelector('#permission-search').addEventListener('input', event => renderPermissionList(event.target.value));
renderCv(); renderPermissionDetail(selectedPermission); renderPermissionList();
