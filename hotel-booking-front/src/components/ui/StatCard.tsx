import type { ReactNode } from 'react';
import type { LucideIcon } from "lucide-react";

type Tone = "blue" | "green" | "amber" | "violet";

const tones: Record<Tone, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    violet: "bg-violet-50 text-violet-600",
};

interface StatCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    tone?: Tone;
    hint?: string;
    children?: ReactNode;
}

export default function StatCard({
    label,
    value,
    icon: Icon,
    tone = "blue",
    hint,
    children,
}: StatCardProps) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="mb-0 text-sm font-medium text-slate-500">{label}</p>
                    <p className="mb-0 mt-1 text-3xl font-bold text-slate-900">{value}</p>
                </div>
                <div className={`rounded-lg p-2.5 ${tones[tone]}`}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>
            {hint && <p className="mb-0 mt-2 text-xs text-slate-500">{hint}</p>}
            {children}
        </div>
    );
}