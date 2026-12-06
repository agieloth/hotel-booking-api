import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
    return (
        <>
            <header>
                <nav>
                    <NavLink to="/rooms">Chambres</NavLink>
                    <NavLink to="/clients">Clients</NavLink>
                    <NavLink to="/availability">Disponibilités</NavLink>
                    <NavLink to="/reservations">Réservations</NavLink>
                </nav>
            </header>
            <main>
                <Outlet />
            </main>
        </>
    );
}