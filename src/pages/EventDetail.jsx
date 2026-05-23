import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Clock, Lock } from "lucide-react";
import moment from "moment";
import FightCard from "../components/FightCard";
import { toast } from "sonner";

export default function EventDetail() {
    const { eventId } = useParams();
    const [event, setEvent] = useState(null);
    const [fights, setFights] = useState([]);
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        async function load() {
            const [evt, fts, me] = await Promise.all([
                base44.entities.Event.get(eventId),
                base44.entities.Fight.filter({ event_id: eventId }),
                base44.auth.me(),
            ]);
            setEvent(evt);
            setFights(fts);
            setUser(me);
            const preds = await base44.entities.Prediction.filter({
                event_id: eventId,
                user_email: me.email,
            });
            setPredictions(preds);
            setLoading(false);
        }
        load();
    }, [eventId]);

    async function handlePredict(data) {
        const existing = predictions.find((p) => p.fight_id === data.fight_id);
        if (existing) {
            await base44.entities.Prediction.update(existing.id, data);
            setPredictions((prev) =>
                prev.map((p) => (p.id === existing.id ? { ...p, ...data } : p))
            );
        } else {
            const created = await base44.entities.Prediction.create({
                ...data,
                event_id: eventId,
                user_email: user.email,
            });
            setPredictions((prev) => [...prev, created]);
        }
        toast.success("Palpite salvo!");
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    const locked = event.status !== "upcoming";
    const isFinished = event.status === "finished";
    const timeUntilLock = moment(event.lock_time).diff(moment());
    const lockSoon = timeUntilLock > 0 && timeUntilLock < 3600000;

    return (
        <div className="space-y-6">
            <Link to="/events" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-4 h-4" /> Voltar aos eventos
            </Link>

            <div className="bg-card border border-border rounded-xl p-6">
                <span className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    {event.organization}
                </span>
                <h1 className="font-heading text-2xl md:text-3xl font-bold mt-2">{event.name}</h1>
                <p className="text-muted-foreground mt-1">
                    {moment(event.event_date).format("dddd, DD [de] MMMM [de] YYYY • HH:mm")}
                </p>
                <div className="flex items-center gap-2 mt-3">
                    {locked ? (
                        <span className="inline-flex items-center gap-1 text-xs text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded-full">
                            <Lock className="w-3 h-3" /> Palpites encerrados
                        </span>
                    ) : lockSoon ? (
                        <span className="inline-flex items-center gap-1 text-xs text-orange-400 bg-orange-400/10 px-2 py-1 rounded-full animate-pulse">
                            <Clock className="w-3 h-3" /> Encerra em breve!
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
                            <Clock className="w-3 h-3" /> Aberto até {moment(event.lock_time).format("DD/MM HH:mm")}
                        </span>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                <h2 className="font-heading text-lg font-semibold">Card de Lutas ({fights.length})</h2>
                {fights.length === 0 ? (
                    <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
                        Lutas ainda não foram adicionadas.
                    </div>
                ) : (
                    fights
                        .sort((a, b) => (b.is_main_event ? 1 : 0) - (a.is_main_event ? 1 : 0))
                        .map((fight) => (
                            <FightCard
                                key={fight.id}
                                fight={fight}
                                prediction={predictions.find((p) => p.fight_id === fight.id)}
                                onPredict={handlePredict}
                                locked={locked}
                                showResult={isFinished}
                            />
                        ))
                )}
            </div>
        </div>
    );
}