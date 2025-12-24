"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { User, Calendar, CheckCircle, XCircle, TrendingUp } from "lucide-react";
import { isPast, parseISO } from "date-fns";

interface Event {
    id_evenement: number;
    titre: string;
    date: string;
    heure: string;
    statut: string;
}

interface EventStats {
    total: number;
    actifs: number;
    annules: number;
    termines: number;
    aVenir: number;
}

export default function ProfilePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [stats, setStats] = useState<EventStats>({
        total: 0,
        actifs: 0,
        annules: 0,
        termines: 0,
        aVenir: 0,
    });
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
                calculateStats(data);
            }
        } catch (error) {
            console.error("Failed to fetch events", error);
        } finally {
            setIsLoading(false);
        }
    };

    const calculateStats = (eventList: Event[]) => {
        const now = new Date();
        const actifs = eventList.filter((e) => e.statut === "actif");
        const annules = eventList.filter((e) => e.statut === "annule");

        const termines = actifs.filter((e) => {
            const eventDateTime = parseISO(`${e.date}T${e.heure}`);
            return isPast(eventDateTime);
        });

        const aVenir = actifs.filter((e) => {
            const eventDateTime = parseISO(`${e.date}T${e.heure}`);
            return !isPast(eventDateTime);
        });

        setStats({
            total: eventList.length,
            actifs: actifs.length,
            annules: annules.length,
            termines: termines.length,
            aVenir: aVenir.length,
        });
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
                {/* Profile Header */}
                <div className="glass-card mb-8">
                    <div className="flex items-center space-x-6">
                        <div className="bg-gradient-to-br from-purple-500 to-blue-500 rounded-full p-6">
                            <User className="h-16 w-16 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                {session?.user?.name}
                            </h1>
                            <p className="text-gray-600 dark:text-gray-300">{session?.user?.email}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                Membre depuis {new Date().toLocaleDateString("fr-FR")}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="glass-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                            </div>
                            <Calendar className="h-12 w-12 text-purple-500" />
                        </div>
                    </div>

                    <div className="glass-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">À venir</p>
                                <p className="text-3xl font-bold text-green-600">{stats.aVenir}</p>
                            </div>
                            <TrendingUp className="h-12 w-12 text-green-500" />
                        </div>
                    </div>

                    <div className="glass-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Terminés</p>
                                <p className="text-3xl font-bold text-gray-600">{stats.termines}</p>
                            </div>
                            <CheckCircle className="h-12 w-12 text-gray-500" />
                        </div>
                    </div>

                    <div className="glass-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Annulés</p>
                                <p className="text-3xl font-bold text-red-600">{stats.annules}</p>
                            </div>
                            <XCircle className="h-12 w-12 text-red-500" />
                        </div>
                    </div>
                </div>

                {/* Event Status Chart */}
                <div className="glass-card mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Statistiques des événements
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    À venir ({stats.aVenir})
                                </span>
                                <span className="text-sm text-gray-500">
                                    {stats.total > 0 ? Math.round((stats.aVenir / stats.total) * 100) : 0}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                <div
                                    className="bg-gradient-to-r from-green-400 to-green-600 h-4 rounded-full transition-all duration-500"
                                    style={{ width: `${stats.total > 0 ? (stats.aVenir / stats.total) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Terminés ({stats.termines})
                                </span>
                                <span className="text-sm text-gray-500">
                                    {stats.total > 0 ? Math.round((stats.termines / stats.total) * 100) : 0}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                <div
                                    className="bg-gradient-to-r from-gray-400 to-gray-600 h-4 rounded-full transition-all duration-500"
                                    style={{ width: `${stats.total > 0 ? (stats.termines / stats.total) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Annulés ({stats.annules})
                                </span>
                                <span className="text-sm text-gray-500">
                                    {stats.total > 0 ? Math.round((stats.annules / stats.total) * 100) : 0}%
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                                <div
                                    className="bg-gradient-to-r from-red-400 to-red-600 h-4 rounded-full transition-all duration-500"
                                    style={{ width: `${stats.total > 0 ? (stats.annules / stats.total) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Events List with Cancel Option */}
                <div className="glass-card">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Mes événements
                    </h2>
                    {events.length === 0 ? (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                            Aucun événement trouvé
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {events.map((event) => {
                                const eventDateTime = parseISO(`${event.date}T${event.heure}`);
                                const isEnded = isPast(eventDateTime);
                                const isCancelled = event.statut === "annule";

                                return (
                                    <div
                                        key={event.id_evenement}
                                        className={`p-4 rounded-lg border-2 ${isCancelled
                                            ? "border-red-300 bg-red-50 dark:bg-red-900/20"
                                            : isEnded
                                                ? "border-gray-300 bg-gray-50 dark:bg-gray-800/50"
                                                : "border-green-300 bg-green-50 dark:bg-green-900/20"
                                            }`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                                    {event.titre}
                                                </h3>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    {new Date(event.date).toLocaleDateString("fr-FR")} à {event.heure}
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${isCancelled
                                                        ? "bg-red-200 text-red-800 dark:bg-red-800 dark:text-red-200"
                                                        : isEnded
                                                            ? "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                                                            : "bg-green-200 text-green-800 dark:bg-green-800 dark:text-green-200"
                                                        }`}
                                                >
                                                    {isCancelled ? "Annulé" : isEnded ? "Terminé" : "À venir"}
                                                </span>
                                                {!isCancelled && !isEnded && (
                                                    <button
                                                        onClick={() => cancelEvent(event.id_evenement)}
                                                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors"
                                                    >
                                                        Annuler
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
