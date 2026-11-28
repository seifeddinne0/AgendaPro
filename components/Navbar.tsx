"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, LogOut, Tag, UserRound } from "lucide-react";
import { useEffect, useState } from "react";

const navigation = [
    { href: "/dashboard", label: "Tableau de bord", shortLabel: "Accueil", icon: LayoutDashboard },
    { href: "/events-list", label: "Événements", shortLabel: "Agenda", icon: CalendarDays },
    { href: "/dashboard/categories", label: "Catégories", shortLabel: "Catégories", icon: Tag },
    { href: "/profile", label: "Profil", shortLabel: "Profil", icon: UserRound },
];

export default function Navbar() {
    const { data: session } = useSession();
    const pathname = usePathname();
    const [confirmLogout, setConfirmLogout] = useState(false);
    const name = session?.user?.name || "Mon compte";
    const initial = name.trim().charAt(0).toUpperCase() || "A";

    useEffect(() => {
        if (!confirmLogout) return;
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") setConfirmLogout(false);
        };
        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [confirmLogout]);

    const isActive = (href: string) =>
        pathname === href || (href === "/dashboard" && pathname === "/dashboard");

    return (
        <>
            <header className="app-nav">
                <div className="wrap nav-inner">
                    <Link href={session ? "/dashboard" : "/"} className="brand">
                        <span className="brand-mark"><CalendarDays size={20} /></span>
                        <span>AgendaPro</span>
                    </Link>

                    {session && (
                        <nav className="desktop-nav" aria-label="Navigation principale">
                            {navigation.slice(0, 3).map(({ href, label, icon: Icon }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    className={`nav-link ${isActive(href) ? "active" : ""}`}
                                >
                                    <Icon size={16} aria-hidden="true" />
                                    {label}
                                </Link>
                            ))}
                        </nav>
                    )}

                    <div className="nav-actions">
                        {session ? (
                            <>
                                <Link
                                    href="/profile"
                                    className={`nav-link ${isActive("/profile") ? "active" : ""}`}
                                    aria-label="Ouvrir mon profil"
                                >
                                    <span className="avatar">{initial}</span>
                                    <span className="nav-user-copy">
                                        <strong>{name}</strong>
                                        <small>{session.user?.email}</small>
                                    </span>
                                </Link>
                                <button
                                    type="button"
                                    className="nav-icon danger"
                                    onClick={() => setConfirmLogout(true)}
                                    aria-label="Se déconnecter"
                                    title="Se déconnecter"
                                >
                                    <LogOut size={19} />
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="nav-link">Connexion</Link>
                                <Link href="/register" className="btn btn-primary btn-sm">Inscription</Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {session && (
                <nav className="mobile-tabbar" aria-label="Navigation mobile">
                    {navigation.map(({ href, shortLabel, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={isActive(href) ? "active" : ""}
                            aria-current={isActive(href) ? "page" : undefined}
                        >
                            <Icon size={21} aria-hidden="true" />
                            <span>{shortLabel}</span>
                        </Link>
                    ))}
                </nav>
            )}

            {confirmLogout && (
                <div className="modal-backdrop" onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setConfirmLogout(false);
                }}>
                    <section
                        className="modal-panel logout-dialog"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="logout-title"
                        aria-describedby="logout-description"
                    >
                        <span className="logout-icon"><LogOut size={27} /></span>
                        <h2 id="logout-title">Se déconnecter ?</h2>
                        <p id="logout-description" className="muted">
                            {name}, vous devrez vous reconnecter pour retrouver votre agenda.
                            Vos événements restent enregistrés.
                        </p>
                        <div className="logout-actions">
                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={() => setConfirmLogout(false)}
                            >
                                Rester connecté
                            </button>
                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={() => signOut({ callbackUrl: "/" })}
                            >
                                Se déconnecter
                            </button>
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}
