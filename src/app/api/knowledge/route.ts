import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/knowledge - List all knowledge entries
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } },
        { tags: { contains: search } },
      ];
    }

    const entries = await db.knowledgeEntry.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ data: entries });
  } catch (error) {
    console.error("Error fetching knowledge entries:", error);
    return NextResponse.json(
      { error: "Failed to fetch knowledge entries" },
      { status: 500 }
    );
  }
}

// POST /api/knowledge - Create a knowledge entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, category, tags } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    const entry = await db.knowledgeEntry.create({
      data: {
        title,
        content,
        category: category || "通用",
        tags: tags || "",
      },
    });

    return NextResponse.json({ data: entry }, { status: 201 });
  } catch (error) {
    console.error("Error creating knowledge entry:", error);
    return NextResponse.json(
      { error: "Failed to create knowledge entry" },
      { status: 500 }
    );
  }
}
