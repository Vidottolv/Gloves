import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Trophy, Crown, Medal, TrendingUp } from "lucide-react";

export default function Rankings() {
    const [stats, setStats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        base44.entities.UserStats.list("-total_points", 100).then((data) => {
            setStats(data);
            setLoading(false);
        });
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Trophy className="w-6 h-6 text-primary" />
                <h1 className="font-heading text-2xl font-bold">Ranking Global</h1>
            </div>

            {/* Top 3 podium */}
            {stats.length >= 3 && (
                <div className="grid grid-cols-3 gap-3">
                    {[stats[1], stats[0], stats[2]].map((s, idx) => {
                        const place = idx === 0 ? 2 : idx === 1 ? 1 : 3;
                        const heights = ["h-28", "h-36", "h-24"];
                        const colors = ["bg-gray-400/20 text-gray-300", "bg-yellow-500/20 text-yellow-400", "bg-orange-500/20 text-orange-400"];
                        return (
                            <div key={s.id} className="flex flex-col items-center justify-end">
                                <div className="text-center mb-2">
                                    <div className="font-heading font-bold text-sm">{s.user_name || "Anônimo"}</div>
                                    <div className="text-primary font-heading font-bold">{s.total_points} pts</div>
                                </div>
                                <div className={`${heights[idx]} w-full rounded-t-xl ${colors[idx]} flex items-start justify-center pt-3`}>
                                    {place === 1 ? <Crown className="w-6 h-6" /> : <Medal className="w-5 h-5" />}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Full list */}
            <div className="bg-card border border-border rounded-xl divide-y divide-border overflow-hidden">
                {stats.map((s, i) => (
                    <div key={s.id} className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-3">
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                                    i === 1 ? "bg-gray-400/20 text-gray-300" :
                                        i === 2 ? "bg-orange-500/20 text-orange-400" :
                                            "bg-secondary text-muted-foreground"
                                }`}>
                                {i + 1}
                            </span>
                            <div>
                                <div className="font-medium text-sm">{s.user_name || s.user_email}</div>
                                <div className="text-[10px] text-muted-foreground">
                                    {s.events_participated || 0} eventos • {s.total_predictions || 0} palpites
                                </div>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="font-heading font-bold text-primary">{s.total_points || 0}</div>
                            <div className="text-[10px] text-muted-foreground">pts</div>
                        </div>
                    </div>
                ))}
                {stats.length === 0 && (
                    <div className="p-12 text-center text-muted-foreground">
                        <TrendingUp className="w-8 h-8 mx-auto mb-3 opacity-30" />
                        Nenhum dado de ranking ainda. Participe de eventos para aparecer aqui!
                    </div>
                )}
            </div>
        </div>
    );
}