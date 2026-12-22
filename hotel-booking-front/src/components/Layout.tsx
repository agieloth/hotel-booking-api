import { NavLink, Outlet } from "react-router-dom";
import { 
    BedDouble, 
    CalendarCheck, 
    CalendarRange,
    Hotel, 
    LayoutDashboard,
    Search, 
    Users 
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Toaster } from 'sonner'; // pour les notifs

interface NavItem {
    to: string;
    label: string;
    icon: LucideIcon;
}

const navItems: NavItem[] = [
    { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { to: '/rooms', label: 'Chambres', icon: BedDouble },
    { to: '/clients', label: 'Clients', icon: Users },
    { to: '/availability', label: 'Disponibilités', icon: Search },
    { to: '/reservations', label: 'Réservations', icon: CalendarCheck },
    { to: '/planning', label: 'Planning', icon: CalendarRange },
];

export default function Layout() {
    return (
        <div className="flex min-h-screen bg-slate-50 text-slate-800">
            <Toaster richColors position="top-right" />
            <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-slate-900 text-slate-300">
                <div className="flex items-center gap-2 px-6 py-5 text-white">
                    <Hotel className="h-6 w-6 text-blue-400" />
                    <span className="text-lg font-semibold">HotelBooking</span>
                </div>

                <nav className="flex flex-col gap-1 px-3">
                    {navItems.map(({ to, label, icon: Icon}) => (
                        <NavLink
                            key={to}
                            to={to}
                            className={({ isActive }) => 
                                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                                    isActive
                                        ? 'bg-blue-600 text-white'
                                        : 'hover:bg-slate-800 hover:text-white'
                                }`
                            }
                        >
                            <Icon className="h-5 w-5" />
                            {label}
                        </NavLink>
                    ))}
                </nav>
            </aside>

            <main className="flex-1 overflow-x-auto p-8">
                <div className="mx-auto max-w-5xl">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}