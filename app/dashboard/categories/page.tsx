"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Plus, Trash2, Tag } from "lucide-react";

interface Category {
    id_categorie: number;
    nom: string;
    couleur: string;
}

export default function CategoriesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [newCategory, setNewCategory] = useState({ nom: "", couleur: "#3b82f6" });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        } else if (status === "authenticated") {
            fetchCategories();
        }
    }, [status, router]);

    const fetchCategories = async () => {
        try {
            const res = await fetch("/api/categories");
            if (res.ok) {
                const data = await res.json();
                setCategories(data);
            }
        } catch (error) {
            console.error("Failed to fetch categories", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("/api/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newCategory),
            });

            if (res.ok) {
                setNewCategory({ nom: "", couleur: "#3b82f6" });
                fetchCategories();
            }
        } catch (error) {
            console.error("Failed to create category", error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cette catégorie ?")) return;

        try {
            const res = await fetch(`/api/categories/${id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                fetchCategories();
            }
        } catch (error) {
            console.error("Failed to delete category", error);
        }
    };

    if (status === "loading" || isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center space-x-2 mb-8">
                    <Tag className="h-8 w-8 text-purple-600" />
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Gestion des Catégories
                    </h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Add Category Form */}
                    <div className="glass-card h-fit">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                            Nouvelle Catégorie
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Nom
                                </label>
                                <input
                                    type="text"
                                    value={newCategory.nom}
                                    onChange={(e) => setNewCategory({ ...newCategory, nom: e.target.value })}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Couleur
                                </label>
                                <div className="flex items-center space-x-4">
                                    <input
                                        type="color"
                                        value={newCategory.couleur}
                                        onChange={(e) => setNewCategory({ ...newCategory, couleur: e.target.value })}
                                        className="h-10 w-20 rounded cursor-pointer"
                                    />
                                    <span className="text-sm text-gray-500">{newCategory.couleur}</span>
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="w-full flex items-center justify-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors"
                            >
                                <Plus className="h-5 w-5" />
                                <span>Ajouter</span>
                            </button>
                        </form>
                    </div>

                    {/* Categories List */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                            Vos Catégories
                        </h2>
                        {categories.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400">Aucune catégorie créée</p>
                        ) : (
                            categories.map((category) => (
                                <div
                                    key={category.id_categorie}
                                    className="glass-card flex items-center justify-between p-4"
                                >
                                    <div className="flex items-center space-x-3">
                                        <div
                                            className="w-6 h-6 rounded-full"
                                            style={{ backgroundColor: category.couleur }}
                                        />
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {category.nom}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(category.id_categorie)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
                                        title="Supprimer"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
