import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { Room, RoomFormData } from "../types/room";

interface RoomFormProps {
    initialRoom: Room | null;
    error: string | null;
    onSubmit: (data: RoomFormData) => Promise<void>;
    onCancel: () => void;
}

const emptyForm: RoomFormData = {
    number: '',
    type: 'simple',
    capacity: 1,
    pricePerNight: 0,
    isActive: true,
};

export default function RoomForm({
    initialRoom,
    error,
    onSubmit,
    onCancel,
}: RoomFormProps) {
    const [formData, setFormData] = useState<RoomFormData>(
        initialRoom
            ? {
                number: initialRoom.number,
                type: initialRoom.type,
                capacity: initialRoom.capacity,
                pricePerNight: initialRoom.pricePerNight,
                isActive: initialRoom.isActive,
            }
            : emptyForm,
    );
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]:
                type === 'checkbox'
                ? (e.target as HTMLInputElement).checked
                : type === 'number'
                    ? Number(value)
                    : value,
        }));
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
            <h2>{initialRoom ? 'Modifier la chambre ${initialRoom.number}' : 'Nouvelle chambre'}</h2>

            <label>
                Numéro
                <input name="number" value={formData.number} onChange={handleChange} />
            </label>

            <label>
                Type
                <select name="type" value={formData.type} onChange={handleChange}>
                    <option value="simple">Simple</option>
                    <option value="double">Double</option>
                    <option value="suite">Suite</option>
                </select>
            </label>

            <label>
                Capacité (personnes)
                <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                />
            </label>

            <label>
                Prix par nuit
                <input
                    type="number"
                    name="pricePerNight"
                    value={formData.pricePerNight}
                    onChange={handleChange}
                />
            </label>

            <label className="inline">
                <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                />
                Chambre active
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