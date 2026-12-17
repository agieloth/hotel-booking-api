import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Button from './ui/Button';
import Field from './ui/Field';
import { inputClass } from './ui/styles';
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
        <form onSubmit={handleSubmit} className="space-y-4">

            <Field label="Numéro">
                <input 
                    name="number"
                    placeholder="Ex. 101"
                    className={inputClass}
                    value={formData.number} 
                    onChange={handleChange}
                />
            </Field>

            <Field label="Type">
                <select 
                    name="type"
                    className={inputClass}
                    value={formData.type}
                    onChange={handleChange}
                >
                    <option value="simple">Simple</option>
                    <option value="double">Double</option>
                    <option value="suite">Suite</option>
                </select>
            </Field>

            <div className="grid grid-cols-2 gap-4">
                <Field label="Capacité (personnes)">
                    <input 
                        type="number"
                        name="capacity"
                        min={1}
                        className={inputClass}
                        value={formData.capacity}
                        onChange={handleChange}
                    />
                </Field>

                <Field label="Prix par nuit">
                    <input 
                        type="number" 
                        name="pricePerNight"
                        min={0}
                        className={inputClass}
                        value={formData.pricePerNight}
                        onChange={handleChange}
                    />
                </Field>
            </div>
        
            <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                    type="checkbox"
                    name="isActive"
                    className="h-4 w-4 p-0 accent-blue-600"
                    checked={formData.isActive}
                    onChange={handleChange}
                />
                Chambre active (réservable)
            </label>

            {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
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