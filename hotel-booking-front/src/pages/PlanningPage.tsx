import { useEffect, useState } from "react";
import { BedDouble, ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import IconButton from "../components/ui/IconButton";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import { formatDate, formatPrice } from "../utils/format";
import { addDays, diffDays, mondayOf, todayIso } from "../utils/dates";
import type { Reservation } from "../types/reservation";
import type { Room } from "../types/room";

const DAYS_IN_WEEK = 7;
const gridCols = "grid grid-cols-[7rem_repeat(7,minmax(0,1fr))]";

export default function PlanningPage() {
  const today = todayIso();
  const [weekStart, setWeekStart] = useState(() => mondayOf(today));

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

  const days = Array.from({ length: DAYS_IN_WEEK }, (_, i) => addDays(weekStart, i));
  const weekEnd = addDays(weekStart, DAYS_IN_WEEK); // lundi suivant (exclu)

  const weekReservations = reservations.filter(
    (r) => r.status !== "cancelled" && r.checkIn < weekEnd && r.checkOut > weekStart,
  );

  const sortedRooms = [...rooms].sort((a, b) =>
    a.number.localeCompare(b.number, undefined, { numeric: true }),
  );

  const weekLabel = `Semaine du ${formatDate(weekStart)} au ${formatDate(addDays(weekStart, 6))}`;

  const navigation = (
    <div className="flex items-center gap-1">
      <IconButton
        label="Semaine précédente"
        onClick={() => setWeekStart(addDays(weekStart, -DAYS_IN_WEEK))}
      >
        <ChevronLeft className="h-5 w-5" />
      </IconButton>
      <Button variant="secondary" onClick={() => setWeekStart(mondayOf(today))}>
        Aujourd'hui
      </Button>
      <IconButton
        label="Semaine suivante"
        onClick={() => setWeekStart(addDays(weekStart, DAYS_IN_WEEK))}
      >
        <ChevronRight className="h-5 w-5" />
      </IconButton>
    </div>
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
        title="Aucune chambre à afficher"
        description="Ajoutez des chambres pour voir leur planning d'occupation."
      />
    );
  } else {
    content = (
      <>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="min-w-[720px]">
            <div className={`${gridCols} bg-slate-50 text-xs font-medium text-slate-500`}>
              <div className="px-4 py-3">Chambre</div>
              {days.map((day) => {
                const date = new Date(`${day}T00:00:00`);
                const isToday = day === today;
                return (
                  <div
                    key={day}
                    className={`border-l border-slate-200 px-2 py-2 text-center ${
                      isToday ? "bg-blue-50 text-blue-700" : ""
                    }`}
                  >
                    <div className="capitalize">
                      {date.toLocaleDateString("fr-FR", { weekday: "short" })}
                    </div>
                    <div className="text-base font-semibold text-slate-900">
                      {date.getDate()}
                    </div>
                  </div>
                );
              })}
            </div>

            {sortedRooms.map((room) => (
              <div
                key={room.id}
                className={`${gridCols} border-t border-slate-100 hover:bg-slate-50/60`}
              >
                <div
                  className="flex flex-col justify-center px-4 py-2"
                  style={{ gridRow: 1, gridColumn: 1 }}
                >
                  <span className="text-sm font-semibold text-slate-900">{room.number}</span>
                  <span className="text-xs capitalize text-slate-500">
                    {room.isActive ? room.type : "inactive"}
                  </span>
                </div>

                {days.map((day, i) => (
                  <div
                    key={day}
                    className={`h-14 border-l border-slate-100 ${
                      day === today ? "bg-blue-50/60" : ""
                    }`}
                    style={{ gridRow: 1, gridColumn: i + 2 }}
                  />
                ))}

                {weekReservations
                  .filter((r) => r.roomId === room.id)
                  .map((r) => {
                    const start = Math.max(diffDays(weekStart, r.checkIn), 0);
                    const end = Math.min(diffDays(weekStart, r.checkOut), DAYS_IN_WEEK);
                    const startsBefore = r.checkIn < weekStart;
                    const endsAfter = r.checkOut > weekEnd;
                    const color =
                      r.status === "completed" ? "bg-slate-400" : "bg-blue-600";

                    return (
                      <div
                        key={r.id}
                        className={`group relative z-10 my-2 flex cursor-default items-center px-2 text-xs font-medium text-white shadow-sm hover:z-30 ${color} ${
                          startsBefore ? "rounded-l-none" : "ml-1 rounded-l-md"
                        } ${endsAfter ? "rounded-r-none" : "mr-1 rounded-r-md"}`}
                        style={{ gridRow: 1, gridColumn: `${start + 2} / ${end + 2}` }}
                      >
                        <span className="min-w-0 truncate">
                          {r.client.firstName} {r.client.lastName.charAt(0)}.
                        </span>

                        {/* survol de la barre pour info bulle */}
                        <div className="pointer-events-none absolute bottom-full left-0 mb-2 hidden w-56 rounded-lg bg-slate-900 px-3 py-2 font-normal shadow-lg group-hover:block">
                          <p className="mb-1 font-semibold text-white">
                            {r.client.firstName} {r.client.lastName}
                          </p>
                          <p className="mb-0 text-slate-300">
                            Du {formatDate(r.checkIn)} au {formatDate(r.checkOut)}
                          </p>
                          <p className="mb-0 text-slate-300">
                            {r.guests} pers. · {formatPrice(r.totalPrice)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>

        {/* pour les légende */}
        <div className="mt-4 flex flex-wrap items-center gap-5 text-xs text-slate-500">
          <span className="flex items-center gap-2">
            <span className="h-3 w-5 rounded bg-blue-600" /> Confirmée
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-5 rounded bg-slate-400" /> Terminée
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3 w-5 rounded border border-blue-200 bg-blue-50" /> Aujourd'hui
          </span>
          <span>Survolez une réservation pour voir son détail.</span>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Planning"
        description={`${weekLabel} · ${weekReservations.length} réservation(s)`}
        action={navigation}
      />
      {content}
    </>
  );
}