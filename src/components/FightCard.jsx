import { useState } from "react";
import { Swords } from "lucide-react";

const methodLabels = { knockout: "Nocaute", submission: "Finalização", decision: "Decisão" };
const rounds = [1, 2, 3, 4, 5];

export default function FightCard({ fight, prediction, onPredict, locked, showResult }) {
    const [selectedWinner, setSelectedWinner] = useState(prediction?.predicted_winner || "");
    const [selectedRound, setSelectedRound] = useState(prediction?.predicted_round || null);
    const [selectedMethod, setSelectedMethod] = useState(prediction?.predicted_method || "");

    const canPredict = !locked && fight.status === "scheduled";

    function handleSubmit() {
        if (!selectedWinner || !selectedRound || !selectedMethod) return;
        onPredict({
            fight_id: fight.id,
            predicted_winner: selectedWinner,
            predicted_round: selectedRound,
            predicted_method: selectedMethod,
        });
    }

    const hasPrediction = prediction && prediction.predicted_winner;

    return (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Fight header */}
            <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                        {fight.weight_class} {fight.is_main_event && "• Main Event"}
                    </span>
                    {showResult && fight.status === "finished" && (
                        <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                            {hasPrediction ? `+${prediction.points_earned || 0} pts` : "Sem palpite"}
                        </span>
                    )}
                </div>

                {/* Fighters */}
                <div className="flex items-center justify-between gap-4">
                    <button
                        disabled={!canPredict}
                        onClick={() => canPredict && setSelectedWinner(fight.fighter1)}
                        className={`flex-1 text-center p-3 rounded-lg transition-all ${selectedWinner === fight.fighter1
                                ? "bg-primary/15 border border-primary/40 text-primary"
                                : "bg-secondary hover:bg-secondary/80"
                            } ${!canPredict ? "cursor-default" : "cursor-pointer"}`}
                    >
                        <div className="font-heading font-semibold text-sm">{fight.fighter1}</div>
                        {showResult && fight.winner === fight.fighter1 && (
                            <span className="text-[10px] text-green-400 font-medium">VENCEDOR</span>
                        )}
                    </button>

                    <Swords className="w-5 h-5 text-muted-foreground shrink-0" />

                    <button
                        disabled={!canPredict}
                        onClick={() => canPredict && setSelectedWinner(fight.fighter2)}
                        className={`flex-1 text-center p-3 rounded-lg transition-all ${selectedWinner === fight.fighter2
                                ? "bg-primary/15 border border-primary/40 text-primary"
                                : "bg-secondary hover:bg-secondary/80"
                            } ${!canPredict ? "cursor-default" : "cursor-pointer"}`}
                    >
                        <div className="font-heading font-semibold text-sm">{fight.fighter2}</div>
                        {showResult && fight.winner === fight.fighter2 && (
                            <span className="text-[10px] text-green-400 font-medium">VENCEDOR</span>
                        )}
                    </button>
                </div>
            </div>

            {/* Prediction controls */}
            {canPredict && selectedWinner && (
                <div className="p-4 space-y-3">
                    <div>
                        <label className="text-xs text-muted-foreground mb-1.5 block">Round</label>
                        <div className="flex gap-2">
                            {rounds.map((r) => (
                                <button
                                    key={r}
                                    onClick={() => setSelectedRound(r)}
                                    className={`w-10 h-10 rounded-lg text-sm font-medium transition-colors ${selectedRound === r
                                            ? "bg-accent text-accent-foreground"
                                            : "bg-secondary text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    R{r}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-muted-foreground mb-1.5 block">Método</label>
                        <div className="flex gap-2">
                            {Object.entries(methodLabels).map(([key, label]) => (
                                <button
                                    key={key}
                                    onClick={() => setSelectedMethod(key)}
                                    className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${selectedMethod === key
                                            ? "bg-chart-3 text-white"
                                            : "bg-secondary text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={!selectedWinner || !selectedRound || !selectedMethod}
                        className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-40"
                    >
                        {hasPrediction ? "Atualizar Palpite" : "Confirmar Palpite"}
                    </button>
                </div>
            )}

            {/* Show existing prediction when locked */}
            {!canPredict && hasPrediction && (
                <div className="p-4 bg-secondary/50">
                    <div className="text-xs text-muted-foreground mb-1">Seu palpite:</div>
                    <div className="text-sm font-medium">
                        {prediction.predicted_winner} • R{prediction.predicted_round} • {methodLabels[prediction.predicted_method]}
                    </div>
                </div>
            )}

            {/* Show result */}
            {showResult && fight.status === "finished" && fight.winner && (
                <div className="p-4 bg-primary/5 border-t border-border">
                    <div className="text-xs text-muted-foreground mb-1">Resultado:</div>
                    <div className="text-sm font-medium">
                        {fight.winner} • R{fight.round} • {methodLabels[fight.method]}
                    </div>
                </div>
            )}
        </div>
    );
}