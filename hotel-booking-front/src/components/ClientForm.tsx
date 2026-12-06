import { useState } from "react";
import type { ChangeEvent, FormEvent } from 'react';
import type { Client, ClientFormData } from '../types/client';

interface ClientFormProps {
    initialClient: Client | null;
    error: string | null;
    onSubmit: (data: ClientFormData) => Promise<void>;
    onCancel: () => void;
}

const emptyForm: ClientFormData = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
};

export default function ClientForm({
    initialClient,
    error,
    onSubmit,
    onCancel,
}: ClientFormProps) {
    const [formData, setFormData] = useState<ClientFormData>(
        initialClient
            ? {
                firstName: initialClient.firstName,
                lastName: initialClient.lastName,
                email: initialClient.email,
                phone: initialClient.phone,
            }
            : emptyForm,
    );

    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await onSubmit(formData);
        } finally {
            setSubmitting(false);
        }
    };

    return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>
        {initialClient
          ? `Modifier ${initialClient.firstName} ${initialClient.lastName}`
          : 'Nouveau client'}
      </h2>

      <label>
        Prénom
        <input name="firstName" value={formData.firstName} onChange={handleChange} />
      </label>

      <label>
        Nom
        <input name="lastName" value={formData.lastName} onChange={handleChange} />
      </label>

      <label>
        Email
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />
      </label>

      <label>
        Téléphone
        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} />
      </label>

      {error && <p className="error">{error}</p>}

      <div className="actions">
        <button type="submit" disabled={submitting}>
          {submitting ? 'Enregistrement...' : 'Enregistrer'}
        </button>
        <button type="button" className="secondary" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}