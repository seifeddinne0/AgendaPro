"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import { CalendarDays, CheckCircle2, CircleX, TrendingUp } from "lucide-react";
import { format, isPast } from "date-fns";
import { fr } from "date-fns/locale";

interface Event {
    id_evenement: number;
    titre: string;
    date: string;
    heure: string;
    statut: string;
    categorie?: { nom: string; couleur: string } | null;
}

type EventFilter = "all" | "upcoming" | "done" | "cancelled";

const states: { id: Exclude<EventFilter, "all">; label: string; color: string }[] = [
    { id: "upcoming", label: "À venir", color: "var(--blue)" },
    { id: "done", label: "Terminés", color: "var(--teal)" },
    { id: "cancelled", label: "Annulés", color: "var(--rose)" },
];

function getEventDate(event: Event) {
    return new Date(`${event.date.slice(0, 10)}T${event.heure}`);
}

function getEventState(event: Event): Exclude<EventFilter, "all"> {
    if (event.statut === "annule") return "cancelled";
    if (event.statut === "termine" || isPast(getEventDate(event))) return "done";
    return "upcoming";
}

export default function ProfilePage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [filter, setFilter] = useState<EventFilter>("all");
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

    const counts = useMemo(() => ({
        upcoming: events.filter((event) => getEventState(event) === "upcoming").length,
        done: events.filter((event) => getEventState(event) === "done").length,
        cancelled: events.filter((event) => getEventState(event) === "cancelled").length,
    }), [events]);
    const total = events.length;
    const circumference = 2 * Math.PI * 52;
    let offset = 0;
    const arcs = states.map((state) => {
        const length = total ? (counts[state.id] / total) * circumference : 0;
        const arc = { ...state, length, offset };
        offset += length;
        return arc;
    });

    const visibleEvents = events
        .filter((event) => filter === "all" || getEventState(event) === filter)
        .sort((a, b) => getEventDate(a).getTime() - getEventDate(b).getTime());

    if (status === "loading" || isLoading) {
        return <div className="loading-screen" role="status">Chargement de votre profil…</div>;
    }

    const name = session?.user?.name || "Mon profil";
    const initial = name.trim().charAt(0).toUpperCase() || "A";

    return (
        <>
            <Navbar />
            <main className="wrap page">
                <section className="glass-card profile-cover">
                    <div className="profile-banner" />
                    <div className="profile-identity">
                        <span className="avatar profile-avatar">{initial}</span>
                        <div>
                            <h1>{name}</h1>
                            <p className="muted">{session?.user?.email}</p>
                        </div>
                    </div>
                </section>

                <section className="stats-grid profile-stats" aria-label="Statistiques des événements">
                    <StatCard label="Total" value={total} icon={<CalendarDays />} color="var(--primary-light)" />
                    <StatCard label="À venir" value={counts.upcoming} icon={<TrendingUp />} color="var(--blue)" />
                    <StatCard label="Terminés" value={counts.done} icon={<CheckCircle2 />} color="var(--teal)" />
                    <StatCard label="Annulés" value={counts.cancelled} icon={<CircleX />} color="var(--rose)" />
                </section>

                <section className="profile-grid">
                    <div className="glass-card distribution-card">
                        <h2 className="section-title">Répartition</h2>
                        <div className="donut-wrap">
                            <svg viewBox="0 0 128 128" role="img" aria-label={`${total} événements répartis par statut`}>
                                <circle cx="64" cy="64" r="52" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth="14" />
                                {total > 0 && arcs.map((arc) => (
                                    <circle
                                        key={arc.id}
                                        cx="64"
                                        cy="64"
                                        r="52"
                                        fill="none"
                                        stroke={arc.color}
                                        strokeWidth="14"
                                        strokeDasharray={`${arc.length} ${circumference - arc.length}`}
                                        strokeDashoffset={-arc.offset}
                                    />
                                ))}
                            </svg>
                            <div className="donut-total">
                                <strong>{total}</strong>
                                <span className="muted">événements</span>
                            </div>
                        </div>
                        <div className="distribution-legend">
                            {states.map((state) => {
                                const percent = total ? Math.round((counts[state.id] / total) * 100) : 0;
                                return (
                                    <div key={state.id}>
                                        <span><i style={{ backgroundColor: state.color }} />{state.label}</span>
                                        <span className="muted">{counts[state.id]} · {percent}%</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="glass-card profile-events-card">
                        <div className="profile-events-heading">
                            <h2 className="section-title">Mes événements</h2>
                            <div className="filter-tabs" role="tablist" aria-label="Filtrer les événements">
                                {[
                                    { id: "all", label: "Tous" },
                                    { id: "upcoming", label: "À venir" },
                                    { id: "done", label: "Terminés" },
                                    { id: "cancelled", label: "Annulés" },
                                ].map((item) => (
                                    <button
                                        type="button"
                                        role="tab"
                                        aria-selected={filter === item.id}
                                        className={`filter-tab ${filter === item.id ? "active" : ""}`}
                                        key={item.id}
                                        onClick={() => setFilter(item.id as EventFilter)}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="profile-event-list">
                            {visibleEvents.length ? visibleEvents.map((event) => {
                                const state = getEventState(event);
                                const date = getEventDate(event);
                                return (
                                    <div className="event-row profile-event-row" key={event.id_evenement}>
                                        <span className="event-color-bar" style={{ backgroundColor: event.categorie?.couleur || "var(--primary-light)" }} />
                                        <div className="event-summary">
                                            <strong>{event.titre}</strong>
                                            <span className="muted">
                                                {format(date, "d MMMM yyyy", { locale: fr })}, {event.heure}
                                                {event.categorie ? ` · ${event.categorie.nom}` : ""}
                                            </span>
                                        </div>
                                        <span className="status-chip" style={{ "--chip-color": states.find((item) => item.id === state)?.color } as React.CSSProperties}>
                                            {state === "upcoming" ? "À venir" : state === "done" ? "Terminé" : "Annulé"}
                                        </span>
                                    </div>
                                );
                            }) : (
                                <div className="empty-state">
                                    <CalendarDays size={28} />
                                    <strong>Aucun événement dans cette catégorie</strong>
                                    <span className="muted">Ajoutez un rendez-vous pour le voir ici.</span>
                                </div>
                            )}
                        </div>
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
