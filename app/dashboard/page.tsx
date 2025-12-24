"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Calendar, TrendingUp, CheckCircle, XCircle, Plus, BarChart3 } from "lucide-react";
import { isPast, parseISO, format, startOfMonth, endOfMonth, eachDayOfInterval } from "date-fns";
import { fr } from "date-fns/locale";

interface Event {
    id_evenement: number;
    titre: string;
    date: string;
    heure: string;
    statut: string;
    categorie?: {
        nom: string;
        couleur: string;
    };
}

interface EventStats {
    total: number;
    actifs: number;
    annules: number;
    termines: number;
    aVenir: number;
}

export default function DashboardPage() {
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

    const updateStatus = async (id: number, newStatus: string) => {
        try {
            const res = await fetch(`/api/events/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ statut: newStatus }),
            });
            if (res.ok) {
                fetchEvents();
            }
        } catch (error) {
            console.error("Failed to update status", error);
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
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            Tableau de bord
                        </h1>
                        <p className="text-gray-600 dark:text-gray-300 mt-2">
                            Bienvenue, {session?.user?.name}
                        </p>
                    </div>
                    <Link
                        href="/events/new"
                        className="glass-button bg-purple-600 text-white hover:bg-purple-700 flex items-center space-x-2"
                    >
                        <Plus className="h-5 w-5" />
                        <span>Nouvel événement</span>
                    </Link>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="glass-card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">Total événements</p>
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

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Event Status Chart */}
                    <div className="glass-card">
                        <div className="flex items-center space-x-2 mb-6">
                            <BarChart3 className="h-6 w-6 text-purple-600" />
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Statut des événements
                            </h2>
                        </div>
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

                    {/* Upcoming Events */}
                    <div className="glass-card">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Prochains événements
                            </h2>
                            <Link href="/events-list" className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                                Voir tout →
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {events
                                .filter((e) => {
                                    const eventDateTime = parseISO(`${e.date}T${e.heure}`);
                                    return e.statut === "actif" && !isPast(eventDateTime);
                                })
                                .slice(0, 5)
                                .map((event) => (
                                    <div
                                        key={event.id_evenement}
                                        className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800"
                                    >
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2">
                                                <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                                                    {event.titre}
                                                </h3>
                                                {event.categorie && (
                                                    <span
                                                        className="w-2 h-2 rounded-full"
                                                        style={{ backgroundColor: event.categorie.couleur }}
                                                        title={event.categorie.nom}
                                                    />
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">
                                                {format(new Date(event.date), "dd MMM yyyy", { locale: fr })} à {event.heure}
                                            </p>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => updateStatus(event.id_evenement, "termine")}
                                                className="p-1 text-green-600 hover:bg-green-100 rounded"
                                                title="Marquer comme terminé"
                                            >
                                                <CheckCircle className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => updateStatus(event.id_evenement, "annule")}
                                                className="p-1 text-red-600 hover:bg-red-100 rounded"
                                                title="Annuler"
                                            >
                                                <XCircle className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            {stats.aVenir === 0 && (
                                <p className="text-center text-gray-500 dark:text-gray-400 py-8 text-sm">
                                    Aucun événement à venir
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="glass-card">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                        Actions rapides
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Link
                            href="/events/new"
                            className="p-6 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg text-white hover:scale-105 transition-transform"
                        >
                            <Plus className="h-8 w-8 mb-2" />
                            <h3 className="font-semibold">Créer un événement</h3>
                            <p className="text-sm opacity-90">Ajouter un nouvel événement</p>
                        </Link>
                        <Link
                            href="/events-list"
                            className="p-6 bg-gradient-to-br from-green-500 to-teal-500 rounded-lg text-white hover:scale-105 transition-transform"
                        >
                            <Calendar className="h-8 w-8 mb-2" />
                            <h3 className="font-semibold">Voir tous les événements</h3>
                            <p className="text-sm opacity-90">Gérer vos événements</p>
                        </Link>
                        <Link
                            href="/profile"
                            className="p-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg text-white hover:scale-105 transition-transform"
                        >
                            <BarChart3 className="h-8 w-8 mb-2" />
                            <h3 className="font-semibold">Statistiques détaillées</h3>
                            <p className="text-sm opacity-90">Voir votre profil</p>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
}
