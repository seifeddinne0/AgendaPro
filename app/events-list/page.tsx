"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import {
    CalendarDays,
    Check,
    CircleX,
    Clock3,
    MapPin,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
} from "lucide-react";
import { format, isPast } from "date-fns";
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
    } | null;
}

type EventFilter = "all" | "upcoming" | "done" | "cancelled";

function eventDateTime(event: Event) {
    return new Date(`${event.date.slice(0, 10)}T${event.heure}`);
}

function eventStatus(event: Event): Exclude<EventFilter, "all"> {
    if (event.statut === "annule") return "cancelled";
    if (event.statut === "termine" || isPast(eventDateTime(event))) return "done";
    return "upcoming";
}

const statusLabels = {
    upcoming: "À venir",
    done: "Terminé",
    cancelled: "Annulé",
};

const statusColors = {
    upcoming: "var(--blue)",
    done: "var(--teal)",
    cancelled: "var(--rose)",
};

export default function EventsListPage() {
    const { status } = useSession();
    const router = useRouter();
    const [events, setEvents] = useState<Event[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState<EventFilter>("all");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");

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

    const categories = useMemo(
        () => Array.from(new Set(events.flatMap((event) => event.categorie?.nom ? [event.categorie.nom] : []))).sort(),
        [events],
    );

    const filteredEvents = useMemo(() => events
        .filter((event) => filter === "all" || eventStatus(event) === filter)
        .filter((event) => category === "all" || event.categorie?.nom === category)
        .filter((event) => event.titre.toLocaleLowerCase("fr").includes(search.trim().toLocaleLowerCase("fr")))
        .sort((a, b) => eventDateTime(a).getTime() - eventDateTime(b).getTime()), [events, filter, category, search]);

    const groups = useMemo(() => {
        const byDay = new Map<string, Event[]>();
        filteredEvents.forEach((event) => {
            const date = eventDateTime(event);
            const key = format(date, "yyyy-MM-dd");
            byDay.set(key, [...(byDay.get(key) || []), event]);
        });
        return Array.from(byDay.entries());
    }, [filteredEvents]);

    const updateStatus = async (event: Event, nextStatus: "actif" | "annule" | "termine") => {
        if (nextStatus === "annule" && !window.confirm("Êtes-vous sûr de vouloir annuler cet événement ?")) return;
        try {
            const response = await fetch(`/api/events/${event.id_evenement}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ statut: nextStatus }),
            });
            if (!response.ok) throw new Error("Impossible de mettre à jour l’événement.");
            await fetchEvents();
        } catch (error) {
            console.error("Failed to update event status", error);
        }
    };

    const deleteEvent = async (event: Event) => {
        if (!window.confirm(`Supprimer « ${event.titre} » ? Cette action est définitive.`)) return;
        try {
            const response = await fetch(`/api/events/${event.id_evenement}`, { method: "DELETE" });
            if (!response.ok) throw new Error("Impossible de supprimer l’événement.");
            setEvents((current) => current.filter((item) => item.id_evenement !== event.id_evenement));
        } catch (error) {
            console.error("Failed to delete event", error);
        }
    };

    if (status === "loading" || isLoading) {
        return <div className="loading-screen" role="status">Chargement de votre agenda…</div>;
    }

    const filters: { id: EventFilter; label: string }[] = [
        { id: "all", label: `Tous (${events.length})` },
        { id: "upcoming", label: `À venir (${events.filter((event) => eventStatus(event) === "upcoming").length})` },
        { id: "done", label: `Terminés (${events.filter((event) => eventStatus(event) === "done").length})` },
        { id: "cancelled", label: `Annulés (${events.filter((event) => eventStatus(event) === "cancelled").length})` },
    ];

    return (
        <>
            <Navbar />
            <main className="wrap page">
                <div className="page-heading">
                    <div>
                        <h1>Mon agenda</h1>
                        <p className="muted">Retrouvez et gérez tous vos événements.</p>
                    </div>
                    <Link href="/events/new" className="btn btn-primary">
                        <Plus size={17} /> Nouvel événement
                    </Link>
                </div>

                <div className="events-toolbar">
                    <div className="filter-tabs" role="tablist" aria-label="Filtrer par statut">
                        {filters.map(({ id, label }) => (
                            <button
                                type="button"
                                role="tab"
                                aria-selected={filter === id}
                                className={`filter-tab ${filter === id ? "active" : ""}`}
                                key={id}
                                onClick={() => setFilter(id)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <div className="event-filters">
                        <label className="search-field">
                            <Search size={17} aria-hidden="true" />
                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Rechercher un événement"
                                aria-label="Rechercher un événement"
                            />
                        </label>
                        <select
                            className="filter-select"
                            value={category}
                            onChange={(event) => setCategory(event.target.value)}
                            aria-label="Filtrer par catégorie"
                        >
                            <option value="all">Toutes les catégories</option>
                            {categories.map((name) => <option value={name} key={name}>{name}</option>)}
                        </select>
                    </div>
                </div>

                <div className="events-groups">
                    {groups.length ? groups.map(([day, dayEvents]) => (
                        <section key={day}>
                            <h2 className="day-heading">
                                {format(eventDateTime(dayEvents[0]), "EEEE d MMMM", { locale: fr })}
                            </h2>
                            <div className="glass-card event-list-card">
                                {dayEvents.map((event) => {
                                    const date = eventDateTime(event);
                                    const state = eventStatus(event);
                                    const color = event.categorie?.couleur || "var(--primary-light)";
                                    return (
                                        <article className={`event-row full-event-row ${state}`} key={event.id_evenement}>
                                            <div className="date-tile" style={{ "--tile-color": color } as React.CSSProperties}>
                                                <span>{format(date, "MMM", { locale: fr }).replace(".", "")}</span>
                                                <strong>{format(date, "d")}</strong>
                                            </div>
                                            <div className="event-summary">
                                                <strong>{event.titre}</strong>
                                                <span className="muted">
                                                    <Clock3 size={14} /> {event.heure}
                                                    {event.categorie && <span className="event-category" style={{ color }}> · {event.categorie.nom}</span>}
                                                </span>
                                                {event.lieu && <span className="muted"><MapPin size={14} /> {event.lieu}</span>}
                                            </div>
                                            <span className="status-chip event-status-chip" style={{ "--chip-color": statusColors[state] } as React.CSSProperties}>
                                                {statusLabels[state]}
                                            </span>
                                            <div className="event-actions">
                                                {state === "upcoming" ? (
                                                    <>
                                                        <button type="button" className="nav-icon" onClick={() => updateStatus(event, "termine")} title="Marquer terminé" aria-label={`Marquer ${event.titre} comme terminé`}><Check size={18} /></button>
                                                        <button type="button" className="nav-icon danger" onClick={() => updateStatus(event, "annule")} title="Annuler" aria-label={`Annuler ${event.titre}`}><CircleX size={18} /></button>
                                                    </>
                                                ) : (
                                                    <button type="button" className="nav-icon" onClick={() => updateStatus(event, "actif")} title="Rétablir" aria-label={`Rétablir ${event.titre}`}><RotateCcw size={18} /></button>
                                                )}
                                                <Link className="nav-icon" href={`/events/${event.id_evenement}/edit`} title="Modifier" aria-label={`Modifier ${event.titre}`}><Pencil size={17} /></Link>
                                                <button type="button" className="nav-icon danger" onClick={() => deleteEvent(event)} title="Supprimer" aria-label={`Supprimer ${event.titre}`}><Trash2 size={17} /></button>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    )) : (
                        <div className="glass-card empty-state">
                            <CalendarDays size={30} />
                            <strong>{events.length ? "Aucun événement correspondant" : "Aucun événement"}</strong>
                            <span className="muted">
                                {events.length ? "Essayez de modifier vos filtres." : "Commencez par créer votre premier événement."}
                            </span>
                            {!events.length && <Link href="/events/new" className="btn btn-primary">Nouvel événement</Link>}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
