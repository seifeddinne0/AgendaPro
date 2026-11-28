"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, ArrowLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

const eventSchema = z.object({
    titre: z.string().min(1, "Le titre est requis"),
    description: z.string().optional(),
    date: z.string().min(1, "La date est requise"),
    heure: z.string().min(1, "L'heure est requise"),
    lieu: z.string().optional(),
});

type EventFormValues = z.infer<typeof eventSchema>;

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [eventId, setEventId] = useState<string>("");

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<EventFormValues>({
        resolver: zodResolver(eventSchema),
    });

    useEffect(() => {
        const initializeParams = async () => {
            const { id } = await params;
            setEventId(id);
        };
        initializeParams();
    }, [params]);

    useEffect(() => {
        if (!eventId) return;

        const fetchEvent = async () => {
            try {
                const res = await fetch(`/api/events/${eventId}`);
                if (!res.ok) {
                    router.push("/dashboard");
                    return;
                }
                const event = await res.json();
                setValue("titre", event.titre);
                setValue("description", event.description || "");
                setValue("date", format(new Date(event.date), "yyyy-MM-dd"));
                setValue("heure", event.heure);
                setValue("lieu", event.lieu || "");
            } catch (error) {
                console.error(error);
            } finally {
                setIsFetching(false);
            }
        };

        fetchEvent();
    }, [eventId, router, setValue]);

    const onSubmit = async (data: EventFormValues) => {
        setIsLoading(true);
        try {
            const res = await fetch(`/api/events/${eventId}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (!res.ok) throw new Error("Failed to update event");

            router.push("/dashboard");
            router.refresh();
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const onDelete = async () => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cet événement ?")) return;

        setIsLoading(true);
        try {
            const res = await fetch(`/api/events/${eventId}`, {
                method: "DELETE",
            });

            if (!res.ok) throw new Error("Failed to delete event");

            router.push("/dashboard");
            router.refresh();
        } catch (error) {
            console.error(error);
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <Link
                            href="/dashboard"
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 flex items-center mb-4"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Retour au tableau de bord
                        </Link>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Modifier l&apos;événement
                        </h1>
                    </div>
                    <button
                        onClick={onDelete}
                        className="text-red-600 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors"
                        title="Supprimer l'événement"
                    >
                        <Trash2 className="h-6 w-6" />
                    </button>
                </div>

                <div className="glass-card">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Titre de l&apos;événement
                            </label>
                            <input
                                {...register("titre")}
                                className="glass-input mt-1 block w-full"
                                placeholder="Réunion d'équipe"
                            />
                            {errors.titre && (
                                <p className="text-red-500 text-xs mt-1">{errors.titre.message}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Date
                                </label>
                                <input
                                    type="date"
                                    {...register("date")}
                                    className="glass-input mt-1 block w-full"
                                />
                                {errors.date && (
                                    <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                    Heure
                                </label>
                                <input
                                    type="time"
                                    {...register("heure")}
                                    className="glass-input mt-1 block w-full"
                                />
                                {errors.heure && (
                                    <p className="text-red-500 text-xs mt-1">{errors.heure.message}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Lieu (optionnel)
                            </label>
                            <input
                                {...register("lieu")}
                                className="glass-input mt-1 block w-full"
                                placeholder="Salle de conférence A"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Description (optionnel)
                            </label>
                            <textarea
                                {...register("description")}
                                rows={4}
                                className="glass-input mt-1 block w-full resize-none"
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
                                Enregistrer les modifications
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
