import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { authOptions } from "@/lib/auth";

export async function GET() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const user = await db.utilisateur.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const categories = await db.categorie.findMany({
            where: { id_user: user.id_user },
            orderBy: { nom: 'asc' },
        });

        return NextResponse.json(categories);
    } catch (error) {
        return NextResponse.json({ error: "Error fetching categories" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const { nom, couleur } = await req.json();

        const user = await db.utilisateur.findUnique({
            where: { email: session.user.email },
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const category = await db.categorie.create({
            data: {
                nom,
                couleur,
                id_user: user.id_user,
            },
        });

        return NextResponse.json(category);
    } catch (error) {
        return NextResponse.json({ error: "Error creating category" }, { status: 500 });
    }
}
