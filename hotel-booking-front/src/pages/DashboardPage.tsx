import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BedDouble, CalendarClock, LogIn, LogOut, Percent } from "lucide-react";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import Badge from "../components/ui/Badge";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import StatCard from "../components/ui/StatCard";
import { formatDate, formatPrice } from "../utils/format";
import type { Reservation } from "../types/reservation";
import type { Room } from "../types/room";


function localToday(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

const panelClass = "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

export default function DashboardPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<Room[]>("/rooms"),
      api.get<Reservation[]>("/reservations"),
    ])
      .then(([roomsRes, reservationsRes]) => {
        setRooms(roomsRes.data);
        setReservations(reservationsRes.data);
      })
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const todayLabel = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const header = (
    <PageHeader
      title="Tableau de bord"
      description={`Activité de l'hôtel · ${todayLabel}`}
    />
  );

  if (loading) {
    return (
      <>
        {header}
        <Spinner />
      </>
    );
  }

  if (loadError) {
    return (
      <>
        {header}
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </p>
      </>
    );
  }

  const today = localToday();
  const confirmed = reservations.filter((r) => r.status === "confirmed");

  const arrivals = confirmed.filter((r) => r.checkIn === today);
  const departures = confirmed.filter((r) => r.checkOut === today);

  const occupiedRoomIds = new Set(
    confirmed
      .filter((r) => r.checkIn <= today && today < r.checkOut)
      .map((r) => r.roomId),
  );

  const activeRooms = rooms.filter((r) => r.isActive);
  const occupiedCount = activeRooms.filter((r) => occupiedRoomIds.has(r.id)).length;
  const occupancy =
    activeRooms.length > 0 ? Math.round((occupiedCount / activeRooms.length) * 100) : 0;

  const freeRooms = activeRooms
    .filter((r) => !occupiedRoomIds.has(r.id))
    .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));

  const upcoming = confirmed
    .filter((r) => r.checkIn > today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
    .slice(0, 5);

  const movements = [
    ...arrivals.map((r) => ({ reservation: r, kind: "arrival" as const })),
    ...departures.map((r) => ({ reservation: r, kind: "departure" as const })),
  ];

  return (
    <>
      {header}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Arrivées du jour" value={arrivals.length} icon={LogIn} tone="green" />
        <StatCard label="Départs du jour" value={departures.length} icon={LogOut} tone="amber" />
        <StatCard
          label="Taux d'occupation"
          value={`${occupancy} %`}
          icon={Percent}
          tone="violet"
          hint={`${occupiedCount} / ${activeRooms.length} chambres occupées`}
        >
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-violet-500 transition-all"
              style={{ width: `${occupancy}%` }}
            />
          </div>
        </StatCard>
        <StatCard
          label="Chambres libres"
          value={freeRooms.length}
          icon={BedDouble}
          tone="blue"
          hint="Ce soir, parmi les chambres actives"
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={panelClass}>
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Mouvements du jour
          </h2>
          {movements.length === 0 ? (
            <p className="mb-0 text-sm text-slate-500">
              Aucune arrivée ni départ prévu aujourd'hui.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {movements.map(({ reservation: r, kind }) => (
                <li key={`${kind}-${r.id}`} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="mb-0 text-sm font-medium text-slate-900">
                      {r.client.firstName} {r.client.lastName}
                    </p>
                    <p className="mb-0 text-xs text-slate-500">
                      Chambre {r.room.number} · {r.guests} pers.
                    </p>
                  </div>
                  <Badge tone={kind === "arrival" ? "green" : "slate"}>
                    {kind === "arrival" ? "Arrivée" : "Départ"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={panelClass}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="mb-0 text-base font-semibold text-slate-900">
              Prochaines réservations
            </h2>
            <Link
              to="/reservations"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Tout voir
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="mb-0 text-sm text-slate-500">Aucune réservation à venir.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {upcoming.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <CalendarClock className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className="mb-0 text-sm font-medium text-slate-900">
                        {r.client.firstName} {r.client.lastName}
                      </p>
                      <p className="mb-0 text-xs text-slate-500">
                        Chambre {r.room.number} · du {formatDate(r.checkIn)} au{" "}
                        {formatDate(r.checkOut)}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-700">
                    {formatPrice(r.totalPrice)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className={panelClass}>
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Chambres libres ce soir
        </h2>
        {freeRooms.length === 0 ? (
          <p className="mb-0 text-sm text-slate-500">L'hôtel est complet ce soir.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {freeRooms.map((room) => (
              <span
                key={room.id}
                className="rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
              >
                {room.number}
                <span className="ml-1 font-normal capitalize text-blue-500">
                  · {room.type}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </>
  );
}