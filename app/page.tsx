import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Check, LockKeyhole, Tag, Zap } from "lucide-react";

const previewEvents = [
    { time: "09:00", title: "Cours de base de données", category: "Université", color: "var(--blue)" },
    { time: "13:30", title: "Sprint review du projet", category: "Projet", color: "var(--primary-light)" },
    { time: "17:00", title: "Séance de sport", category: "Santé", color: "var(--teal)" },
    { time: "20:30", title: "Réviser l’anglais", category: "Perso", color: "var(--amber)" },
];

const steps = [
    ["Créez votre compte", "Une adresse e-mail et un mot de passe suffisent."],
    ["Ajoutez vos événements", "Titre, date, catégorie : c’est tout."],
    ["Suivez votre progression", "Marquez chaque événement comme terminé ou annulé."],
];

const features = [
    {
        icon: LockKeyhole,
        title: "Un agenda privé",
        description: "Vos événements sont liés à votre compte. Vous seul les voyez.",
        color: "var(--primary-light)",
    },
    {
        icon: Zap,
        title: "Rapide à utiliser",
        description: "Ajoutez ou modifiez un événement en quelques secondes.",
        color: "var(--blue)",
    },
    {
        icon: Tag,
        title: "Catégories en couleur",
        description: "Classez vos journées : études, sport, projets, loisirs.",
        color: "var(--teal)",
    },
];

export default function Home() {
    return (
        <>
            <Navbar />
            <main>
                <section className="wrap hero-grid">
                    <div className="hero-copy">
                        <h1>Gérez votre temps avec AgendaPro</h1>
                        <p>
                            Un agenda personnel simple et rapide. Planifiez vos journées,
                            classez vos événements par catégorie et suivez ce qui est fait.
                        </p>
                        <div className="hero-actions">
                            <Link href="/register" className="btn btn-primary hero-button">
                                Commencer gratuitement
                            </Link>
                            <Link href="/login" className="btn btn-ghost hero-button">
                                Se connecter
                            </Link>
                        </div>
                    </div>

                    <div className="glass-card agenda-preview">
                        <div className="preview-heading">
                            <div>
                                <span className="muted small-copy">Aujourd’hui</span>
                                <h2>4 événements</h2>
                            </div>
                            <span className="status-chip" style={{ "--chip-color": "var(--teal)" } as React.CSSProperties}>
                                1 terminé
                            </span>
                        </div>
                        {previewEvents.map((event) => (
                            <div className="preview-event" key={event.time}>
                                <span className="muted preview-time">{event.time}</span>
                                <span className="preview-color" style={{ backgroundColor: event.color }} />
                                <div className="preview-event-copy">
                                    <strong>{event.title}</strong>
                                    <span className="muted small-copy">{event.category}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="wrap marketing-section">
                    <h2>Prêt en trois étapes</h2>
                    <div className="steps-grid">
                        {steps.map(([title, description], index) => (
                            <article className="step-item" key={title}>
                                <span className="step-number">{index + 1}</span>
                                <div>
                                    <h3>{title}</h3>
                                    <p className="muted">{description}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="wrap marketing-section features-section">
                    <h2>Tout ce qu’il faut pour s’organiser</h2>
                    <div className="glass-card features-grid">
                        {features.map(({ icon: Icon, title, description, color }) => (
                            <article className="feature-item" key={title}>
                                <span className="feature-icon" style={{ "--icon-color": color } as React.CSSProperties}>
                                    <Icon size={22} />
                                </span>
                                <h3>{title}</h3>
                                <p className="muted">{description}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="wrap closing-section">
                    <div className="glass-card closing-card">
                        <div>
                            <h2>Prêt à vous organiser ?</h2>
                            <p className="muted">Créez votre compte en moins d’une minute.</p>
                        </div>
                        <Link href="/register" className="btn btn-primary">
                            Créer mon compte <Check size={17} />
                        </Link>
                    </div>
                </section>
            </main>
        </>
    );
}
