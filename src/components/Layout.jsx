import { Outlet, Link, useLocation } from "react-router-dom";
import { Swords, Trophy, BarChart3, Users, Home, Newspaper } from "lucide-react";

const navItems = [
    { path: "/", label: "Início", icon: Home },
    { path: "/events", label: "Eventos", icon: Swords },
    { path: "/leagues", label: "Ligas", icon: Users },
    { path: "/rankings", label: "Ranking", icon: Trophy },
    { path: "/stats", label: "Estatísticas", icon: BarChart3 },
    { path: "/news", label: "Notícias", icon: Newspaper },
];

export default function Layout() {
    const location = useLocation();

    return (
        <div className="min-h-screen bg-background font-body">
            {/* Desktop header */}
            <header className="hidden md:block border-b border-border sticky top-0 z-50 bg-background/80 backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                            <Swords className="w-5 h-5 text-primary-foreground" />
                        </div>
                        <span className="font-heading text-xl font-bold text-foreground tracking-tight">GLOVES</span>
                    </Link>
                    <nav className="flex items-center gap-1">
                        {navItems.map(({ path, label, icon: Icon }) => {
                            const active = path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
                            return (
                                <Link
                                    key={path}
                                    to={path}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${active
                                            ? "bg-primary/10 text-primary"
                                            : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-6xl mx-auto px-4 md:px-6 pb-24 md:pb-8 pt-6">
                <Outlet />
            </main>

            {/* Mobile bottom nav */}
            <nav className="md:hidden fixed bottom-0 inset-x-0 bg-background/90 backdrop-blur-xl border-t border-border z-50">
                <div className="flex justify-around py-2">
                    {navItems.map(({ path, label, icon: Icon }) => {
                        const active = path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);
                        return (
                            <Link
                                key={path}
                                to={path}
                                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${active ? "text-primary" : "text-muted-foreground"
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span>{label}</span>
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}