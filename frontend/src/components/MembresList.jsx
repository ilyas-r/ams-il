import { useMembres } from '../hooks/useMembres';

export default function MembresList({ socket, roomId }) {
  const { membres } = useMembres(socket, roomId);

  return (
    <div className="jw-membres-box w3-margin-top">
      <h4 className="jw-membres-title">MEMBRES ({membres.length})</h4>

      <div className="jw-membres-list">
        {membres.map((membre) => (
          <span key={membre.socketId} className="jw-membre-pill">
            {membre.estChef && <span className="jw-badge-chef">Chef</span>}
            {membre.pseudo}
          </span>
        ))}
      </div>
    </div>
  );
}
