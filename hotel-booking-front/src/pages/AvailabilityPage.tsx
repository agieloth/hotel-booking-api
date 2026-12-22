import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BedDouble, CalendarSearch, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Field from "../components/ui/Field";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import { inputClass } from "../components/ui/styles";
import { formatDate, formatPrice } from "../utils/format";
import type { AvailabilityResult, AvailableRoom } from "../types/availability";
import type { Client } from "../types/client";

interface SearchParams {
  checkIn: string;
  checkOut: string;
  guests: number;
}

const today = new Date().toISOString().slice(0, 10);

export default function AvailabilityPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState<SearchParams>({
    checkIn: "",
    checkOut: "",
    guests: 1,
  });
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [searching, setSearching] = useState(false);

  const [clients, setClients] = useState<Client[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<AvailableRoom | null>(null);
  const [clientId, setClientId] = useState("");
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Client[]>("/clients")
      .then((res) => setClients(res.data))
      .catch((err) => toast.error(getErrorMessage(err)));
  }, []);

  const runSearch = async (params: SearchParams) => {
    setSearching(true);
    try {
      const res = await api.get<AvailabilityResult>("/availability", { params });
      setResult(res.data);
    } catch (err) {
      setResult(null);
      toast.error(getErrorMessage(err));
    } finally {
      setSearching(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setSearch((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(search);
  };

  const openBooking = (room: AvailableRoom) => {
    setSelectedRoom(room);
    setClientId("");
    setBookingError(null);
  };

  const closeBooking = () => {
    setSelectedRoom(null);
    setBookingError(null);
  };

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!result || !selectedRoom) return;
    if (!clientId) {
      setBookingError("Choisissez un client");
      return;
    }
    setBooking(true);
    setBookingError(null);
    try {
      await api.post("/reservations", {
        clientId: Number(clientId),
        roomId: selectedRoom.id,
        checkIn: result.checkIn,
        checkOut: result.checkOut,
        guests: result.guests,
      });
      toast.success(
        `Chambre ${selectedRoom.number} réservée du ${formatDate(result.checkIn)} au ${formatDate(result.checkOut)}`,
        {
          action: {
            label: "Voir",
            onClick: () => navigate("/reservations"),
          },
        },
      );
      closeBooking();
      // On relance la recherche : la chambre réservée disparaît des résultats
      await runSearch({
        checkIn: result.checkIn,
        checkOut: result.checkOut,
        guests: result.guests,
      });
    } catch (err) {
      setBookingError(getErrorMessage(err));
    } finally {
      setBooking(false);
    }
  };

  let content;

  if (searching && !result) {
    content = <Spinner label="Recherche en cours..." />;
  } else if (!result) {
    content = (
      <EmptyState
        icon={CalendarSearch}
        title="Choisissez vos dates"
        description="Indiquez les dates du séjour et le nombre de personnes pour voir les chambres libres."
      />
    );
  } else if (result.rooms.length === 0) {
    content = (
      <EmptyState
        icon={BedDouble}
        title="Aucune chambre disponible"
        description="Essayez d'autres dates ou un nombre de personnes plus petit."
      />
    );
  } else {
    content = (
      <>
        <p className="mb-4 text-sm text-slate-600">
          <span className="font-semibold text-slate-900">
            {result.rooms.length} chambre(s) disponible(s)
          </span>{" "}
          du {formatDate(result.checkIn)} au {formatDate(result.checkOut)} ·{" "}
          {result.nights} nuit(s) · {result.guests} personne(s)
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.rooms.map((room) => (
            <div
              key={room.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="mb-0 text-xs font-medium uppercase tracking-wide text-slate-400">
                    Chambre
                  </p>
                  <p className="mb-0 text-2xl font-bold text-slate-900">
                    {room.number}
                  </p>
                </div>
                <Badge tone="blue">
                  <span className="capitalize">{room.type}</span>
                </Badge>
              </div>

              <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <Users className="h-4 w-4" />
                Jusqu'à {room.capacity} pers.
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="mb-0 text-sm text-slate-500">
                  {formatPrice(room.pricePerNight)} / nuit
                </p>
                <p className="mb-0 text-lg font-semibold text-slate-900">
                  {formatPrice(room.totalPrice)}{" "}
                  <span className="text-sm font-normal text-slate-500">
                    pour {result.nights} nuit(s)
                  </span>
                </p>
              </div>

              <Button className="mt-4 w-full" onClick={() => openBooking(room)}>
                Réserver
              </Button>
            </div>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Disponibilités"
        description="Trouvez une chambre libre et créez une réservation."
      />

      <form
        onSubmit={handleSearch}
        className="mb-6 grid grid-cols-1 items-end gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4"
      >
        <Field label="Arrivée">
          <input
            type="date"
            name="checkIn"
            min={today}
            className={inputClass}
            value={search.checkIn}
            onChange={handleChange}
            required
          />
        </Field>
        <Field label="Départ">
          <input
            type="date"
            name="checkOut"
            min={search.checkIn || today}
            className={inputClass}
            value={search.checkOut}
            onChange={handleChange}
            required
          />
        </Field>
        <Field label="Personnes">
          <input
            type="number"
            name="guests"
            min={1}
            className={inputClass}
            value={search.guests}
            onChange={handleChange}
          />
        </Field>
        <Button type="submit" loading={searching}>
          <Search className="h-4 w-4" />
          Rechercher
        </Button>
      </form>

      {content}

      <Modal
        open={selectedRoom !== null}
        title={`Réserver la chambre ${selectedRoom?.number ?? ""}`}
        onClose={closeBooking}
      >
        {selectedRoom && result && (
          <form onSubmit={handleBook} className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              <p className="mb-1">
                Du <strong>{formatDate(result.checkIn)}</strong> au{" "}
                <strong>{formatDate(result.checkOut)}</strong> · {result.nights} nuit(s)
              </p>
              <p className="mb-1">{result.guests} personne(s)</p>
              <p className="mb-0 text-base font-semibold text-slate-900">
                Total : {formatPrice(selectedRoom.totalPrice)}
              </p>
            </div>

            {clients.length === 0 ? (
              <p className="text-sm text-slate-600">
                Aucun client enregistré.{" "}
                <Link to="/clients" className="font-medium text-blue-600 hover:underline">
                  Créez d'abord un client
                </Link>
                .
              </p>
            ) : (
              <Field label="Client">
                <select
                  className={inputClass}
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                >
                  <option value="">-- Choisir un client --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.email})
                    </option>
                  ))}
                </select>
              </Field>
            )}

            {bookingError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {bookingError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={closeBooking}>
                Annuler
              </Button>
              <Button type="submit" loading={booking} disabled={clients.length === 0}>
                Confirmer la réservation
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}