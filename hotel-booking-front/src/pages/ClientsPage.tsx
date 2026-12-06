import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { getErrorMessage } from '../api/errors';
import ClientForm from '../components/ClientForm';
import type { Client, ClientFormData } from '../types/client';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Client[]>('/clients')
      .then((res) => setClients(res.data))
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setEditingClient(null);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (client: Client) => {
    setEditingClient(client);
    setFormError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingClient(null);
    setFormError(null);
  };

  const handleSubmit = async (data: ClientFormData) => {
    setFormError(null);
    try {
      if (editingClient) {
        const res = await api.patch<Client>(`/clients/${editingClient.id}`, data);
        setClients((prev) => prev.map((c) => (c.id === res.data.id ? res.data : c)));
      } else {
        const res = await api.post<Client>('/clients', data);
        setClients((prev) => [...prev, res.data]);
      }
      closeForm();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const handleDelete = async (client: Client) => {
    if (!window.confirm(`Supprimer ${client.firstName} ${client.lastName} ?`)) return;
    setActionError(null);
    try {
      await api.delete(`/clients/${client.id}`);
      setClients((prev) => prev.filter((c) => c.id !== client.id));
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  if (loading) return <p>Chargement...</p>;
  if (loadError) return <p className="error">{loadError}</p>;

  const term = search.trim().toLowerCase();
  const filteredClients = clients.filter((c) =>
    `${c.firstName} ${c.lastName} ${c.email}`.toLowerCase().includes(term),
  );

  return (
    <>
      <div className="toolbar">
        <h1>Clients</h1>
        {!showForm && <button onClick={openCreate}>Ajouter un client</button>}
      </div>

      {showForm && (
        <ClientForm
          key={editingClient?.id ?? 'new'}
          initialClient={editingClient}
          error={formError}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {actionError && <p className="error">{actionError}</p>}

      <p>
        <input
          type="search"
          placeholder="Rechercher par nom ou email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </p>

      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Téléphone</th>
            <th>Inscrit le</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredClients.map((client) => (
            <tr key={client.id}>
              <td>
                {client.firstName} {client.lastName}
              </td>
              <td>{client.email}</td>
              <td>{client.phone}</td>
              <td>{new Date(client.createdAt).toLocaleDateString('fr-FR')}</td>
              <td className="actions">
                <button className="secondary" onClick={() => openEdit(client)}>
                  Modifier
                </button>
                <button className="danger" onClick={() => handleDelete(client)}>
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filteredClients.length === 0 && <p>Aucun client trouvé.</p>}
    </>
  );
}