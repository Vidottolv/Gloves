import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Swords, ChevronRight, Trophy, Target, Flame } from "lucide-react";
import moment from "moment";

export default function Home() {
    const [events, setEvents] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const [evts, user] = await Promise.all([
                base44.entities.Event.list("-event_date", 5),
                base44.auth.me(),
            ]);
            setEvents(evts);
            const userStats = await base44.entities.UserStats.filter({ user_email: user.email });
            if (userStats.length > 0) setStats(userStats[0]);
            setLoading(false);
        }
        load();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    const upcoming = events.filter((e) => e.status === "upcoming" || e.status === "locked");
    const finished = events.filter((e) => e.status === "finished");

    return (
        <div className="space-y-8">
            {/* Hero */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-card to-card border border-border p-8 md:p-12">
                <div className="absolute top-4 right-4 opacity-10">
                    <Swords className="w-32 h-32 text-primary" />
                </div>
                <h1 className="font-heading text-3xl md:text-5xl font-bold tracking-tight mb-3">
                    <span className="text-primary">GLOVES</span>
                </h1>
                <p className="text-muted-foreground text-lg max-w-md mb-6">
                    Faça seus palpites nas lutas de UFC e LFA. Acerte o vencedor, round e método para somar pontos!
                </p>
                <div className="flex gap-3">
                    <Link
                        to="/events"
                        className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-primary/90 transition-colors"
                    >
                        <Target className="w-4 h-4" /> Ver Eventos
                    </Link>
                    <Link
                        to="/leagues"
                        className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-5 py-2.5 rounded-lg font-medium text-sm hover:bg-secondary/80 transition-colors"
                    >
                        <Trophy className="w-4 h-4" /> Ligas
                    </Link>
                </div>
            </div>

            {/* Stats quick view */}
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { label: "Pontos Totais", value: stats.total_points, icon: Flame },
                        { label: "Eventos", value: stats.events_participated, icon: Swords },
                        { label: "Vencedores Certos", value: stats.correct_winners, icon: Target },
                        { label: "Palpites", value: stats.total_predictions, icon: Trophy },
                    ].map(({ label, value, icon: Icon }) => (
                        <div key={label} className="bg-card border border-border rounded-xl p-4">
                            <Icon className="w-4 h-4 text-primary mb-2" />
                            <div className="font-heading text-2xl font-bold">{value || 0}</div>
                            <div className="text-xs text-muted-foreground">{label}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Upcoming events */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-heading text-lg font-semibold">Próximos Eventos</h2>
                    <Link to="/events" className="text-sm text-primary flex items-center gap-1">
                        Ver todos <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>
                {upcoming.length === 0 ? (
                    <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
                        Nenhum evento próximo no momento.
                    </div>
