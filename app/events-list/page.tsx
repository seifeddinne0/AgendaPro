"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Plus, Calendar, MapPin, Clock, Edit, Trash2, XCircle } from "lucide-react";
import { format, isPast, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

interface Event {
    id_evenement: number;
    titre: string;
    description: string | null;
    date: string;
    heure: string;
    lieu: string | null;
    statut: string;
    categorie?: {
        nom: string;
        couleur: string;
    };
}

export default function Dashboard() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        } else if (status === "authenticated") {
            fetchEvents();
        }
    }, [status, router]);

    const fetchEvents = async () => {
        try {
            const res = await fetch("/api/events");
            if (res.ok) {
                const data = await res.json();
                setEvents(data);
            }
        } catch (error) {
            console.error("Failed to fetch events", error);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteEvent = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer cet événement ?")) return;

        try {
            const res = await fetch(`/api/events/${id}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setEvents(events.filter((e) => e.id_evenement !== id));
            }
        } catch (error) {
            console.error("Failed to delete event", error);
        }
    };

    const cancelEvent = async (id: number) => {
        if (!confirm("Êtes-vous sûr de vouloir annuler cet événement ?")) return;

        try {
            const res = await fetch(`/api/events/${id}/cancel`, {
                method: "PATCH",
            });
            if (res.ok) {
                fetchEvents();
            }
        } catch (error) {
            console.error("Failed to cancel event", error);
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

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Mon Agenda
                    </h1>
                    <Link
                        href="/events/new"
                        className="glass-button bg-purple-600 text-white hover:bg-purple-700 flex items-center space-x-2"
                    >
                        <Plus className="h-5 w-5" />
                        <span>Nouvel événement</span>
                    </Link>
                </div>

                {events.length === 0 ? (
                    <div className="glass-card text-center py-12">
                        <Calendar className="h-16 w-16 text-purple-300 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">
                            Aucun événement
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-6">
                            Commencez par créer votre premier événement.
                        </p>
                        <Link
                            href="/events/new"
                            className="text-purple-600 hover:text-purple-700 font-medium"
                        >
                            Créer un événement &rarr;
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((event) => {
                            const eventDateTime = parseISO(`${event.date}T${event.heure}`);
                            const isEnded = isPast(eventDateTime);
                            const isCancelled = event.statut === "annule";

                            return (
                                <div
                                    key={event.id_evenement}
                                    className={`glass-card hover:scale-[1.02] transition-transform duration-200 ${isCancelled ? 'opacity-75 border-2 border-red-300' :
                                        isEnded ? 'opacity-60' : ''
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="bg-purple-100 dark:bg-purple-900 rounded-lg p-3 text-center min-w-[60px]">
                                            <span className="block text-sm font-bold text-purple-600 dark:text-purple-300 uppercase">
                                                {format(new Date(event.date), "MMM", { locale: fr })}
                                            </span>
                                            <span className="block text-2xl font-bold text-gray-900 dark:text-white">
                                                {format(new Date(event.date), "dd")}
                                            </span>
                                        </div>
                                        <div className="flex-1 ml-4">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    {event.categorie && (
                                                        <span
                                                            className="inline-block px-2 py-0.5 rounded text-xs font-medium text-white mb-1"
                                                            style={{ backgroundColor: event.categorie.couleur }}
                                                        >
                                                            {event.categorie.nom}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex space-x-2">
                                                    {!isCancelled && !isEnded && (
                                                        <button
                                                            onClick={() => cancelEvent(event.id_evenement)}
                                                            className="p-2 text-gray-400 hover:text-orange-600 transition-colors"
                                                            title="Annuler l'événement"
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                    <Link
                                                        href={`/events/${event.id_evenement}/edit`}
                                                        className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Link>
                                                    <button
                                                        onClick={() => deleteEvent(event.id_evenement)}
                                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="mb-3">
                                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 truncate">
                                                    {event.titre}
                                                </h3>
                                                <span
                                                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${isCancelled
                                                        ? "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200"
                                                        : isEnded
                                                            ? "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                                                            : "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200"
                                                        }`}
                                                >
                                                    {isCancelled ? "Annulé" : isEnded ? "Terminé" : "À venir"}
                                                </span>
                                            </div>

                                            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                                                <div className="flex items-center space-x-2">
                                                    <Clock className="h-4 w-4 text-purple-500" />
                                                    <span>{event.heure}</span>
                                                </div>
                                                {event.lieu && (
                                                    <div className="flex items-center space-x-2">
                                                        <MapPin className="h-4 w-4 text-purple-500" />
                                                        <span>{event.lieu}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {event.description && (
                                                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                                                    {event.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
