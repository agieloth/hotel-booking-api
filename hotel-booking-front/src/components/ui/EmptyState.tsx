import type { ReactNode} from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
}

export default function EmptyState({
    icon: Icon,
    title,
    description,
    action,
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <Icon className="h-10 w-10 text-slate-400" />
            <h3 className="m-3 font-semibold text-slate-800">{title}</h3>
            {description && (
                <p className="mb-0 mt-1 text-sm text-slate-500">{description}</p>
            )}
            {action && <div className='mt-4'>{action}</div>}
        </div>
    );
}
