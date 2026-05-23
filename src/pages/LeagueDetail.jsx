import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Trophy, Crown, Medal } from "lucide-react";

const typeLabels = { points: "Por Pontos", weeks: "Por Semanas" };

export default function LeagueDetail() {
    const { leagueId } = useParams();
    const [league, setLeague] = useState(null);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const [lg, mems] = await Promise.all([
                base44.entities.League.get(leagueId),
                base44.entities.LeagueMember.filter({ league_id: leagueId }),
            ]);
            setLeague(lg);
            setMembers(mems.sort((a, b) => (b.total_points || 0) - (a.total_points || 0)));
            setLoading(false);
        }
        load();
    }, [leagueId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Link to="/leagues" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
                <ArrowLeft className="w-4 h-4" /> Voltar às ligas
            </Link>

            <div className="bg-card border border-border rounded-xl p-6">
                <div className="flex items-center gap-3 mb-2">
                    <Trophy className="w-6 h-6 text-primary" />
                    <h1 className="font-heading text-2xl font-bold">{league.name}</h1>
                </div>
                {league.description && <p className="text-muted-foreground text-sm">{league.description}</p>}
                <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
                    <span className="bg-secondary px-2 py-1 rounded">{typeLabels[league.type]}</span>
                    {league.type === "points" && <span className="bg-secondary px-2 py-1 rounded">Meta: {league.target_points} pts</span>}
                    {league.type === "weeks" && <span className="bg-secondary px-2 py-1 rounded">{league.duration_weeks} semanas</span>}
                    <span className="bg-secondary px-2 py-1 rounded">Código: {league.invite_code}</span>
                </div>
            </div>

            <section>
                <h2 className="font-heading text-lg font-semibold mb-3">Classificação</h2>
                <div className="bg-card border border-border rounded-xl divide-y divide-border overflow-hidden">
                    {members.map((member, i) => (
                        <div key={member.id} className="flex items-center justify-between p-4">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                                        i === 1 ? "bg-gray-400/20 text-gray-300" :
                                            i === 2 ? "bg-orange-500/20 text-orange-400" :
                                                "bg-secondary text-muted-foreground"
                                    }`}>
                                    {i === 0 ? <Crown className="w-4 h-4" /> : i < 3 ? <Medal className="w-4 h-4" /> : i + 1}
                                </div>
                                <span className="font-medium text-sm">{member.user_name || member.user_email}</span>
                            </div>
                            <span className="font-heading font-bold text-primary">{member.total_points || 0} pts</span>
                        </div>
                    ))}
                    {members.length === 0 && (
                        <div className="p-8 text-center text-muted-foreground">Nenhum membro ainda.</div>
                    )}
                </div>
            </section>
        </div>
    );
}