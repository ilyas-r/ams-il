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
    'rejoindre.pseudoLabel': 'Entrez un pseudo',
    'rejoindre.pseudoPlaceholder': 'Votre pseudo',
    'rejoindre.compteInfo': 'Tu rejoins le salon avec ton compte.',
    'rejoindre.connexion': 'Connexion…',
    'rejoindre.rejoindre': 'rejoindre',
    'rejoindre.erreurCode': 'Entre le code du salon.',
    'rejoindre.erreurPseudo': 'Entre un pseudo pour rejoindre le salon.',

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
    'support.a1': 'Allez dans la page Watch et sélectionner "créer un salon"',
    'support.q2': 'Comment inviter mes amis ?',
    'support.q3': 'Pourquoi me créer un compte',
    'support.q4': 'De quelles sources doivent provenir les vidéos ?',
    'support.contact': 'CONTACT',
    'support.autreQuestion': 'Une autre question ? Écrivez-nous.',
    'support.email': 'Email : support@ceri-justwatch.fr',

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
    'membres.aide': 'Tu es le créateur : tu peux expulser ou bannir un membre.',
    'membres.vide': "Personne n'a encore rejoint ce salon.",
    'membres.enLigne': 'En ligne',
    'membres.horsLigne': 'Hors ligne',
    'membres.createur': 'créateur',
    'membres.invite': 'invité',
    'membres.expulserTitle': 'Expulser (kick) : peut revenir',
    'membres.bannirTitle': 'Bannir : ne peut plus revenir',
    'membres.kick': 'Kick',
    'membres.ban': 'Ban',
    'membres.bannis': 'Bannis',
    'membres.debannir': 'Débannir',
    'membres.confirmExpulser': 'Expulser {pseudo} du salon ?',
    'membres.confirmBannir': 'Bannir {pseudo} du salon ?',
    'membres.confirmDebannir': 'Autoriser {pseudo} à revenir ?',
    'membres.chargement': 'Chargement des membres…',

    // Mes salons
    'mesSalons.titre': 'MES SALONS',
    'mesSalons.sousTitre': 'Les salons que tu as créés.',
    'mesSalons.seConnecter': 'Se connecter',
    'mesSalons.vide': "Tu n'as encore créé aucun salon.",
    'mesSalons.creerPremier': 'Créer mon premier salon',
    'mesSalons.ouvert': 'Ouvert',
    'mesSalons.ferme': 'Fermé',
    'mesSalons.code': 'Code :',
    'mesSalons.creeLe': 'Créé le {date}',
    'mesSalons.voir': 'Voir le salon',
    'mesSalons.fermer': 'Fermer le salon',
    'mesSalons.rouvrir': 'Rouvrir le salon',
    'mesSalons.erreurConnexion': 'Connecte-toi pour voir tes salons.',

    // Détail d'un salon
    'salon.introuvable': 'SALON INTROUVABLE',
    'salon.inexistant': "Ce salon n'existe pas.",
    'salon.creePar': 'Créé par {pseudo} le {date}',
    'salon.modification': 'Modification…',
    'salon.statutFermeAide': 'Fermé, le salon n’accepte plus de nouveaux membres.',
    'salon.statutOuvertAide': 'Ouvert, le salon accepte de nouveau des membres.',
    'salon.copierLien': 'Copier le lien',
    'salon.rejoindreTitre': 'Rejoindre ce salon',
    'salon.fermeTexte': "Ce salon est fermé et n'accepte plus de membres.",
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
    'rejoindre.pseudoLabel': 'Enter a nickname',
    'rejoindre.pseudoPlaceholder': 'Your nickname',
    'rejoindre.compteInfo': 'You are joining the room with your account.',
    'rejoindre.connexion': 'Joining…',
    'rejoindre.rejoindre': 'join',
    'rejoindre.erreurCode': 'Enter the room code.',
    'rejoindre.erreurPseudo': 'Enter a nickname to join the room.',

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
    'support.a1': 'Go to the Watch page and select "create a room"',
    'support.q2': 'How do I invite my friends?',
    'support.q3': 'Why create an account?',
    'support.q4': 'Which sources must the videos come from?',
    'support.contact': 'CONTACT',
    'support.autreQuestion': 'Another question? Write to us.',
    'support.email': 'Email: support@ceri-justwatch.fr',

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
    'membres.aide': 'You are the owner: you can kick or ban a member.',
    'membres.vide': 'No one has joined this room yet.',
    'membres.enLigne': 'Online',
    'membres.horsLigne': 'Offline',
    'membres.createur': 'owner',
    'membres.invite': 'guest',
    'membres.expulserTitle': 'Kick: can come back',
    'membres.bannirTitle': 'Ban: can no longer return',
    'membres.kick': 'Kick',
    'membres.ban': 'Ban',
    'membres.bannis': 'Banned',
    'membres.debannir': 'Unban',
    'membres.confirmExpulser': 'Kick {pseudo} from the room?',
    'membres.confirmBannir': 'Ban {pseudo} from the room?',
    'membres.confirmDebannir': 'Allow {pseudo} to return?',
    'membres.chargement': 'Loading members…',

    // My rooms
    'mesSalons.titre': 'MY ROOMS',
    'mesSalons.sousTitre': 'The rooms you created.',
    'mesSalons.seConnecter': 'Log in',
    'mesSalons.vide': "You haven't created any rooms yet.",
    'mesSalons.creerPremier': 'Create my first room',
    'mesSalons.ouvert': 'Open',
    'mesSalons.ferme': 'Closed',
    'mesSalons.code': 'Code:',
    'mesSalons.creeLe': 'Created on {date}',
    'mesSalons.voir': 'View room',
    'mesSalons.fermer': 'Close room',
    'mesSalons.rouvrir': 'Reopen room',
    'mesSalons.erreurConnexion': 'Log in to see your rooms.',

    // Room details
    'salon.introuvable': 'ROOM NOT FOUND',
    'salon.inexistant': 'This room does not exist.',
    'salon.creePar': 'Created by {pseudo} on {date}',
    'salon.modification': 'Updating…',
    'salon.statutFermeAide': 'Closed, the room no longer accepts new members.',
    'salon.statutOuvertAide': 'Open, the room accepts members again.',
    'salon.copierLien': 'Copy link',
    'salon.rejoindreTitre': 'Join this room',
    'salon.fermeTexte': 'This room is closed and no longer accepts members.',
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
