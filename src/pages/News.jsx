import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Newspaper, RefreshCw, ExternalLink, Tag, Loader2 } from "lucide-react";

const CATEGORIES = ["Todos", "UFC", "LFA", "Resultados", "Entrevistas", "Rankings"];

export default function News() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeCategory, setActiveCategory] = useState("Todos");
    const [selected, setSelected] = useState(null);

    const fetchNews = useCallback(async (force = false) => {
        if (force) setRefreshing(true);
        else setLoading(true);

        const result = await base44.integrations.Core.InvokeLLM({
            prompt: `Você é um jornalista especialista em MMA. Retorne as 12 notícias mais recentes e relevantes sobre UFC e MMA em geral (inclua LFA quando possível). Para cada notícia inclua: título, resumo (2-3 frases em português), categoria (UFC, LFA, Resultados, Entrevistas ou Rankings), data aproximada e um slug de url fictício. Foque em: próximos eventos, resultados recentes, novidades de contratos/cortes, rankings e entrevistas. Seja específico com nomes reais de lutadores e eventos reais de 2025/2026.`,
            add_context_from_internet: true,
            response_json_schema: {
                type: "object",
                properties: {
                    articles: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                id: { type: "string" },
                                title: { type: "string" },
                                summary: { type: "string" },
                                category: { type: "string" },
                                date: { type: "string" },
                                imageKeyword: { type: "string" },
                                tags: { type: "array", items: { type: "string" } }
                            }
                        }
                    }
                }
            }
        });

        setArticles(result.articles || []);
        setLoading(false);
        setRefreshing(false);
    }, []);

    useEffect(() => {
        fetchNews();
    }, [fetchNews]);

    const filtered = activeCategory === "Todos"
        ? articles
        : articles.filter((a) => a.category === activeCategory);

    const unsplashKeywords = {
        UFC: "ufc-mma-fight",
        LFA: "martial-arts-fight",
        Resultados: "boxing-fight-knockout",
        Entrevistas: "athlete-interview",
        Rankings: "martial-arts-championship",
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-muted-foreground text-sm">Buscando as últimas notícias do MMA...</p>
            </div>
        );
    }

    if (selected) {
        return (
            <div className="space-y-6 max-w-2xl mx-auto">
                <button
                    onClick={() => setSelected(null)}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
                >
                    ← Voltar ao feed
                </button>
                <div className="bg-card border border-border rounded-2xl overflow-hidden">
                    <img
                        src={`https://images.unsplash.com/photo-1547483238-f400e65ccd56?w=800&q=80`}
                        alt=""
                        className="w-full h-56 object-cover"
                    />
                    <div className="p-6 space-y-4">
                        <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-2 py-1 rounded-full">
                            {selected.category}
                        </span>
                        <h1 className="font-heading text-2xl font-bold leading-tight mt-2">{selected.title}</h1>
                        <p className="text-muted-foreground text-sm">{selected.date}</p>
                        <p className="text-foreground leading-relaxed">{selected.summary}</p>
                        {selected.tags?.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                                {selected.tags.map((tag) => (
                                    <span key={tag} className="text-xs bg-secondary px-2 py-1 rounded-full text-muted-foreground flex items-center gap-1">
                                        <Tag className="w-3 h-3" /> {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Newspaper className="w-6 h-6 text-primary" />
                    <h1 className="font-heading text-2xl font-bold">Feed MMA</h1>
                </div>
                <button
                    onClick={() => fetchNews(true)}
                    disabled={refreshing}
                    className="inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-3 py-2 rounded-lg text-xs font-medium hover:bg-secondary/80 transition-colors"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
                    Atualizar
                </button>
            </div>

            {/* Category filter */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${activeCategory === cat
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {filtered.length === 0 ? (
                <div className="bg-card border border-border rounded-xl p-12 text-center text-muted-foreground">
                    Nenhuma notícia nesta categoria.
                </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-4">
                    {filtered.map((article, i) => (
                        <button
                            key={article.id || i}
                            onClick={() => setSelected(article)}
                            className="text-left bg-card border border-border rounded-xl overflow-hidden hover:border-primary/40 transition-all group"
                        >
                            <div className="relative h-40 overflow-hidden">
                                <img
                                    src={`https://images.unsplash.com/photo-1547483238-f400e65ccd56?w=600&q=70&sig=${i}`}
                                    alt=""
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                                <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-full ${article.category === "UFC" ? "bg-primary/90 text-white" :
                                        article.category === "LFA" ? "bg-accent/90 text-white" :
                                            "bg-black/70 text-white"
                                    }`}>
                                    {article.category}
                                </span>
                            </div>
                            <div className="p-4">
                                <h3 className="font-heading font-semibold text-sm leading-snug group-hover:text-primary transition-colors line-clamp-2">
                                    {article.title}
                                </h3>
                                <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">{article.summary}</p>
                                <p className="text-[10px] text-muted-foreground mt-2">{article.date}</p>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}