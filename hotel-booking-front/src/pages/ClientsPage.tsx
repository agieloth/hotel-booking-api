import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { api } from "../api/api";
import { getErrorMessage } from "../api/errors";
import ClientForm from "../components/ClientForm";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import IconButton from "../components/ui/IconButton";
import Modal from "../components/ui/Modal";
import PageHeader from "../components/ui/PageHeader";
import Spinner from "../components/ui/Spinner";
import { inputClass, tdClass, thClass } from "../components/ui/styles";
import type { Client, ClientFormData } from "../types/client";

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get<Client[]>("/clients")
      .then((res) => setClients(res.data))
      .catch((err) => setLoadError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const openCreate = () => {
    setEditingClient(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (client: Client) => {
    setEditingClient(client);
    setFormError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingClient(null);
    setFormError(null);
  };

  const handleSubmit = async (data: ClientFormData) => {
    setFormError(null);
    try {
      if (editingClient) {
        const res = await api.patch<Client>(`/clients/${editingClient.id}`, data);
        setClients((prev) =>
          prev.map((c) => (c.id === res.data.id ? res.data : c)),
        );
        toast.success(`Client ${res.data.firstName} ${res.data.lastName} modifié`);
      } else {
        const res = await api.post<Client>("/clients", data);
        setClients((prev) => [...prev, res.data]);
        toast.success(`Client ${res.data.firstName} ${res.data.lastName} ajouté`);
      }
      closeForm();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!clientToDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/clients/${clientToDelete.id}`);
      setClients((prev) => prev.filter((c) => c.id !== clientToDelete.id));
      toast.success(
        `Client ${clientToDelete.firstName} ${clientToDelete.lastName} supprimé`,
      );
    } catch (err) {
      // erreur 409 si le client a des réservations
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
      setClientToDelete(null);
    }
  };

  const term = search.trim().toLowerCase();
  const filteredClients = clients
    .filter((c) =>
      `${c.firstName} ${c.lastName} ${c.email} ${c.phone}`
        .toLowerCase()
        .includes(term),
    )
    .sort((a, b) => a.lastName.localeCompare(b.lastName));

  let content;

  if (loading) {
    content = <Spinner />;
  } else if (loadError) {
    content = (
      <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
        {loadError}
      </p>
    );
  } else if (clients.length === 0) {
    content = (
      <EmptyState
        icon={Users}
        title="Aucun client pour le moment"
        description="Ajoutez votre premier client pour pouvoir créer des réservations."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Ajouter un client
          </Button>
        }
      />
    );
  } else {
    content = (
      <>
        <div className="mb-4 max-w-sm">
          <input
            type="search"
            placeholder="Rechercher par nom, email ou téléphone"
            className={inputClass}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredClients.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Aucun client ne correspond à « {search} ».
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className={thClass}>Nom</th>
                  <th className={thClass}>Email</th>
                  <th className={thClass}>Téléphone</th>
                  <th className={thClass}>Inscrit le</th>
                  <th className={`${thClass} text-right`}>Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50">
                    <td className={`${tdClass} font-medium text-slate-900`}>
                      {client.firstName} {client.lastName}
                    </td>
                    <td className={tdClass}>{client.email}</td>
                    <td className={tdClass}>{client.phone}</td>
                    <td className={tdClass}>
                      {new Date(client.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className={tdClass}>
                      <div className="flex justify-end gap-1">
                        <IconButton label="Modifier" onClick={() => openEdit(client)}>
                          <Pencil className="h-4 w-4" />
                        </IconButton>
                        <IconButton
                          label="Supprimer"
                          tone="danger"
                          onClick={() => setClientToDelete(client)}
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
        )}
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Clients"
        description="Gérez les clients de l'hôtel et leurs coordonnées."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Ajouter un client
          </Button>
        }
      />

      {content}

      <Modal
        open={formOpen}
        title={
          editingClient
            ? `Modifier ${editingClient.firstName} ${editingClient.lastName}`
            : "Nouveau client"
        }
        onClose={closeForm}
      >
        <ClientForm
          key={editingClient?.id ?? "new"}
          initialClient={editingClient}
          error={formError}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmDialog
        open={clientToDelete !== null}
        title="Supprimer le client"
        message={`Voulez-vous vraiment supprimer ${clientToDelete?.firstName ?? ""} ${clientToDelete?.lastName ?? ""} ? Cette action est définitive.`}
        confirmLabel="Supprimer"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setClientToDelete(null)}
      />
    </>
  );
}