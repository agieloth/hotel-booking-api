import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Client, ClientFormData } from "../types/client";
import Button from "./ui/Button";
import Field from "./ui/Field";
import { inputClass } from "./ui/styles";

interface ClientFormProps {
  initialClient: Client | null;
  error: string | null;
  onSubmit: (data: ClientFormData) => Promise<void>;
  onCancel: () => void;
}

const emptyForm: ClientFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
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
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Prénom">
          <input
            name="firstName"
            placeholder="Ex. Awa"
            className={inputClass}
            value={formData.firstName}
            onChange={handleChange}
          />
        </Field>

        <Field label="Nom">
          <input
            name="lastName"
            placeholder="Ex. Koné"
            className={inputClass}
            value={formData.lastName}
            onChange={handleChange}
          />
        </Field>
      </div>

      <Field label="Email">
        <input
          type="email"
          name="email"
          placeholder="exemple@mail.com"
          className={inputClass}
          value={formData.email}
          onChange={handleChange}
        />
      </Field>

      <Field label="Téléphone">
        <input
          type="tel"
          name="phone"
          placeholder="Ex. 0601020304"
          className={inputClass}
          value={formData.phone}
          onChange={handleChange}
        />
      </Field>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" loading={submitting}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}
