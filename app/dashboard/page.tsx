"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import {
    CalendarDays,
    CheckCircle2,
    CircleCheck,
    CircleX,
    Plus,
    TrendingUp,
} from "lucide-react";
import { format, isPast } from "date-fns";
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
    } | null;
}

function eventDateTime(event: Event) {
    return new Date(`${event.date.slice(0, 10)}T${event.heure}`);
}

export default function DashboardPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchEvents = useCallback(async () => {
        try {
            const response = await fetch("/api/events");
            if (!response.ok) throw new Error("Impossible de charger les événements.");
            setEvents(await response.json());
        } catch (error) {
            console.error("Failed to fetch events", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.replace("/login");
        } else if (status === "authenticated") {
            void fetchEvents();
        }
    }, [status, router, fetchEvents]);

    const stats = useMemo(() => {
        const upcoming = events.filter((event) =>
            event.statut === "actif" && !isPast(eventDateTime(event))
        );
        const done = events.filter((event) =>
            event.statut === "termine" ||
            (event.statut === "actif" && isPast(eventDateTime(event)))
        );
        const cancelled = events.filter((event) => event.statut === "annule");
        return { total: events.length, upcoming, done, cancelled };
    }, [events]);

    const updateStatus = async (id: number, newStatus: "termine" | "annule") => {
        try {
            const response = await fetch(`/api/events/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ statut: newStatus }),
            });
            if (!response.ok) throw new Error("Impossible de mettre à jour l’événement.");
            await fetchEvents();
        } catch (error) {
            console.error("Failed to update event status", error);
        }
    };

    if (status === "loading" || isLoading) {
        return <div className="loading-screen" role="status">Chargement de votre agenda…</div>;
    }

    const statusRows = [
        { label: "À venir", count: stats.upcoming.length, color: "var(--blue)" },
        { label: "Terminés", count: stats.done.length, color: "var(--teal)" },
        { label: "Annulés", count: stats.cancelled.length, color: "var(--rose)" },
    ];

    return (
        <>
            <Navbar />
            <main className="wrap page">
                <div className="page-heading">
                    <div>
                        <h1>Tableau de bord</h1>
                        <p className="muted">Bienvenue, {session?.user?.name}</p>
                    </div>
                    <Link href="/events/new" className="btn btn-primary">
                        <Plus size={17} /> Nouvel événement
                    </Link>
                </div>

                <section className="stats-grid dashboard-stats" aria-label="Statistiques des événements">
                    <StatCard label="Total" value={stats.total} icon={<CalendarDays />} color="var(--primary-light)" />
                    <StatCard label="À venir" value={stats.upcoming.length} icon={<TrendingUp />} color="var(--blue)" />
                    <StatCard label="Terminés" value={stats.done.length} icon={<CheckCircle2 />} color="var(--teal)" />
                    <StatCard label="Annulés" value={stats.cancelled.length} icon={<CircleX />} color="var(--rose)" />
                </section>

                <section className="content-grid dashboard-panels">
                    <div className="glass-card">
                        <h2 className="section-title">Statut des événements</h2>
                        {statusRows.map(({ label, count, color }) => {
                            const percent = stats.total ? Math.round((count / stats.total) * 100) : 0;
                            return (
                                <div className="status-row" key={label}>
                                    <div className="status-label">
                                        <span>{label} ({count})</span>
                                        <span className="muted">{percent}%</span>
                                    </div>
                                    <div className="status-bar" style={{ "--bar-color": color } as React.CSSProperties}>
                                        <span style={{ width: `${percent}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="glass-card">
                        <div className="section-heading">
                            <h2 className="section-title">Prochains événements</h2>
                            <Link href="/events-list" className="text-link">Voir tout →</Link>
                        </div>
                        <div className="upcoming-list">
                            {stats.upcoming
                                .slice()
                                .sort((a, b) => eventDateTime(a).getTime() - eventDateTime(b).getTime())
                                .slice(0, 4)
                                .map((event) => {
                                    const date = eventDateTime(event);
                                    return (
                                        <div className="event-row" key={event.id_evenement}>
                                            <div className="date-tile" style={{ "--tile-color": event.categorie?.couleur || "var(--primary-light)" } as React.CSSProperties}>
                                                <span>{format(date, "MMM", { locale: fr }).replace(".", "")}</span>
                                                <strong>{format(date, "d")}</strong>
                                            </div>
                                            <div className="event-summary">
                                                <strong>{event.titre}</strong>
                                                <span className="muted">
                                                    {format(date, "EEEE d MMMM", { locale: fr })}, {event.heure}
                                                    {event.categorie ? ` · ${event.categorie.nom}` : ""}
                                                </span>
                                            </div>
                                            <div className="row-actions">
                                                <button
                                                    type="button"
                                                    className="nav-icon"
                                                    onClick={() => updateStatus(event.id_evenement, "termine")}
                                                    title="Marquer comme terminé"
                                                    aria-label={`Marquer ${event.titre} comme terminé`}
                                                >
                                                    <CircleCheck size={18} />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="nav-icon danger"
                                                    onClick={() => updateStatus(event.id_evenement, "annule")}
                                                    title="Annuler"
                                                    aria-label={`Annuler ${event.titre}`}
                                                >
                                                    <CircleX size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            {stats.upcoming.length === 0 && (
                                <div className="empty-state">
                                    <CalendarDays size={28} />
                                    <p>Aucun événement à venir</p>
                                    <span className="muted">Planifiez votre prochain rendez-vous.</span>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                <section className="glass-card quick-actions">
                    <h2 className="section-title">Actions rapides</h2>
                    <div className="actions-grid">
                        <QuickAction href="/events/new" icon={<Plus />} title="Créer un événement" description="Ajouter un rendez-vous" color="var(--primary-light)" />
                        <QuickAction href="/events-list" icon={<CalendarDays />} title="Voir tous les événements" description="Gérer votre agenda" color="var(--teal)" />
                        <QuickAction href="/profile" icon={<TrendingUp />} title="Mon profil" description="Voir vos statistiques" color="var(--amber)" />
                    </div>
                </section>
            </main>
        </>
    );
}

function StatCard({
    label,
    value,
    icon,
    color,
}: {
    label: string;
    value: number;
    icon: React.ReactNode;
    color: string;
}) {
    return (
        <div className="glass-card stat-card">
            <div>
                <p className="muted">{label}</p>
                <strong>{value}</strong>
            </div>
            <span className="stat-icon" style={{ "--icon-color": color } as React.CSSProperties}>{icon}</span>
        </div>
    );
}

function QuickAction({
    href,
    icon,
    title,
    description,
    color,
}: {
    href: string;
    icon: React.ReactNode;
    title: string;
    description: string;
    color: string;
}) {
    return (
        <Link href={href} className="quick-action">
            <span className="quick-action-icon" style={{ "--icon-color": color } as React.CSSProperties}>{icon}</span>
            <span className="quick-action-copy">
                <strong>{title}</strong>
                <span className="muted">{description}</span>
            </span>
            <span className="quick-action-arrow">›</span>
        </Link>
    );
}
