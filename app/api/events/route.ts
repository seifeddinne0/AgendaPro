import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import * as z from "zod";

const eventSchema = z.object({
    titre: z.string().min(1, "Le titre est requis"),
    description: z.string().optional(),
    date: z.string().min(1, "La date est requise"),
    heure: z.string().min(1, "L'heure est requise"),
    lieu: z.string().optional(),
    id_categorie: z.number().optional(),
});

export async function GET(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const events = await db.evenement.findMany({
            where: {
                id_user: parseInt(session.user.id),
            },
            include: {
                categorie: true,
            },
            orderBy: {
                date: "asc",
            },
        });

        return NextResponse.json(events);
    } catch (error) {
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    try {
        const body = await req.json();
        const { titre, description, date, heure, lieu, id_categorie } = eventSchema.parse(body);

        const event = await db.evenement.create({
            data: {
                titre,
                description,
                date: new Date(date),
                heure,
                lieu,
                id_categorie,
                id_user: parseInt(session.user.id),
            },
        });

        return NextResponse.json(event);
    } catch (error) {
        console.error("EVENT_POST", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
