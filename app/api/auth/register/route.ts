// File: app/api/auth/register/route.ts

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hash } from "bcryptjs";
import * as z from "zod";

const userSchema = z.object({
    nom: z.string().min(1, "Le nom est requis"),
    email: z.string().min(1, "L'email est requis").email("Email invalide"),
    mot_de_passe: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, nom, mot_de_passe } = userSchema.parse(body);

        const existingUser = await db.utilisateur.findUnique({
            where: { email: email },
        });

        if (existingUser) {
            return NextResponse.json(
                { user: null, message: "Un utilisateur avec cet email existe déjà" },
                { status: 409 }
            );
        }

        const hashedPassword = await hash(mot_de_passe, 10);

        const newUser = await db.utilisateur.create({
            data: {
                nom,
                email,
                mot_de_passe: hashedPassword,
            },
        });

        const { mot_de_passe: newUserPassword, ...rest } = newUser;

        return NextResponse.json(
            { user: rest, message: "Utilisateur créé avec succès" },
            { status: 201 }
        );
    } catch (error) {
        // !!! THIS IS THE MOST IMPORTANT PART !!!
        // It will print the real error message to your terminal.
        console.error("REGISTRATION ERROR:", error);

        return NextResponse.json(
            { message: "Une erreur interne du serveur est survenue" },
            { status: 500 }
        );
    }
}