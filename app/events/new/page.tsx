"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

const eventSchema = z.object({
    titre: z.string().min(1, "Le titre est requis"),
    description: z.string().optional(),
    date: z.string().min(1, "La date est requise"),
    heure: z.string().min(1, "L'heure est requise"),
    lieu: z.string().optional(),
    id_categorie: z.string().optional(), // Form returns string, we convert to number
});

type EventFormValues = z.infer<typeof eventSchema>;

interface Category {
    id_categorie: number;
    nom: string;
    couleur: string;
}

export default function NewEventPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await fetch("/api/categories");
            if (res.ok) {
                const data = await res.json();
                setCategories(data);
            }
        } catch (error) {
            console.error("Failed to fetch categories", error);
        }
    };

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<EventFormValues>({
        resolver: zodResolver(eventSchema),
    });

    const onSubmit = async (data: EventFormValues) => {
        setIsLoading(true);
        try {
            const payload = {
                ...data,
                id_categorie: data.id_categorie ? parseInt(data.id_categorie) : undefined,
            };

            const res = await fetch("/api/events", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!res.ok) throw new Error("Failed to create event");

            router.push("/events-list");
            router.refresh();
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <Link
                        href="/events-list"
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 flex items-center mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Retour aux événements
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Nouvel événement
                    </h1>
                </div>

                <div className="glass-card">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                                Titre de l&apos;événement
                            </label>
                            <input
                                {...register("titre")}
                                className="glass-input mt-1 block w-full text-gray-900 dark:text-white"
                                placeholder="Réunion d'équipe"
                            />
                            {errors.titre && (
                                <p className="text-red-500 text-xs mt-1">{errors.titre.message}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                                    Date
                                </label>
                                <input
                                    type="date"
                                    {...register("date")}
                                    className="glass-input mt-1 block w-full text-gray-900 dark:text-white"
                                />
                                {errors.date && (
                                    <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                                    Heure
                                </label>
                                <input
                                    type="time"
                                    {...register("heure")}
                                    className="glass-input mt-1 block w-full text-gray-900 dark:text-white"
                                />
                                {errors.heure && (
                                    <p className="text-red-500 text-xs mt-1">{errors.heure.message}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                                Catégorie (optionnel)
                            </label>
                            <select
                                {...register("id_categorie")}
                                className="glass-input mt-1 block w-full text-white bg-gray-800 border border-gray-600 hover:border-purple-500 focus:border-purple-500 transition-colors"
                            >
                                <option value="" className="bg-gray-800 hover:bg-purple-600">Aucune catégorie</option>
                                {categories.map((cat) => (
                                    <option
                                        key={cat.id_categorie}
                                        value={cat.id_categorie}
                                        className="bg-gray-800 hover:bg-purple-600"
                                    >
                                        ● {cat.nom}
                                    </option>
                                ))}
                            </select>
                            {categories.length === 0 && (
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                    Aucune catégorie disponible. <Link href="/dashboard/categories" className="text-purple-600 hover:underline">Créer une catégorie</Link>
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                                Lieu (optionnel)
                            </label>
                            <input
                                {...register("lieu")}
                                className="glass-input mt-1 block w-full text-gray-900 dark:text-white"
                                placeholder="Salle de conférence A"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                                Description (optionnel)
                            </label>
                            <textarea
                                {...register("description")}
                                rows={4}
                                className="glass-input mt-1 block w-full resize-none text-gray-900 dark:text-white"
                                placeholder="Détails de l'événement..."
                            />
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="glass-button bg-purple-600 text-white hover:bg-purple-700 flex items-center"
                            >
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Créer l&apos;événement
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
