import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BarChart3, Target, Swords, Flame, Award } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

export default function Stats() {
    const [stats, setStats] = useState(null);
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const me = await base44.auth.me();
            const [userStats, preds] = await Promise.all([
                base44.entities.UserStats.filter({ user_email: me.email }),
                base44.entities.Prediction.filter({ user_email: me.email, scored: true }),
            ]);
            if (userStats.length > 0) setStats(userStats[0]);
            setPredictions(preds);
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

    if (!stats) {
        return (
            <div className="space-y-6">
                <h1 className="font-heading text-2xl font-bold">Suas Estatísticas</h1>
                <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
                    <BarChart3 className="w-10 h-10 mx-auto mb-4 opacity-30" />
                    <p>Você ainda não participou de nenhum evento.</p>
                    <p className="text-sm mt-1">Faça palpites para começar a acumular estatísticas!</p>
                </div>
            </div>
        );
    }

    const accuracy = stats.total_predictions > 0
        ? Math.round((stats.correct_winners / stats.total_predictions) * 100)
        : 0;

    const pieData = [
        { name: "Vencedores", value: stats.correct_winners || 0 },
        { name: "Rounds", value: stats.correct_rounds || 0 },
        { name: "Métodos", value: stats.correct_methods || 0 },
    ];
    const COLORS = ["hsl(0, 85%, 55%)", "hsl(25, 95%, 55%)", "hsl(45, 90%, 55%)"];

    const statCards = [
        { label: "Pontos Totais", value: stats.total_points || 0, icon: Flame, color: "text-primary" },
        { label: "Palpites", value: stats.total_predictions || 0, icon: Target, color: "text-accent" },
        { label: "Eventos", value: stats.events_participated || 0, icon: Swords, color: "text-chart-4" },
        { label: "Precisão", value: `${accuracy}%`, icon: Award, color: "text-chart-3" },
    ];

    return (
        <div className="space-y-6">
            <h1 className="font-heading text-2xl font-bold">Suas Estatísticas</h1>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {statCards.map(({ label, value, icon: Icon, color }) => (
                    <div key={label} className="bg-card border border-border rounded-xl p-4">
                        <Icon className={`w-5 h-5 ${color} mb-2`} />
                        <div className="font-heading text-2xl font-bold">{value}</div>
                        <div className="text-xs text-muted-foreground">{label}</div>
                    </div>
                ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
                {/* Pie chart */}
                <div className="bg-card border border-border rounded-xl p-6">
                    <h3 className="font-heading font-semibold mb-4">Acertos por Categoria</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                                {pieData.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i]} />
                                ))}
