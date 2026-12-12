export const LANGUE_PAR_DEFAUT = 'fr';
export const CLE_LANGUE = 'langue';

// Textes de l'interface, regroupés par préfixe (nav, home, salon, etc.).
export const traductions = {
  fr: {
    // Commun
    'common.retourAccueil': "Retour à l'accueil",
    'common.chargement': 'Chargement…',
    'common.copie': 'Copié !',
    'common.erreurServeur': 'Impossible de contacter le serveur.',

    // Navigation
    'nav.accueil': 'Accueil',
    'nav.video': 'Vidéo',
    'nav.support': 'Support',
    'nav.profil': 'Mon profil',
    'nav.mesSalons': 'Mes salons',
    'nav.deconnexion': 'Déconnexion',
    'nav.identifier': "S'identifier",
    'nav.inscrire': "S'inscrire",
    'nav.connecte': 'Connecté',
    'nav.bonjour': 'Bonjour {pseudo}',
    'nav.langueVersAnglais': 'Passer le site en anglais',
    'nav.langueVersFrancais': 'Passer le site en français',

    // Accueil
    'home.sousTitre': 'Regardez des vidéos YouTube simultanément avec vos amis.',
    'home.creerTitre': 'CRÉER UN SALON',
    'home.invitez': 'invitez vos amis',
    'home.nomSalon': 'nom salon',
    'home.placeholderNom': 'Ex: Soirée Minecraft',
    'home.nombrePlaces': 'nombre de places max',
    'home.seConnecter': 'Connecte-toi',
    'home.pourCreerSalon': 'pour créer un salon.',
    'home.creation': 'Création…',
    'home.creerSalon': 'creer salon',
    'home.salonPrefix': 'Salon ',
    'home.salonSuffix': ' créé !',
    'home.codeInvitation': "Code d'invitation",
    'home.copier': 'Copier',
    'home.ouvrirSalon': 'Ouvrir le salon',
    'home.rejoindreTitre': 'REJOINDRE',
    'home.rejoindreSousTitre': "Vous avez un code d'invitation ?",
    'home.erreurNom': 'Le nom du salon doit faire entre 4 et 32 caractères.',
    'home.erreurConnexion': 'Connecte-toi pour créer un salon.',
    'home.erreurCopie': 'Impossible de copier automatiquement. Copie le lien à la main.',

    // Rejoindre un salon
    'rejoindre.codeLabel': 'Code du salon',
    'rejoindre.codePlaceholder': 'Entrez le code ici...',
    'rejoindre.pseudoGenere': 'Votre pseudo invité :',
    'rejoindre.compteInfo': 'Tu rejoins le salon avec ton compte.',
    'rejoindre.connexion': 'Connexion…',
    'rejoindre.rejoindre': 'rejoindre',
    'rejoindre.erreurCode': 'Entre le code du salon.',

    // Connexion
    'login.titre': 'CONNEXION',
    'login.sousTitre': 'Entrez vos identifiants pour continuer',
    'login.pasCompte': "Je n'ai pas encore de compte",
    'login.username': 'Username',
    'login.usernamePlaceholder': 'Votre username',
    'login.motDePasse': 'Mot de passe',
    'login.seConnecter': 'Se connecter',

    // Inscription
    'inscription.titre': 'INSCRIPTION',
    'inscription.sousTitre': 'Entrez vos informations',
    'inscription.dejaCompte': "J'ai déjà un compte",
    'inscription.nomUtilisateur': 'Nom d’utilisateur (unique)',
    'inscription.nomUtilisateurPlaceholder': "Nom d'utilisateur",
    'inscription.pseudo': 'Pseudo',
    'inscription.motDePasse': 'Mot de passe',
    'inscription.confirmation': 'Confirmation du mot de passe',
    'inscription.sInscrire': "S'inscrire",
    'inscription.mdpDifferent': 'Les mots de passe ne correspondent pas.',

    // Support
    'support.titre': 'SUPPORT',
    'support.sousTitre': 'Les réponses aux questions les plus fréquentes.',
    'support.q1': 'Comment créer un salon ?',
    'support.a1': "Connectez-vous à votre compte, puis allez sur la page Accueil ou Mes salons pour créer un nouveau salon. Une fois le nom choisi, un code et un lien d'invitation sont générés automatiquement.",
    'support.q2': 'Comment inviter mes amis ?',
    'support.a2': "Cliquez sur « Copier le lien » depuis la page du salon ou directement sous le lecteur vidéo, puis envoyez-le à vos amis (ou partagez-le via Facebook, X ou Instagram). Ils peuvent aussi entrer le code du salon depuis la page d'accueil.",
    'support.q3': 'Pourquoi me créer un compte ?',
    'support.a3': "Vous pouvez rejoindre un salon en tant qu'invité sans inscription. Créer un compte vous permet en plus de créer vos propres salons, de retrouver vos salons dans « Mes salons », de conserver votre pseudo et de modérer les participants.",
    'support.q4': 'De quelles sources doivent provenir les vidéos ?',
    'support.a4': "JustWatch fonctionne uniquement avec les vidéos YouTube (liens youtube.com et youtu.be). Le créateur du salon ajoute les vidéos à la liste de lecture, puis elles s'enchaînent automatiquement.",
    'support.q5': 'Comment fonctionnent la synchronisation et les raccourcis clavier ?',
    'support.a5': "La lecture, la pause et le changement de position sont synchronisés en temps réel pour tout le salon, avec un rattrapage automatique si un décalage de plus de 2 secondes apparaît. Vous pouvez utiliser les raccourcis clavier partagés : Espace (lecture / pause), Flèche gauche (-5 secondes) et Flèche droite (+5 secondes).",
    'support.q6': 'Comment fonctionne le chat du salon ?',
    'support.a6': "Tous les membres du salon peuvent discuter en temps réel avec des messages de 500 caractères maximum. Un délai anti-spam de 3 secondes est appliqué entre deux envois. Les messages ne sont ni modifiables ni supprimables et l'historique du chat est vidé lorsque le salon n'a plus de participants.",
    'support.q7': 'Quels sont les outils de modération du créateur ?',
    'support.a7': "Le créateur du salon peut fermer ou rouvrir l'accès au salon à de nouveaux membres, ainsi qu'expulser ou bannir un participant directement depuis la liste des membres.",
    'support.q8': 'Comment sont protégées mes données personnelles ?',
    'support.a8': "JustWatch ne demande aucune adresse e-mail, aucun nom et aucun numéro de téléphone : seul votre pseudo est visible dans les salons. En contrepartie, un mot de passe oublié ne peut pas être récupéré par e-mail. Vous pouvez modifier ou supprimer définitivement votre compte depuis « Mon profil ». Les sessions expirent au bout de 12 heures et les comptes inactifs sont supprimés après 3 ans.",
    'support.q9': 'La vidéo ne se lance pas automatiquement, que faire ?',
    'support.a9': "Certains navigateurs bloquent le lancement automatique des vidéos avec le son. Cliquez simplement sur le lecteur vidéo pour autoriser la lecture : elle se resynchronisera automatiquement avec le reste du salon.",
    'support.contact': 'CONTACT',
    'support.autreQuestion': 'Une autre question ? Écrivez-nous.',
    'support.email': 'Email',

    // Page vidéo / salon en direct
    'video.banniTitre': 'TU AS ÉTÉ BANNI',
    'video.expulseTitre': 'TU AS ÉTÉ EXPULSÉ',
    'video.banniTexte': "Le créateur de ce salon t'a banni. Tu ne peux plus le rejoindre.",
    'video.expulseTexte': "Le créateur de ce salon t'a expulsé. Tu peux le rejoindre à nouveau si l'accès est ouvert.",
    'video.salon': 'SALON : {nom}',
    'video.synchronise': 'Synchronisé',
    'video.deconnecte': 'Déconnecté',
    'video.lienPlaceholder': 'Collez un lien YouTube (ex: https://www.youtube.com/watch?v=...)',
    'video.charger': 'Charger',
    'video.erreurChargement': 'Erreur lors du chargement de la vidéo.',
    'video.erreurEntrer': "Impossible d'entrer dans ce salon.",
    'video.lienInvalide': 'Lien YouTube invalide. Seules les vidéos YouTube sont acceptées.',

    // Liste de lecture
    'playlist.titre': 'LISTE DE LECTURE',
    'playlist.vide': 'La liste de lecture est vide.',
    'playlist.ajouter': 'Ajouter à la liste',
    'playlist.enLecture': 'En lecture',
    'playlist.monter': 'Monter',
    'playlist.descendre': 'Descendre',
    'playlist.retirer': 'Retirer',
    'playlist.seulCreateur':
      'Seul le créateur du salon peut gérer la liste de lecture.',
    'playlist.erreurAction': 'Impossible de modifier la liste de lecture.',
    'playlist.confirmRetirer': 'Retirer cette vidéo de la liste de lecture ?',

    // Chat
    'chat.titre': 'CHAT',
    'chat.vide': 'Aucun message pour le moment',
    'chat.placeholder': 'Écrire un message...',
    'chat.envoyer': 'Envoyer',
    'chat.erreurEnvoi': "Erreur lors de l'envoi du message",
    'chat.erreurVide': 'Le message ne peut pas être vide',
    'chat.erreurLong': 'Le message ne doit pas dépasser {max} caractères',
    'chat.erreurAntispam': 'Anti-spam : veuillez patienter {secondes} s',

    // Membres / modération
    'membres.titre': 'Membres',
    'membres.aide': 'Tu es le créateur : tu peux expulser un membre ou le bannir définitivement.',
    'membres.vide': "Personne n'est connecté à ce salon pour le moment.",
    'membres.enLigne': 'En ligne',
    'membres.horsLigne': 'Hors ligne',
    'membres.createur': 'créateur',
    'membres.invite': 'invité',
    'membres.expulserTitle': 'Expulser (kick) : peut revenir',
    'membres.bannirTitle': 'Bannir définitivement : ne peut plus revenir',
    'membres.kick': 'Kick',
    'membres.ban': 'Ban',
    'membres.bannis': 'Bannis',
    'membres.definitif': 'définitif',
    'membres.confirmExpulser': 'Expulser {pseudo} du salon ?',
    'membres.confirmBannir': 'Bannir définitivement {pseudo} du salon ? Cette action est irréversible.',
    'membres.chargement': 'Chargement des membres…',

    // Mes salons
    'mesSalons.titre': 'MES SALONS',
    'mesSalons.sousTitre': 'Les salons que tu as créés.',
    'mesSalons.seConnecter': 'Se connecter',
    'mesSalons.vide': "Tu n'as encore créé aucun salon.",
    'mesSalons.creerPremier': 'Créer mon premier salon',
    'mesSalons.ouvert': 'Ouvert',
    'mesSalons.ferme': 'Suspendu',
    'mesSalons.code': 'Code :',
    'mesSalons.creeLe': 'Créé le {date}',
    'mesSalons.voir': 'Voir le salon',
    'mesSalons.fermer': 'Suspendre le salon',
    'mesSalons.rouvrir': 'Rouvrir le salon',
    'mesSalons.erreurConnexion': 'Connecte-toi pour voir tes salons.',

    // Détail d'un salon
    'salon.introuvable': 'SALON INTROUVABLE',
    'salon.inexistant': "Ce salon n'existe pas.",
    'salon.creePar': 'Créé par {pseudo} le {date}',
    'salon.modification': 'Modification…',
    'salon.statutFermeAide': 'Suspendu, le salon n’accepte plus de nouveaux membres.',
    'salon.statutOuvertAide': 'Ouvert, le salon accepte de nouveau des membres.',
    'salon.copierLien': 'Copier le lien',
    'salon.rejoindreTitre': 'Rejoindre ce salon',
    'salon.fermeTexte': "Ce salon est suspendu et n'accepte plus de membres.",
    'salon.mesSalons': 'Mes salons',

    // Profil
    'profil.supprimeTitre': 'COMPTE SUPPRIMÉ',
    'profil.supprimeTexte1': 'Votre compte a bien été supprimé.',
    'profil.supprimeTexte2': 'Nous espérons vous revoir bientôt !',
    'profil.titre': 'MODIFIER MON COMPTE',
    'profil.sousTitre': 'Modifiez les informations de votre compte',
    'profil.username': 'Username',
    'profil.pseudo': 'Pseudo',
    'profil.nouveauMdp': 'Nouveau mot de passe (facultatif)',
    'profil.mdpPlaceholder': "Laisser vide pour conserver l'ancien",
    'profil.enregistrer': 'Enregistrer les modifications',
    'profil.demanderDonnees': 'Demander mes données',
    'profil.supprimer': 'Supprimer mon compte',
    'profil.confirmSuppression': 'Attention ! Voulez-vous vraiment supprimer définitivement votre compte ?',

    // Pages de confirmation
    'inscriptionReussie.titre': 'Inscription réussie !',
    'inscriptionReussie.texte': 'Ton compte a bien été créé. Bienvenue !',
    'connexionReussie.titre': 'Connexion réussie !',
    'connexionReussie.texte': 'Bienvenue ! Tu es maintenant connecté à ton compte.',
    'connexionReussie.modifierCompte': 'Modifier mon compte',

    // Lecteur vidéo
    'player.placeholder': 'Collez un lien YouTube ci-dessus',

    // Plan du site
    'plan.titre': 'PLAN DU SITE',
    'plan.sousTitre': 'Accédez rapidement à toutes les pages de JustWatch.',
    'plan.secPrincipal': 'Navigation principale',
    'plan.secCompte': 'Compte utilisateur',
    'plan.secSalons': 'Salons de visionnage',
    'plan.accueil': 'Accueil',
    'plan.accueilDesc': 'Présentation de JustWatch, création et accès rapide à un salon.',
    'plan.support': 'Support / FAQ',
    'plan.supportDesc': 'Questions fréquentes et coordonnées de contact.',
    'plan.plan': 'Plan du site',
    'plan.planDesc': "Vue d'ensemble de toutes les pages du site.",
    'plan.connexion': 'Connexion',
    'plan.connexionDesc': 'Se connecter à son compte existant.',
    'plan.inscription': 'Inscription',
    'plan.inscriptionDesc': 'Créer un nouveau compte utilisateur.',
    'plan.profil': 'Mon compte / Profil',
    'plan.profilDesc': 'Modifier ses informations ou supprimer son compte (connecté).',
    'plan.mesSalons': 'Mes salons',
    'plan.mesSalonsDesc': 'Gérer les salons créés (ouvrir, suspendre, supprimer) (connecté).',
  },

  en: {
    // Common
    'common.retourAccueil': 'Back to home',
    'common.chargement': 'Loading…',
    'common.copie': 'Copied!',
    'common.erreurServeur': 'Unable to reach the server.',

    // Navigation
    'nav.accueil': 'Home',
    'nav.video': 'Video',
    'nav.support': 'Support',
    'nav.profil': 'My profile',
    'nav.mesSalons': 'My rooms',
    'nav.deconnexion': 'Log out',
    'nav.identifier': 'Log in',
    'nav.inscrire': 'Sign up',
    'nav.connecte': 'Signed in',
    'nav.bonjour': 'Hello {pseudo}',
    'nav.langueVersAnglais': 'Switch the site to English',
    'nav.langueVersFrancais': 'Switch the site to French',

    // Home
    'home.sousTitre': 'Watch YouTube videos together with your friends.',
    'home.creerTitre': 'CREATE A ROOM',
    'home.invitez': 'invite your friends',
    'home.nomSalon': 'room name',
    'home.placeholderNom': 'E.g. Minecraft night',
    'home.nombrePlaces': 'maximum seats',
    'home.seConnecter': 'Log in',
    'home.pourCreerSalon': 'to create a room.',
    'home.creation': 'Creating…',
    'home.creerSalon': 'create room',
    'home.salonPrefix': 'Room ',
    'home.salonSuffix': ' created!',
    'home.codeInvitation': 'Invitation code',
    'home.copier': 'Copy',
    'home.ouvrirSalon': 'Open room',
    'home.rejoindreTitre': 'JOIN',
    'home.rejoindreSousTitre': 'Have an invitation code?',
    'home.erreurNom': 'The room name must be between 4 and 32 characters.',
    'home.erreurConnexion': 'Log in to create a room.',
    'home.erreurCopie': 'Could not copy automatically. Copy the link manually.',

    // Join a room
    'rejoindre.codeLabel': 'Room code',
    'rejoindre.codePlaceholder': 'Enter the code here...',
    'rejoindre.pseudoGenere': 'Your guest nickname:',
    'rejoindre.compteInfo': 'You are joining the room with your account.',
    'rejoindre.connexion': 'Joining…',
    'rejoindre.rejoindre': 'join',
    'rejoindre.erreurCode': 'Enter the room code.',

    // Login
    'login.titre': 'LOG IN',
    'login.sousTitre': 'Enter your credentials to continue',
    'login.pasCompte': "I don't have an account yet",
    'login.username': 'Username',
    'login.usernamePlaceholder': 'Your username',
    'login.motDePasse': 'Password',
    'login.seConnecter': 'Log in',

    // Registration
    'inscription.titre': 'SIGN UP',
    'inscription.sousTitre': 'Enter your information',
    'inscription.dejaCompte': 'I already have an account',
    'inscription.nomUtilisateur': 'Username (unique)',
    'inscription.nomUtilisateurPlaceholder': 'Username',
    'inscription.pseudo': 'Nickname',
    'inscription.motDePasse': 'Password',
    'inscription.confirmation': 'Confirm password',
    'inscription.sInscrire': 'Sign up',
    'inscription.mdpDifferent': 'Passwords do not match.',

    // Support
    'support.titre': 'SUPPORT',
    'support.sousTitre': 'Answers to frequently asked questions.',
    'support.q1': 'How do I create a room?',
    'support.a1': 'Log in to your account, then go to the Home or My rooms page to create a new room. Once you have chosen a name, a code and an invitation link are generated automatically.',
    'support.q2': 'How do I invite my friends?',
    'support.a2': 'Click "Copy link" from the room page or directly below the video player, then send it to your friends (or share it via Facebook, X or Instagram). They can also enter the room code from the home page.',
    'support.q3': 'Why create an account?',
    'support.a3': 'You can join a room as a guest without signing up. Creating an account also lets you create your own rooms, find them in "My rooms", keep your nickname and moderate participants.',
    'support.q4': 'Which sources must the videos come from?',
    'support.a4': 'JustWatch only works with YouTube videos (youtube.com and youtu.be links). The room owner adds videos to the playlist, and they then play automatically one after another.',
    'support.q5': 'How do synchronization and keyboard shortcuts work?',
    'support.a5': 'Playback, pause and seeking are synchronized in real time for the whole room, with automatic catch-up if a delay of more than 2 seconds occurs. You can use the shared keyboard shortcuts: Space (play / pause), Left arrow (-5 seconds) and Right arrow (+5 seconds).',
    'support.q6': 'How does the room chat work?',
    'support.a6': 'All room members can chat in real time with messages of up to 500 characters. A 3-second anti-spam delay applies between two messages. Messages cannot be edited or deleted, and chat history is cleared when the room has no participants left.',
    'support.q7': 'What moderation tools does the creator have?',
    'support.a7': 'The room creator can close or reopen access to new members, and kick or ban a participant directly from the member list.',
    'support.q8': 'How is my personal data protected?',
    'support.a8': 'JustWatch does not ask for any email address, name or phone number: only your nickname is visible in rooms. As a result, a forgotten password cannot be recovered by email. You can edit or permanently delete your account from "My profile". Sessions expire after 12 hours and inactive accounts are deleted after 3 years.',
    'support.q9': 'The video does not start automatically, what should I do?',
    'support.a9': 'Some browsers block autoplay of videos with sound. Simply click on the video player to allow playback: it will automatically resync with the rest of the room.',
    'support.contact': 'CONTACT',
    'support.autreQuestion': 'Another question? Write to us.',
    'support.email': 'Email',

    // Video / live room page
    'video.banniTitre': 'YOU HAVE BEEN BANNED',
    'video.expulseTitre': 'YOU HAVE BEEN KICKED',
    'video.banniTexte': 'The owner of this room has banned you. You can no longer join it.',
    'video.expulseTexte': 'The owner of this room kicked you. You can join again if access is open.',
    'video.salon': 'ROOM: {nom}',
    'video.synchronise': 'Synced',
    'video.deconnecte': 'Disconnected',
    'video.lienPlaceholder': 'Paste a YouTube link (e.g. https://www.youtube.com/watch?v=...)',
    'video.charger': 'Load',
    'video.erreurChargement': 'Error while loading the video.',
    'video.erreurEntrer': 'Unable to enter this room.',
    'video.lienInvalide': 'Invalid YouTube link. Only YouTube videos are accepted.',

    // Playlist
    'playlist.titre': 'PLAYLIST',
    'playlist.vide': 'The playlist is empty.',
    'playlist.ajouter': 'Add to playlist',
    'playlist.enLecture': 'Now playing',
    'playlist.monter': 'Move up',
    'playlist.descendre': 'Move down',
    'playlist.retirer': 'Remove',
    'playlist.seulCreateur':
      'Only the room owner can manage the playlist.',
    'playlist.erreurAction': 'Unable to modify the playlist.',
    'playlist.confirmRetirer': 'Remove this video from the playlist?',

    // Chat
    'chat.titre': 'CHAT',
    'chat.vide': 'No messages yet',
    'chat.placeholder': 'Write a message...',
    'chat.envoyer': 'Send',
    'chat.erreurEnvoi': 'Error while sending the message',
    'chat.erreurVide': 'The message cannot be empty',
    'chat.erreurLong': 'The message must not exceed {max} characters',
    'chat.erreurAntispam': 'Anti-spam: please wait {secondes} s',

    // Members / moderation
    'membres.titre': 'Members',
    'membres.aide': 'You are the owner: you can kick a member or ban them permanently.',
    'membres.vide': 'No one is currently connected to this room.',
    'membres.enLigne': 'Online',
    'membres.horsLigne': 'Offline',
    'membres.createur': 'owner',
    'membres.invite': 'guest',
    'membres.expulserTitle': 'Kick: can come back',
    'membres.bannirTitle': 'Ban permanently: can never return',
    'membres.kick': 'Kick',
    'membres.ban': 'Ban',
    'membres.bannis': 'Banned',
    'membres.definitif': 'permanent',
    'membres.confirmExpulser': 'Kick {pseudo} from the room?',
    'membres.confirmBannir': 'Permanently ban {pseudo} from the room? This action cannot be undone.',
    'membres.chargement': 'Loading members…',

    // My rooms
    'mesSalons.titre': 'MY ROOMS',
    'mesSalons.sousTitre': 'The rooms you created.',
    'mesSalons.seConnecter': 'Log in',
    'mesSalons.vide': "You haven't created any rooms yet.",
    'mesSalons.creerPremier': 'Create my first room',
    'mesSalons.ouvert': 'Open',
    'mesSalons.ferme': 'Suspended',
    'mesSalons.code': 'Code:',
    'mesSalons.creeLe': 'Created on {date}',
    'mesSalons.voir': 'View room',
    'mesSalons.fermer': 'Suspend room',
    'mesSalons.rouvrir': 'Reopen room',
    'mesSalons.erreurConnexion': 'Log in to see your rooms.',

    // Room details
    'salon.introuvable': 'ROOM NOT FOUND',
    'salon.inexistant': 'This room does not exist.',
    'salon.creePar': 'Created by {pseudo} on {date}',
    'salon.modification': 'Updating…',
    'salon.statutFermeAide': 'Suspended, the room no longer accepts new members.',
    'salon.statutOuvertAide': 'Open, the room accepts members again.',
    'salon.copierLien': 'Copy link',
    'salon.rejoindreTitre': 'Join this room',
    'salon.fermeTexte': 'This room is suspended and no longer accepts members.',
    'salon.mesSalons': 'My rooms',

    // Profile
    'profil.supprimeTitre': 'ACCOUNT DELETED',
    'profil.supprimeTexte1': 'Your account has been deleted.',
    'profil.supprimeTexte2': 'We hope to see you again soon!',
    'profil.titre': 'EDIT MY ACCOUNT',
    'profil.sousTitre': 'Edit your account information',
    'profil.username': 'Username',
    'profil.pseudo': 'Nickname',
    'profil.nouveauMdp': 'New password (optional)',
    'profil.mdpPlaceholder': 'Leave blank to keep the current one',
    'profil.enregistrer': 'Save changes',
    'profil.demanderDonnees': 'Request my data',
    'profil.supprimer': 'Delete my account',
    'profil.confirmSuppression': 'Warning! Do you really want to permanently delete your account?',

    // Confirmation pages
    'inscriptionReussie.titre': 'Registration successful!',
    'inscriptionReussie.texte': 'Your account has been created. Welcome!',
    'connexionReussie.titre': 'Login successful!',
    'connexionReussie.texte': 'Welcome! You are now logged in to your account.',
    'connexionReussie.modifierCompte': 'Edit my account',

    // Video player
    'player.placeholder': 'Paste a YouTube link above',

    // Sitemap
    'plan.titre': 'SITEMAP',
    'plan.sousTitre': 'Quickly access all pages on JustWatch.',
    'plan.secPrincipal': 'Main navigation',
    'plan.secCompte': 'User account',
    'plan.secSalons': 'Watch rooms',
    'plan.accueil': 'Home',
    'plan.accueilDesc': 'About JustWatch, create or join a room quickly.',
    'plan.support': 'Support / FAQ',
    'plan.supportDesc': 'Frequently asked questions and contact details.',
    'plan.plan': 'Sitemap',
    'plan.planDesc': 'Overview of all pages on the site.',
    'plan.connexion': 'Log in',
    'plan.connexionDesc': 'Sign in to an existing account.',
    'plan.inscription': 'Sign up',
    'plan.inscriptionDesc': 'Create a new user account.',
    'plan.profil': 'My account / Profile',
    'plan.profilDesc': 'Edit your details or delete your account (logged in).',
    'plan.mesSalons': 'My rooms',
    'plan.mesSalonsDesc': 'Manage the rooms you created (logged in).',
  },
};

export function normaliserLangue(valeur) {
  return valeur == 'en' ? 'en' : LANGUE_PAR_DEFAUT;
}

export function traduire(cle, variables, langue) {
  let code = langue;
  if (!code) {
    try {
      code = normaliserLangue(localStorage.getItem(CLE_LANGUE));
    } catch {
      code = LANGUE_PAR_DEFAUT;
    }
  }
  const texte = traductions[code]?.[cle] ?? traductions[LANGUE_PAR_DEFAUT][cle] ?? cle;
  if (!variables) return texte;
  return texte.replace(/\{(\w+)\}/g, (correspondance, nom) =>
    variables[nom] !== undefined ? variables[nom] : correspondance
  );
}
