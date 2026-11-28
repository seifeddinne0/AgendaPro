"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Plus, Tag, Trash2 } from "lucide-react";

interface Category {
    id_categorie: number;
    nom: string;
    couleur: string;
}

interface EventWithCategory {
    categorie?: { id_categorie: number } | null;
}

const colors = [
    "#6A5AF5",
    "#5B8CFF",
    "#2DD4A7",
    "#FFB547",
    "#FF5C7A",
    "#C77DFF",
    "#22C1E6",
    "#9AA1C7",
];

export default function CategoriesPage() {
    const { status } = useSession();
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [eventCounts, setEventCounts] = useState<Record<number, number>>({});
    const [name, setName] = useState("");
    const [color, setColor] = useState(colors[0]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");

    const fetchCategories = useCallback(async () => {
        const [categoryResponse, eventResponse] = await Promise.all([
            fetch("/api/categories"),
            fetch("/api/events"),
        ]);
        if (!categoryResponse.ok || !eventResponse.ok) {
            throw new Error("Impossible de charger les catégories.");
        }
        const [categoryData, eventData] = await Promise.all([
            categoryResponse.json() as Promise<Category[]>,
            eventResponse.json() as Promise<EventWithCategory[]>,
        ]);
        setCategories(categoryData);
        setEventCounts(eventData.reduce<Record<number, number>>((counts, event) => {
            const id = event.categorie?.id_categorie;
            if (id) counts[id] = (counts[id] || 0) + 1;
            return counts;
        }, {}));
    }, []);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.replace("/login");
        } else if (status === "authenticated") {
            void fetchCategories()
                .catch((loadError: unknown) => {
                    console.error("Failed to fetch categories", loadError);
                    setError("Impossible de charger vos catégories.");
                })
                .finally(() => setIsLoading(false));
        }
    }, [status, router, fetchCategories]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!name.trim()) {
            setError("Donnez un nom à la catégorie.");
            return;
        }
        setIsSaving(true);
        setError("");
        try {
            const response = await fetch("/api/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nom: name.trim(), couleur: color }),
            });
            if (!response.ok) throw new Error("Impossible de créer la catégorie.");
            setName("");
            await fetchCategories();
        } catch (submitError) {
            console.error("Failed to create category", submitError);
            setError("Impossible de créer la catégorie. Réessayez.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (category: Category) => {
        if (!window.confirm(`Supprimer la catégorie « ${category.nom} » ?`)) return;
        setError("");
        try {
            const response = await fetch(`/api/categories/${category.id_categorie}`, { method: "DELETE" });
            if (!response.ok) throw new Error("Impossible de supprimer la catégorie.");
            await fetchCategories();
        } catch (deleteError) {
            console.error("Failed to delete category", deleteError);
            setError("Impossible de supprimer la catégorie. Réessayez.");
        }
    };

    if (status === "loading" || isLoading) {
        return <div className="loading-screen" role="status">Chargement de vos catégories…</div>;
    }

    return (
        <>
            <Navbar />
            <main className="wrap page">
                <div className="page-heading category-heading">
                    <div className="heading-with-icon">
                        <span className="heading-icon"><Tag size={22} /></span>
                        <div>
                            <h1>Gestion des catégories</h1>
                            <p className="muted">Classez vos événements avec des couleurs.</p>
                        </div>
                    </div>
                </div>

                <div className="category-layout">
                    <form className="glass-card category-form" onSubmit={handleSubmit}>
                        <h2 className="section-title">Nouvelle catégorie</h2>
                        <div>
                            <label className="form-label" htmlFor="category-name">Nom</label>
                            <input
                                id="category-name"
                                className="glass-input"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                maxLength={30}
                                placeholder="Ex. Famille"
                            />
                        </div>
                        <fieldset className="color-field">
                            <legend className="form-label">Couleur</legend>
                            <div className="color-options">
                                {colors.map((option) => (
                                    <button
                                        type="button"
                                        key={option}
                                        aria-label={`Choisir la couleur ${option}`}
                                        aria-pressed={color === option}
                                        className={`color-swatch ${color === option ? "selected" : ""}`}
                                        style={{ "--swatch-color": option } as React.CSSProperties}
                                        onClick={() => setColor(option)}
                                    />
                                ))}
                            </div>
                        </fieldset>
                        {error && <p className="error-message" role="alert">{error}</p>}
                        <button type="submit" className="btn btn-primary" disabled={isSaving}>
                            <Plus size={17} /> {isSaving ? "Ajout…" : "Ajouter"}
                        </button>
                    </form>

                    <section className="category-list-section">
                        <div className="section-heading">
                            <h2 className="section-title">Vos catégories</h2>
                            <span className="muted small-copy">{categories.length} catégorie(s)</span>
                        </div>
                        <div className="glass-card category-list">
                            {categories.length ? categories.map((category) => (
                                <article className="category-row" key={category.id_categorie}>
                                    <span className="category-dot" style={{ backgroundColor: category.couleur }} />
                                    <strong>{category.nom}</strong>
                                    <span className="muted category-count">
                                        {eventCounts[category.id_categorie] || 0} événement(s)
                                    </span>
                                    <button
                                        type="button"
                                        className="nav-icon danger"
                                        onClick={() => handleDelete(category)}
                                        aria-label={`Supprimer ${category.nom}`}
                                        title="Supprimer"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </article>
                            )) : (
                                <div className="empty-state">
                                    <Tag size={28} />
                                    <strong>Aucune catégorie</strong>
                                    <span className="muted">Créez-en une pour classer vos événements par couleur.</span>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </main>
        </>
    );
}
