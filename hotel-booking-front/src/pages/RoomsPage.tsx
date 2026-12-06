import { useEffect, useState } from "react";
import { api } from "../api/api";
import type { Room } from "../types/room";

export default function RoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        api
            .get<Room[]>('/rooms')
            .then((res) => setRooms(res.data))
            .catch(() => setError('Impossible de charger les chambres'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <p>Chargement...</p>;
    if (error) return <p>{error}</p>;

    return (
    <>
      <h1>Chambres</h1>
      <table>
        <thead>
          <tr>
            <th>Numéro</th>
            <th>Type</th>
            <th>Capacité</th>
            <th>Prix / nuit</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room.id}>
              <td>{room.number}</td>
              <td>{room.type}</td>
              <td>{room.capacity}</td>
              <td>{room.pricePerNight}</td>
              <td>{room.isActive ? 'Oui' : 'Non'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}