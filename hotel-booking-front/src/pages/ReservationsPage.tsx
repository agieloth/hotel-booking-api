import { useEffect, useState } from "react";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import { formatDate } from "../utils/format";
import type { Reservation, ReservationStatus } from "../types/reservation";


const statusLabels: Record<ReservationStatus, string> = {
  confirmed: 'Confirmée',
  cancelled: 'Annulée',
  completed: 'Terminée',
}

export default function ReservationsPage() {
  
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>('all');

  useEffect(() => {
    api
      .get<Reservation[]>('/reservations')
      .then((res) => setReservations(res.data))
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (reservation: Reservation) => {
    const label = `${reservation.client.firstName} ${reservation.client.lastName}, chambre ${reservation.room.number}`;
    if (!window.confirm(`Annuler la réservation de ${label} ?`)) return;
    setActionError(null);

    try {
      const res = await api.patch<Reservation>(
        `/reservations/${reservation.id}/cancel`,
      );
      setReservations((prev) => 
        prev.map((r) => (r.id === res.data.id ? res.data : r)),
      );
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Chargement...</p>;
  if (loadError) return <p className="error">{loadError}</p>;

  const visible = reservations.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter,
  );

  return (
    <>
      <div className="toolbar">
        <h1>Réservations</h1>
        <select 
          value={statusFilter} 
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | ReservationStatus)
          }
        >
          <option value="all">Tous les statuts</option>
          <option value="confirmed">Confirmées</option>
          <option value="cancelled">Annulées</option>
          <option value="completed">Terminées</option>
        </select>
      </div>

      {actionError && <p className="error">{actionError}</p>}

      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Chambre</th>
            <th>Arrivée</th>
            <th>Départ</th>
            <th>Personnes</th>
            <th>Total</th>
            <th>Statut</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => (
            <tr key={r.id}>
              <td>
                {r.client.firstName} {r.client.lastName}
              </td>
              <td>{r.room.number}</td>
              <td>{formatDate(r.checkIn)}</td>
              <td>{formatDate(r.checkOut)}</td>
              <td>{r.guests}</td>
              <td>{r.totalPrice}</td>
              <td>
                <span className={`badge ${r.status}`}>{statusLabels[r.status]}</span>
              </td>
              <td>
                {r.status === 'confirmed' && (
                  <button className="danger" onClick={() => handleCancel(r)}>
                    Annuler
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {visible.length === 0 && <p>Aucune réservation à afficher.</p>}
    </>
  );
}