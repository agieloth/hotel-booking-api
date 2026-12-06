import { useEffect, useState } from "react";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import RoomForm from "../components/RoomForm";
import type { Room, RoomFormData } from "../types/room";

export default function RoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [showForm, setShowForm] = useState(false);
    const [editingRoom, setEditingRoom] = useState<Room | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);

    useEffect(() => {
        api
            .get<Room[]>('/rooms')
            .then((res) => setRooms(res.data))
            .catch((err) => setLoadError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    const openCreate = () => {
      setEditingRoom(null);
      setFormError(null);
      setShowForm(true);
    }

    const openEdit = (room: Room) => {
      setEditingRoom(room);
      setFormError(null);
      setShowForm(true);
    }

    const closeForm = () => {
      setShowForm(false);
      setEditingRoom(null);
      setFormError(null);
    }

    const handleSubmit = async (data: RoomFormData) => {
      setFormError(null);
      try {
        if (editingRoom) {
          const res = await api.patch<Room>(`/rooms/${editingRoom.id}`, data);
          setRooms((prev) => prev.map((r) => (r.id === res.data.id ? res.data : r)));
        } else {
          const res = await api.post<Room>('/rooms', data);
          setRooms((prev) => [...prev, res.data]);
        }
        closeForm();
      } catch (err) {
        setFormError(getErrorMessage(err));
      }
    };

    const handleDelete = async (room: Room) => {
      if (!window.confirm(`Supprimer la chambre ${room.number} ?`)) return;
      setActionError(null);
      try {
        await api.delete(`/rooms/${room.id}`);
        setRooms((prev) => prev.filter((r) => r.id !== room.id));
      } catch (err) {
        setActionError(getErrorMessage(err));
      }
    };

    if (loading) return <p>Chargement...</p>;
    if (loadError) return <p className="error">{loadError}</p>;

    return (
    <>
      <div className="toolbar">
        <h1>Chambres</h1>
        {!showForm && <button onClick={openCreate}>Ajouter une chambre</button>}
      </div>

      {showForm && (
        <RoomForm 
          key={editingRoom?.id ?? 'new'}
          initialRoom={editingRoom}
          error={formError}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {actionError && <p className="error">{actionError}</p>}
      
      <table>
        <thead>
          <tr>
            <th>Numéro</th>
            <th>Type</th>
            <th>Capacité</th>
            <th>Prix / nuit</th>
            <th>Active</th>
            <th>Actions</th>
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
              <td className="actions">
                <button className="secondary" onClick={() => openEdit(room)}>
                  Modifier
                </button>
                <button className="danger" onClick={() => handleDelete(room)}>
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}