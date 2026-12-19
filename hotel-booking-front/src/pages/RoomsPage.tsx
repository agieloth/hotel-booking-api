import { useEffect, useState } from "react";
import { BedDouble, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import RoomForm from "../components/RoomForm";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import IconButton from "../components/ui/IconButton";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import { tdClass, thClass } from "../components/ui/styles";
import { formatPrice } from "../utils/format";
import type { Room, RoomDeletionResult, RoomFormData } from "../types/room";

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get<Room[]>("/rooms")
      .then((res) => setRooms(res.data))
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setEditingRoom(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (room: Room) => {
    setEditingRoom(room);
    setFormError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingRoom(null);
    setFormError(null);
  };

  const handleSubmit = async (data: RoomFormData) => {
    setFormError(null);
    try {
      if (editingRoom) {
        const res = await api.patch<Room>(`/rooms/${editingRoom.id}`, data);
        setRooms((prev) =>
          prev.map((r) => (r.id === res.data.id ? res.data : r)),
        );
        toast.success(`Chambre ${res.data.number} modifiée`);
      } else {
        const res = await api.post<Room>("/rooms", data);
        setRooms((prev) => [...prev, res.data]);
        toast.success(`Chambre ${res.data.number} ajoutée`);
      }
      closeForm();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!roomToDelete) return;
    setDeleting(true);
    try {
      const res = await api.delete<RoomDeletionResult>(
        `/rooms/${roomToDelete.id}`,
      );
      setRooms((prev) => prev.filter((r) => r.id !== roomToDelete.id));
      toast.success(
        res.data.archived
          ? `Chambre ${roomToDelete.number} archivée (son historique de réservations est conservé)`
          : `Chambre ${roomToDelete.number} supprimée`,
      );
    } catch (err) {
      // erreur 409 pour les réservations en cours ou à venir
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
      setRoomToDelete(null);
    }
  };

  const sortedRooms = [...rooms].sort((a, b) =>
    a.number.localeCompare(b.number, undefined, { numeric: true }),
  );

  let content;

  if (loading) {
    content = <Spinner />;
  } else if (loadError) {
    content = (
      <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
        {loadError}
      </p>
    );
  } else if (rooms.length === 0) {
    content = (
      <EmptyState
        icon={BedDouble}
        title="Aucune chambre pour le moment"
        description="Ajoutez votre première chambre pour pouvoir recevoir des réservations."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Ajouter une chambre
          </Button>
        }
      />
    );
  } else {
    content = (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className={thClass}>Numéro</th>
              <th className={thClass}>Type</th>
              <th className={thClass}>Capacité</th>
              <th className={thClass}>Prix / Nuit</th>
              <th className={thClass}>Statut</th>
              <th className={`${thClass} text-right`}>Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {sortedRooms.map((room) => (
              <tr key={room.id} className="hover:bg-slate-50">
                <td className={`${tdClass} font-medium text-slate-900`}>
                  {room.number}
                </td>
                <td className={`${tdClass} capitalize`}>{room.type}</td>
                <td className={tdClass}>{room.capacity} pers.</td>
                <td className={tdClass}>{formatPrice(room.pricePerNight)}</td>
                <td className={tdClass}>
                  <Badge tone={room.isActive ? "green" : "slate"}>
                    {room.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>

                <td className={tdClass}>
                  <div className="flex justify-end gap-1">
                    <IconButton label="Modifier" onClick={() => openEdit(room)}>
                      <Pencil className="h-4 w-4" />
                    </IconButton>
                    <IconButton
                      label="Supprimer"
                      tone="danger"
                      onClick={() => setRoomToDelete(room)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Chambres"
        description="Gérez les chambres de l'hôtel et leur disponibilité à la réservation."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Ajouter une chambre
          </Button>
        }
      />

      {content}

      <Modal
        open={formOpen}
        title={
          editingRoom
            ? `Modifier la chambre ${editingRoom.number}`
            : "Nouvelle chambre"
        }
        onClose={closeForm}
      >
        <RoomForm
          initialRoom={editingRoom}
          error={formError}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        open={roomToDelete !== null}
        title="Supprimer la chambre"
        message={`Voulez-vous vraiment supprimer la chambre ${roomToDelete?.number ?? ""} ? Si elle a déjà été réservée, elle sera archivée et son historique conservé.`}
        confirmLabel="Supprimer"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setRoomToDelete(null)}
      />
    </>
  );
}
