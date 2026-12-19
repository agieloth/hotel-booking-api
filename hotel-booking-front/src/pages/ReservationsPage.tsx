import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarCheck, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import IconButton from "../components/ui/IconButton";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import { inputClass, tdClass, thClass } from "../components/ui/styles";
import { formatDate, formatPrice } from "../utils/format";
import type { Reservation, ReservationStatus } from "../types/reservation";

const statusLabels: Record<ReservationStatus, string> = {
  confirmed: "Confirmée",
  cancelled: "Annulée",
  completed: "Terminée",
};

const statusTones: Record<ReservationStatus, "green" | "red" | "slate"> = {
  confirmed: "green",
  cancelled: "red",
  completed: "slate",
};

export default function ReservationsPage() {
  const navigate = useNavigate();

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ReservationStatus>("all");

  const [toCancel, setToCancel] = useState<Reservation | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api
      .get<Reservation[]>("/reservations")
      .then((res) => setReservations(res.data))
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const confirmCancel = async () => {
    if (!toCancel) return;
    setCancelling(true);
    try {
      const res = await api.patch<Reservation>(
        `/reservations/${toCancel.id}/cancel`,
      );
      setReservations((prev) =>
        prev.map((r) => (r.id === res.data.id ? res.data : r)),
      );
      toast.success(
        `Réservation de ${toCancel.client.firstName} ${toCancel.client.lastName} annulée`,
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancelling(false);
      setToCancel(null);
    }
  };

  const term = search.trim().toLowerCase();
  const visible = reservations.filter(
    (r) =>
      (statusFilter === "all" || r.status === statusFilter) &&
      `${r.client.firstName} ${r.client.lastName} ${r.room.number}`
        .toLowerCase()
        .includes(term),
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
  } else if (reservations.length === 0) {
    content = (
      <EmptyState
        icon={CalendarCheck}
        title="Aucune réservation pour le moment"
        description="Recherchez une chambre disponible pour créer votre première réservation."
        action={
          <Button onClick={() => navigate("/availability")}>
            <Search className="h-4 w-4" />
            Chercher une disponibilité
          </Button>
        }
      />
    );
  } else {
    content = (
      <>
        <div className="mb-4 flex flex-wrap gap-3">
          <input
            type="search"
            placeholder="Rechercher un client ou une chambre"
            className={`${inputClass} max-w-sm`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className={`${inputClass} w-auto`}
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | ReservationStatus)
            }
          >
            <option value="all">Tous les statuts</option>
            <option value="confirmed">Confirmées</option>
            <option value="cancelled">Annulées</option>
            <option value="completed">Terminées</option>
          </select>
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Aucune réservation ne correspond à ces critères.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className={thClass}>Client</th>
                  <th className={thClass}>Chambre</th>
                  <th className={thClass}>Arrivée</th>
                  <th className={thClass}>Départ</th>
                  <th className={thClass}>Pers.</th>
                  <th className={thClass}>Total</th>
                  <th className={thClass}>Statut</th>
                  <th className={`${thClass} text-right`}>Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visible.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className={`${tdClass} font-medium text-slate-900`}>
                      {r.client.firstName} {r.client.lastName}
                    </td>
                    <td className={tdClass}>{r.room.number}</td>
                    <td className={tdClass}>{formatDate(r.checkIn)}</td>
                    <td className={tdClass}>{formatDate(r.checkOut)}</td>
                    <td className={tdClass}>{r.guests}</td>
                    <td className={tdClass}>{formatPrice(r.totalPrice)}</td>
                    <td className={tdClass}>
                      <Badge tone={statusTones[r.status]}>
                        {statusLabels[r.status]}
                      </Badge>
                    </td>
                    <td className={tdClass}>
                      <div className="flex justify-end">
                        {r.status === "confirmed" && (
                          <IconButton
                            label="Annuler la réservation"
                            tone="danger"
                            onClick={() => setToCancel(r)}
                          >
                            <XCircle className="h-4 w-4" />
                          </IconButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Réservations"
        description="Consultez et gérez toutes les réservations de l'hôtel."
        action={
          <Button onClick={() => navigate("/availability")}>
            <Search className="h-4 w-4" />
            Nouvelle réservation
          </Button>
        }
      />

      {content}

      <ConfirmDialog
        open={toCancel !== null}
        title="Annuler la réservation"
        message={`Annuler la réservation de ${toCancel?.client.firstName ?? ""} ${toCancel?.client.lastName ?? ""} (chambre ${toCancel?.room.number ?? ""}) ? La chambre redeviendra disponible sur cette période.`}
        confirmLabel="Oui, annuler"
        cancelLabel="Retour"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </>
  );
}