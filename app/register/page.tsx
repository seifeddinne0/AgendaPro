"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarDays, CheckCircle2, Loader2, LockKeyhole, Tag } from "lucide-react";

const registerSchema = z.object({
    nom: z.string().min(1, "Le nom est requis"),
    email: z.string().min(1, "L'email est requis").email("Email invalide"),
    mot_de_passe: z
        .string()
        .min(6, "Le mot de passe doit contenir au moins 6 caractères")
        .regex(
            new RegExp(".*[A-Z].*"),
            "Le mot de passe doit contenir au moins une majuscule"
        )
        .regex(
            new RegExp(".*[0-9].*"),
            "Le mot de passe doit contenir au moins un chiffre"
        ),
    confirmPassword: z.string().min(1, "La confirmation du mot de passe est requise"),
}).refine((data) => data.mot_de_passe === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
    });

    const onSubmit = async (data: RegisterFormValues) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nom: data.nom,
                    email: data.email,
                    mot_de_passe: data.mot_de_passe,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || "Une erreur est survenue");
            }

            router.push("/login");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Une erreur est survenue");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <main className="auth-layout">
            <aside className="auth-brand-panel">
                <Link href="/" className="brand">
                    <span className="brand-mark"><CalendarDays size={20} /></span>
                    <span>AgendaPro</span>
                </Link>
                <div>
                    <h1 className="auth-hero-title">Votre semaine, enfin claire.</h1>
                    <div className="auth-benefits">
                        <div><LockKeyhole size={20} /><span>Un agenda privé, lié à votre compte</span></div>
                        <div><Tag size={20} /><span>Des catégories en couleur</span></div>
                        <div><CheckCircle2 size={20} /><span>Suivez ce qui est fait</span></div>
                    </div>
                </div>
                <p className="faint small-copy">© AgendaPro</p>
            </aside>

            <section className="auth-form-panel">
                <div className="auth-content">
                    <Link href="/" className="brand auth-mobile-brand">
                        <span className="brand-mark"><CalendarDays size={21} /></span>
                        <span>AgendaPro</span>
                    </Link>
                    <div className="glass-card auth-card">
                        <h1 className="auth-title">Créez votre agenda</h1>
                        <p className="muted auth-description">Gratuit, simple, prêt en une minute.</p>

                        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                            {error && <p className="error-message" role="alert">{error}</p>}

                            <div>
                                <label className="form-label" htmlFor="nom">Nom</label>
                                <input
                                    id="nom"
                                    type="text"
                                    autoComplete="name"
                                    {...register("nom")}
                                    className="glass-input"
                                    placeholder="Votre nom"
                                />
                                {errors.nom && <p className="field-error">{errors.nom.message}</p>}
                            </div>

                            <div>
                                <label className="form-label" htmlFor="email">E-mail</label>
                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    {...register("email")}
                                    className="glass-input"
                                    placeholder="vous@exemple.com"
                                />
                                {errors.email && <p className="field-error">{errors.email.message}</p>}
                            </div>

                            <div>
                                <label className="form-label" htmlFor="mot_de_passe">Mot de passe</label>
                                <input
                                    id="mot_de_passe"
                                    type="password"
                                    autoComplete="new-password"
                                    {...register("mot_de_passe")}
                                    className="glass-input"
                                    placeholder="••••••••"
                                />
                                <p className="faint password-hint">Minimum 6 caractères, 1 majuscule, 1 chiffre.</p>
                                {errors.mot_de_passe && <p className="field-error">{errors.mot_de_passe.message}</p>}
                            </div>

                            <div>
                                <label className="form-label" htmlFor="confirmPassword">Confirmer le mot de passe</label>
                                <input
                                    id="confirmPassword"
                                    type="password"
                                    autoComplete="new-password"
                                    {...register("confirmPassword")}
                                    className="glass-input"
                                    placeholder="••••••••"
                                />
                                {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}
                            </div>

                            <button type="submit" disabled={isLoading} className="btn btn-primary auth-submit">
                                {isLoading && <Loader2 size={17} className="animate-spin" />}
                                Créer mon compte
                            </button>
                        </form>
                    </div>

                    <p className="auth-switch muted">
                        Déjà un compte ?{" "}
                        <Link href="/login">Connexion</Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
