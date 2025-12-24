import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { db } from "@/lib/db";
import { authOptions } from "@/lib/auth";

export async function DELETE(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    const params = await props.params;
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

        const categoryId = parseInt(params.id);

        // Verify ownership
        const category = await db.categorie.findUnique({
            where: { id_categorie: categoryId },
        });

        if (!category) {
            return NextResponse.json({ error: "Category not found" }, { status: 404 });
        }

        if (category.id_user !== user.id_user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        // Delete the category
        // Note: Events associated with this category will have id_categorie set to null
        // if we didn't set onDelete: Cascade or SetNull in schema.
        // Let's check schema. If not handled, we might need to update events first.
        // But usually SetNull is best for optional relations.
        // Checking schema... it says `categorie Categorie? @relation(...)`
        // It doesn't specify onDelete behavior for the relation in Evenement.
        // Default is usually restrict. We should probably update events to null first or allow cascade if safe.
        // For now, let's manually set events to null to be safe.

        await db.evenement.updateMany({
            where: { id_categorie: categoryId },
            data: { id_categorie: null },
        });

        await db.categorie.delete({
            where: { id_categorie: categoryId },
        });

        return NextResponse.json({ message: "Category deleted" });
    } catch (error) {
        console.error("Error deleting category:", error);
        return NextResponse.json({ error: "Error deleting category" }, { status: 500 });
    }
}
