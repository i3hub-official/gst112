// ============================================
// File: app/portal/api/gst112/status/route.ts
// ============================================
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";

export async function GET(request: NextRequest) {
  try {
    console.log("Status API called at:", request.url);
    // Set response headers to ensure JSON response
    const headers = new Headers({
      "Content-Type": "application/json",
    });
    // Get course for GST112
    let course = await prisma.course.findUnique({
      where: { code: "GST112" },
    });
    // If no course found, create default
    if (!course) {
      console.log("GST112 course not found, creating default");
      course = await prisma.course.create({
        data: {
          code: "GST112",
          title: "Nigerian People and Culture",
          description: "GST112 - Nigerian People and Culture",
          credits: 2,
          level: 100,
          semester: 2,
          isActive: true,
          isRegistrationOpen: true,
          registrationStartDate: new Date(),
          registrationEndDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
          totalCapacity: 1000,
          session: "2024/2025",
          objectives: [],
        },
      });
    }
    const now = new Date();
    const isOpen =
      course.isRegistrationOpen &&
      course.registrationStartDate &&
      course.registrationEndDate &&
      now >= course.registrationStartDate &&
      now <= course.registrationEndDate;
    // Get enrollment count
    const enrollmentCount = await prisma.enrollment.count({
      where: { courseId: course.id },
    });
    const responseData = {
      success: true,
      data: {
        isOpen,
        startDate: course.registrationStartDate?.toISOString(),
        endDate: course.registrationEndDate?.toISOString(),
        totalRegistered: enrollmentCount,
        capacity: course.totalCapacity,
        spotsRemaining: course.totalCapacity
          ? course.totalCapacity - enrollmentCount
          : null,
      },
    };
    console.log("Status response:", responseData);
    return new NextResponse(JSON.stringify(responseData), {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Status check error:", error);
    const headers = new Headers({
      "Content-Type": "application/json",
    });
    return NextResponse.json(
      {
        success: false,
        error: "Failed to check registration status",
        details:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.stack
              : error
            : undefined,
      },
      {
        status: 500,
        headers,
      }
    );
  }
}
