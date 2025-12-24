"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";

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
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass-card w-full max-w-md space-y-8">
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Créer un compte
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        Rejoignez AgendaPro dès aujourd'hui
                    </p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}

                    <div className="space-y-4">
                        <div>
                            <label htmlFor="nom" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Nom complet
                            </label>
                            <input
                                id="nom"
                                type="text"
                                {...register("nom")}
                                className="glass-input mt-1 block w-full"
                                placeholder="your name"
                            />
                            {errors.nom && (
                                <p className="text-red-500 text-xs mt-1">{errors.nom.message}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Adresse email
                            </label>
                            <input
                                id="email"
                                type="email"
                                {...register("email")}
                                className="glass-input mt-1 block w-full"
                                placeholder="yourname@exemple.com"
                            />
                            {errors.email && (
                                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="mot_de_passe" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Mot de passe
                            </label>
                            <input
                                id="mot_de_passe"
                                type="password"
                                {...register("mot_de_passe")}
                                className="glass-input mt-1 block w-full"
                                placeholder="••••••••"
                            />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Minimum 6 caractères, 1 majuscule, 1 chiffre
                            </p>
                            {errors.mot_de_passe && (
                                <p className="text-red-500 text-xs mt-1">{errors.mot_de_passe.message}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-200">
                                Confirmer le mot de passe
                            </label>
                            <input
                                id="confirmPassword"
                                type="password"
                                {...register("confirmPassword")}
                                className="glass-input mt-1 block w-full"
                                placeholder="••••••••"
                            />
                            {errors.confirmPassword && (
                                <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="glass-button w-full flex justify-center items-center bg-purple-600 hover:bg-purple-700 text-white"
                        >
                            {isLoading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : null}
                            S'inscrire
                        </button>
                    </div>
                </form>

                <div className="text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Déjà un compte ?{" "}
                        <Link href="/login" className="font-medium text-purple-600 hover:text-purple-500 dark:text-purple-400">
                            Se connecter
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
