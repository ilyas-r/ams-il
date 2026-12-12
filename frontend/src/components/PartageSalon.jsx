import { useState } from 'react';

export default function PartageSalon({ roomId }) {
    const [copie, setCopie] = useState(false);

    const lienSalon = `${window.location.origin}/salon/${roomId}`;
    const textePartage = 'Rejoins-moi sur JustWatch';

    const lienFacebook = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(lienSalon)}`;
    const lienX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(textePartage)}&url=${encodeURIComponent(lienSalon)}`;

    async function copierLien() {
        try {
            await navigator.clipboard.writeText(lienSalon);
            setCopie(true);
            setTimeout(() => setCopie(false), 2000);
        } catch {
            window.prompt('Copiez ce lien :', lienSalon);
        }
    }

    async function partagerInstagram() {
        await copierLien();
        window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    }

    return (
        <div className="jw-share-bar w3-margin-top">
            <button type="button" onClick={copierLien} className="w3-button w3-round btn-blaze jw-share-btn">
                {copie ? 'Lien copié !' : 'Copier le lien'}
            </button>
            {/* ouvre dans un nouvel onglet ; rel="noopener noreferrer" sécurise l'ouverture */}
            <a href={lienFacebook} target="_blank" rel="noopener noreferrer" className="w3-button w3-round jw-share-social">
                Facebook
            </a>
            <a href={lienX} target="_blank" rel="noopener noreferrer" className="w3-button w3-round jw-share-social">
                X
            </a>
            <button type="button" onClick={partagerInstagram} className="w3-button w3-round jw-share-social">
                Instagram
            </button>
        </div>
    );
}