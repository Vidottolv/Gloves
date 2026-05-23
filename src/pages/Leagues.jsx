import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Users, Plus, Trophy, Target, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

const typeLabels = { points: "Por Pontos", weeks: "Por Semanas" };

export default function Leagues() {
    const [leagues, setLeagues] = useState([]);
    const [myMemberships, setMyMemberships] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [creating, setCreating] = useState(false);
    const [joinCode, setJoinCode] = useState("");
    const [form, setForm] = useState({ name: "", description: "", type: "weeks", target_points: 100, duration_weeks: 6 });

    useEffect(() => {
        async function load() {
            const me = await base44.auth.me();
            setUser(me);
            const [lgs, mems] = await Promise.all([
                base44.entities.League.list("-created_date", 50),
                base44.entities.LeagueMember.filter({ user_email: me.email }),
            ]);
            setLeagues(lgs);
            setMyMemberships(mems);
            setLoading(false);
        }
        load();
    }, []);

    async function createLeague() {
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        const league = await base44.entities.League.create({
            ...form,
            invite_code: code,
            start_date: new Date().toISOString(),
        });
        await base44.entities.LeagueMember.create({
            league_id: league.id,
            user_email: user.email,
            user_name: user.full_name,
            total_points: 0,
        });
        setLeagues((prev) => [league, ...prev]);
        setMyMemberships((prev) => [...prev, { league_id: league.id, user_email: user.email }]);
        setCreating(false);
        toast.success(`Liga criada! Código: ${code}`);
    }

    async function joinLeague() {
        if (!joinCode) return;
        const found = leagues.find((l) => l.invite_code === joinCode.toUpperCase());
        if (!found) {
            toast.error("Código não encontrado");
            return;
        }
        const alreadyMember = myMemberships.some((m) => m.league_id === found.id);
        if (alreadyMember) {
            toast.error("Você já está nesta liga");
            return;
        }
        await base44.entities.LeagueMember.create({
            league_id: found.id,
            user_email: user.email,
            user_name: user.full_name,
            total_points: 0,
        });
        setMyMemberships((prev) => [...prev, { league_id: found.id, user_email: user.email }]);
        setJoinCode("");
        toast.success("Você entrou na liga!");
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            </div>
