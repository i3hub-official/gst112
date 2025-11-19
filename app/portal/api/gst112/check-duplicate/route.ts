// ============================================
// CHECK DUPLICATE
// File: app/api/portal/gst112/check-duplicate/route.ts
// ============================================
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { protectData } from "@/lib/security/dataProtection";
interface CheckDuplicateRequest {
  jambNumber?: string;
  matricNumber?: string;
}
export async function POST(request: NextRequest) {
  try {
    const body: CheckDuplicateRequest = await request.json();
    if (!body.jambNumber && !body.matricNumber) {
      return NextResponse.json(
        {
          success: false,
          error: "JAMB number or matric number is required",
        },
        { status: 400 }
      );
    }
    const conditions = [];
    if (body.jambNumber) {
      const jambProtected = await protectData(
        body.jambNumber.trim().toUpperCase(),
        "phone"
      );
      conditions.push({
        jambRegSearchHash: jambProtected.searchHash,
      });
    }
    if (body.matricNumber) {
      conditions.push({
        matricNumber: body.matricNumber.trim().toUpperCase(),
      });
    }
    const existing = await prisma.student.findFirst({
      where: { OR: conditions },
    });
    return NextResponse.json({
      success: true,
      data: {
        exists: !!existing,
        message: existing
          ? "A student with this information is already registered"
          : "No duplicate found",
      },
    });
  } catch (error) {
    console.error("Duplicate check error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to check for duplicates",
      },
      { status: 500 }
    );
  }
}