"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarDays, CheckCircle2, Loader2, LockKeyhole, Tag } from "lucide-react";

const loginSchema = z.object({
    email: z.string().min(1, "L'email est requis").email("Email invalide"),
    password: z.string().min(1, "Le mot de passe est requis"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginFormValues) => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await signIn("credentials", {
                redirect: false,
                email: data.email,
                password: data.password,
            });

            if (result?.error) {
                setError("Email ou mot de passe incorrect");
            } else {
                router.push("/dashboard");
                router.refresh();
            }
        } catch {
            setError("Une erreur est survenue");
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
                        <h1 className="auth-title">Content de vous revoir</h1>
                        <p className="muted auth-description">Connectez-vous pour retrouver votre agenda.</p>

                        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
                            {error && <p className="error-message" role="alert">{error}</p>}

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
                                <label className="form-label" htmlFor="password">Mot de passe</label>
                                <input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    {...register("password")}
                                    className="glass-input"
                                    placeholder="••••••••"
                                />
                                {errors.password && <p className="field-error">{errors.password.message}</p>}
                            </div>

                            <button type="submit" disabled={isLoading} className="btn btn-primary auth-submit">
                                {isLoading && <Loader2 size={17} className="animate-spin" />}
                                Se connecter
                            </button>
                        </form>
                    </div>

                    <p className="auth-switch muted">
                        Pas encore de compte ?{" "}
                        <Link href="/register">Inscription</Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
