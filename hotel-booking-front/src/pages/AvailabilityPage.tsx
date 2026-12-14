import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/api';
import { getErrorMessage } from '../api/errors';
import { formatDate } from '../utils/format';
import type { AvailabilityResult, AvailableRoom } from '../types/availability';
import type { Client } from '../types/client';

interface SearchParams {
  checkIn: string;
  checkOut: string;
  guests: number;
}

const today = new Date().toISOString().slice(0, 10);

export default function AvailabilityPage() {
  const [search, setSearch] = useState<SearchParams>({
    checkIn: '',
    checkOut: '',
    guests: 1,
  });
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [clients, setClients] = useState<Client[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<AvailableRoom | null>(null);
  const [clientId, setClientId] = useState('');
  const [booking, setBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Client[]>('/clients')
      .then((res) => setClients(res.data))
      .catch((err) => setBookingError(getErrorMessage(err)));
  }, []);

  const runSearch = async (params: SearchParams) => {
    setSearching(true);
    setSearchError(null);
    try {
      const res = await api.get<AvailabilityResult>('/availability', { params });
      setResult(res.data);
    } catch (err) {
      setResult(null);
      setSearchError(getErrorMessage(err));
    } finally {
      setSearching(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setSearch((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setSuccess(null);
    setSelectedRoom(null);
    setBookingError(null);
    void runSearch(search);
  };

  const handleBook = async (e: FormEvent) => {
    e.preventDefault();
    if (!result || !selectedRoom) return;
    if (!clientId) {
      setBookingError('Choisis un client');
      return;
    }
    setBooking(true);
    setBookingError(null);
    try {
      await api.post('/reservations', {
        clientId: Number(clientId),
        roomId: selectedRoom.id,
        checkIn: result.checkIn,
        checkOut: result.checkOut,
        guests: result.guests,
      });
      setSuccess(
        `Chambre ${selectedRoom.number} réservée du ${formatDate(result.checkIn)} au ${formatDate(result.checkOut)}.`,
      );
      setSelectedRoom(null);
      setClientId('');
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

  return (
    <>
      <h1>Disponibilités</h1>

      <form className="card search" onSubmit={handleSearch}>
        <label>
          Arrivée
          <input
            type="date"
            name="checkIn"
            min={today}
            value={search.checkIn}
            onChange={handleChange}
          />
        </label>
        <label>
          Départ
          <input
            type="date"
            name="checkOut"
            min={search.checkIn || today}
            value={search.checkOut}
            onChange={handleChange}
          />
        </label>
        <label>
          Personnes
          <input
            type="number"
            name="guests"
            min={1}
            value={search.guests}
            onChange={handleChange}
          />
        </label>
        <button type="submit" disabled={searching}>
          {searching ? 'Recherche...' : 'Rechercher'}
        </button>
      </form>

      {searchError && <p className="error">{searchError}</p>}
      {success && (
        <p className="success">
          {success} <Link to="/reservations">Voir les réservations</Link>
        </p>
      )}

      {result && (
        <>
          <h2>{result.rooms.length} chambre(s) disponible(s)</h2>
          <p>
            Du {formatDate(result.checkIn)} au {formatDate(result.checkOut)} –{' '}
            {result.nights} nuit(s) – {result.guests} personne(s)
          </p>

          {result.rooms.length > 0 && (
            <table>
              <thead>
                <tr>
                  <th>Numéro</th>
                  <th>Type</th>
                  <th>Capacité</th>
                  <th>Prix / nuit</th>
                  <th>Total séjour</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {result.rooms.map((room) => (
                  <tr key={room.id}>
                    <td>{room.number}</td>
                    <td>{room.type}</td>
                    <td>{room.capacity}</td>
                    <td>{room.pricePerNight}</td>
                    <td>{room.totalPrice}</td>
                    <td>
                      <button
                        onClick={() => {
                          setSelectedRoom(room);
                          setBookingError(null);
                          setSuccess(null);
                        }}
                      >
                        Réserver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedRoom && (
            <form className="card booking" onSubmit={handleBook}>
              <h2>Réserver la chambre {selectedRoom.number}</h2>
              <p>
                Total : {selectedRoom.totalPrice} pour {result.nights} nuit(s)
              </p>

              {clients.length === 0 ? (
                <p>
                  Aucun client enregistré. <Link to="/clients">Crée d'abord un client</Link>.
                </p>
              ) : (
                <label>
                  Client
                  <select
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
                </label>
              )}

              {bookingError && <p className="error">{bookingError}</p>}

              <div className="actions">
                <button type="submit" disabled={booking || clients.length === 0}>
                  {booking ? 'Réservation...' : 'Confirmer la réservation'}
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setSelectedRoom(null)}
                >
                  Annuler
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </>
  );
}