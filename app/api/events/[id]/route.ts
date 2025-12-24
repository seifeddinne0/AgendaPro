import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendEventStatusEmail } from "@/lib/email";
import * as z from "zod";

const eventSchema = z.object({
    titre: z.string().min(1, "Le titre est requis"),
    description: z.string().optional(),
    date: z.string().min(1, "La date est requise"),
    heure: z.string().min(1, "L'heure est requise"),
    lieu: z.string().optional(),
});

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = await params;

    try {
        const event = await db.evenement.findUnique({
            where: {
                id_evenement: parseInt(id),
                id_user: parseInt(session.user.id),
            },
        });

        if (!event) {
            return new NextResponse("Not Found", { status: 404 });
        }

        return NextResponse.json(event);
    } catch (error) {
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = await params;

    try {
        const event = await db.evenement.deleteMany({
            where: {
                id_evenement: parseInt(id),
                id_user: parseInt(session.user.id),
            },
        });

        if (!event.count) {
            return new NextResponse("Not Found", { status: 404 });
        }

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await getServerSession(authOptions);

    if (!session) {
        return new NextResponse("Unauthorized", { status: 401 });
    }

    const { id } = await params;

    try {
        const body = await req.json();
        const { titre, description, date, heure, lieu, id_categorie, statut } = eventSchema.extend({
            id_categorie: z.number().optional(),
            statut: z.enum(["actif", "annule", "termine"]).optional(),
        }).parse(body);

        const event = await db.evenement.findFirst({
            where: {
                id_evenement: parseInt(id),
                id_user: parseInt(session.user.id),
            },
            include: {
                utilisateur: true,
            },
        });

        if (!event) {
            return new NextResponse("Not Found", { status: 404 });
        }

        const updatedEvent = await db.evenement.update({
            where: {
                id_evenement: event.id_evenement,
            },
            data: {
                titre,
                description,
                date: new Date(date),
                heure,
                lieu,
                id_categorie,
                statut,
            },
        });

        if (statut && statut !== event.statut && (statut === 'annule' || statut === 'termine')) {
            await sendEventStatusEmail(event.utilisateur.email, event.titre, statut);
        }

        return NextResponse.json(updatedEvent);
    } catch (error) {
        console.error("EVENT_PATCH", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
