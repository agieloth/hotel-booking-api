import { Loader2 } from "lucide-react";

export default function Spinner({ label = 'Chargement...'}: { label?: string}) {
    return (
        <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin" />
            {label}
        </div>
    );
}