import { useLangue } from '../i18n/useLangue';

// Liste de lecture du salon.
// Le premier élément est la vidéo en cours de lecture.
// Seul le créateur peut retirer ou réordonner les vidéos.
export default function ListeLecture({
  playlist,
  estCreateur,
  onSupprimer,
  onReordonner,
}) {
  const { t } = useLangue();

  function deplacer(index, direction) {
    const cible = index + direction;
    if (cible < 0 || cible >= playlist.length) return;

    const ids = playlist.map((video) => video.idVideo);
    [ids[index], ids[cible]] = [ids[cible], ids[index]];
    onReordonner(ids);
  }

  function retirer(video) {
    if (window.confirm(t('playlist.confirmRetirer'))) {
      onSupprimer(video.idVideo);
    }
  }

  return (
    <section className="jw-playlist">
      <h4 className="jw-playlist-titre">{t('playlist.titre')}</h4>

      {playlist.length === 0 ? (
        <p className="jw-playlist-vide">{t('playlist.vide')}</p>
      ) : (
        <ol className="jw-playlist-liste">
          {playlist.map((video, index) => {
            const courante = index === 0;

            return (
              <li
                key={video.idVideo}
                className={`jw-playlist-item ${
                  courante ? 'jw-playlist-item-courante' : ''
                }`}
              >
                <span className="jw-playlist-rang">{index + 1}</span>

                {video.videoId ? (
                  <img
                    className="jw-playlist-vignette"
                    src={`https://img.youtube.com/vi/${video.videoId}/default.jpg`}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <span className="jw-playlist-vignette" aria-hidden="true" />
                )}

                <div className="jw-playlist-infos">
                  <div className="jw-playlist-entete">
                    {courante && (
                      <span className="jw-playlist-badge">
                        {t('playlist.enLecture')}
                      </span>
                    )}
                  </div>
                  <a
                    className="jw-playlist-lien"
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={video.url}
                  >
                    {video.url}
                  </a>
                </div>

                {estCreateur && (
                  <div className="jw-playlist-actions">
                    <button
                      type="button"
                      className="w3-button w3-round jw-playlist-btn"
                      onClick={() => deplacer(index, -1)}
                      disabled={index === 0}
                      title={t('playlist.monter')}
                      aria-label={t('playlist.monter')}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="w3-button w3-round jw-playlist-btn"
                      onClick={() => deplacer(index, 1)}
                      disabled={index === playlist.length - 1}
                      title={t('playlist.descendre')}
                      aria-label={t('playlist.descendre')}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="w3-button w3-round jw-playlist-btn jw-playlist-btn-danger"
                      onClick={() => retirer(video)}
                      title={t('playlist.retirer')}
                      aria-label={t('playlist.retirer')}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
