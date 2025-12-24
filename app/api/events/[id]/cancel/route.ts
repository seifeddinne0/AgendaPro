import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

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
        const event = await db.evenement.updateMany({
            where: {
                id_evenement: parseInt(id),
                id_user: parseInt(session.user.id),
            },
            data: {
                statut: "annule",
            },
        });

        if (!event.count) {
            return new NextResponse("Not Found", { status: 404 });
        }

        return NextResponse.json({ message: "Event cancelled successfully" });
    } catch (error) {
        console.error("Cancel event error:", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
