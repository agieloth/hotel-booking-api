import type { ButtonHTMLAttributes } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    label: string;
    tone?: 'default' | 'danger';
}

const tones = {
    default: 'text-slate-500 hover:bg-slate-100 hover:text-slate-800',
    danger: 'text-slate-500 hover:bg-red-50 hover:text-red-600',
};

export default function IconButton({
    label,
    tone = 'default',
    className = '',
    children,
    ...props
}: IconButtonProps) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            className={`rounded-lg bg-transparent p-2 transition-colors ${tones[tone]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}