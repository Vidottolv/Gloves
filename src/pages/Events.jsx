import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Swords, Calendar, Lock, CheckCircle2 } from "lucide-react";
import moment from "moment";

const statusMap = {
    upcoming: { label: "Aberto para palpites", color: "text-green-400", icon: Calendar },
    locked: { label: "Palpites encerrados", color: "text-yellow-400", icon: Lock },
    live: { label: "Ao vivo", color: "text-primary", icon: Swords },
    finished: { label: "Finalizado", color: "text-muted-foreground", icon: CheckCircle2 },
};

export default function Events() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        base44.entities.Event.list("-event_date", 50).then((data) => {
            setEvents(data);
            setLoading(false);
        });
    }, []);

    const filtered = filter === "all" ? events : events.filter((e) => e.organization === filter);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="font-heading text-2xl font-bold">Eventos</h1>
                <div className="flex gap-2">
                    {["all", "UFC", "LFA"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
                                }`}
                        >
                            {f === "all" ? "Todos" : f}
                        </button>
                    ))}
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
                    Nenhum evento encontrado.
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map((event) => {
                        const st = statusMap[event.status] || statusMap.upcoming;
                        const Icon = st.icon;
                        return (
                            <Link
                                key={event.id}
                                to={`/events/${event.id}`}
                                className="block bg-card border border-border rounded-xl p-5 hover:border-primary/40 transition-all group"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                                                {event.organization}
                                            </span>
                                            <span className={`text-[10px] font-medium flex items-center gap-1 ${st.color}`}>
                                                <Icon className="w-3 h-3" /> {st.label}
                                            </span>
                                        </div>
                                        <h3 className="font-heading text-lg font-semibold group-hover:text-primary transition-colors">
                                            {event.name}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            {moment(event.event_date).format("dddd, DD [de] MMMM [de] YYYY • HH:mm")}
                                        </p>
                                    </div>
                                    <Swords className="w-8 h-8 text-muted-foreground/20 group-hover:text-primary/30 transition-colors" />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}