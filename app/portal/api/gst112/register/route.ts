// ============================================
// GST 112 REGISTRATION API BACKEND
// File: app/api/portal/gst112/register/route.ts
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { protectData, PasswordSecurity } from "@/lib/security/dataProtection";
import { JWTUtils } from "@/lib/server/jwt";

// ============================================
// TYPES & INTERFACES
// ============================================

interface RegistrationRequest {
  // Step 1: Terms
  acceptedTerms: boolean;

  // Step 2: Student Info
  hasMatricNumber: "yes" | "no";
  matricNumber?: string;
  jambNumber: string;

  // Step 3: Personal Details
  surname: string;
  firstName: string;
  otherName?: string;
  gender: "MALE" | "FEMALE";
  profileImage?: string; // Base64
  profileImageSize?: number;

  // Step 4: Academic Info
  college: string;
  department: string;
  phoneNumber: string;
}

interface ValidationError {
  field: string;
  message: string;
}

// ============================================
// VALIDATION UTILITIES
// ============================================

class RegistrationValidator {
  private errors: ValidationError[] = [];

  // Validate JAMB Number: 12-13 digits + 2 uppercase letters
  validateJambNumber(jambNumber: string): boolean {
    const trimmed = jambNumber.trim().toUpperCase();
    const pattern = /^\d{12,13}[A-Z]{2}$/;

    if (!pattern.test(trimmed)) {
      this.errors.push({
        field: "jambNumber",
        message:
          "JAMB number must be 12-13 digits followed by 2 uppercase letters",
      });
      return false;
    }
    return true;
  }

  // Validate Matric Number: Must contain / or -
  validateMatricNumber(matricNumber: string): boolean {
    const trimmed = matricNumber.trim().toUpperCase();

    if (!trimmed.includes("/") && !trimmed.includes("-")) {
      this.errors.push({
        field: "matricNumber",
        message: "Matric number must contain / or -",
      });
      return false;
    }
    return true;
  }

  // Validate Phone Number: 11 digits
  validatePhoneNumber(phoneNumber: string): boolean {
    const trimmed = phoneNumber.trim();
    const pattern = /^[0-9]{11}$/;

    if (!pattern.test(trimmed)) {
      this.errors.push({
        field: "phoneNumber",
        message: "Phone number must be exactly 11 digits",
      });
      return false;
    }
    return true;
  }

  // Validate Profile Image Size: 7-20KB
  validateProfileImageSize(imageSize?: number): boolean {
    if (imageSize && (imageSize < 7 || imageSize > 20)) {
      this.errors.push({
        field: "profileImage",
        message: "Profile image must be between 7KB and 20KB",
      });
      return false;
    }
    return true;
  }

  // Validate Required Fields
  validateRequiredFields(data: RegistrationRequest): boolean {
    const required = [
      { field: "jambNumber", value: data.jambNumber },
      { field: "surname", value: data.surname },
      { field: "firstName", value: data.firstName },
      { field: "gender", value: data.gender },
      { field: "college", value: data.college },
      { field: "department", value: data.department },
      { field: "phoneNumber", value: data.phoneNumber },
    ];

    for (const { field, value } of required) {
      if (!value || value.trim() === "") {
        this.errors.push({
          field,
          message: `${field} is required`,
        });
      }
    }

    if (!data.acceptedTerms) {
      this.errors.push({
        field: "acceptedTerms",
        message: "You must accept terms and conditions",
      });
    }

    if (data.hasMatricNumber === "yes" && !data.matricNumber?.trim()) {
      this.errors.push({
        field: "matricNumber",
        message: "Matric number is required when 'has matric number' is yes",
      });
    }

    return this.errors.length === 0;
  }

  getErrors(): ValidationError[] {
    return this.errors;
  }

  hasErrors(): boolean {
    return this.errors.length > 0;
  }
}

// ============================================
// REGISTRATION SERVICE
// ============================================

class GST112RegistrationService {
  /**
   * Check for duplicate registrations
   */
  async checkDuplicates(jambNumber: string, matricNumber?: string) {
    const jambProtected = await protectData(
      jambNumber.trim().toUpperCase(),
      "phone"
    );

    const existingByJamb = await prisma.student.findFirst({
      where: {
        jambRegSearchHash: jambProtected.searchHash,
      },
    });

    if (existingByJamb) {
      throw new Error("A student with this JAMB number is already registered");
    }

    if (matricNumber) {
      const matricProtected = await protectData(
        matricNumber.trim().toUpperCase(),
        "phone"
      );

      const existingByMatric = await prisma.student.findFirst({
        where: {
          OR: [{ matricNumber: matricNumber.trim().toUpperCase() }],
        },
      });

      if (existingByMatric) {
        throw new Error(
          "A student with this matric number is already registered"
        );
      }
    }
  }

  /**
   * Check if registration period is active
   */
  async checkRegistrationPeriod() {
    const course = await prisma.course.findFirst({
      where: { code: "GST 112" },
    });

    if (!course) {
      throw new Error("GST 112 course not found");
    }

    if (!course.isRegistrationOpen) {
      throw new Error("Registration period is not currently open");
    }

    const now = new Date();
    if (
      course.registrationStartDate &&
      course.registrationEndDate &&
      (now < course.registrationStartDate || now > course.registrationEndDate)
    ) {
      throw new Error("Registration is outside the allowed period");
    }

    return course;
  }

  /**
   * Create user account
   */
  async createUser(email: string, firstName: string, lastName: string) {
    // Generate secure password
    const temporaryPassword = PasswordSecurity.generateSecurePassword(12);
    const passwordHash = await PasswordSecurity.hashPassword(temporaryPassword);

    const user = await prisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        name: `${firstName} ${lastName}`,
        role: "STUDENT",
        isActive: false, // Activate after email verification
        passwordHash,
        emailVerificationRequired: true,
      },
    });

    return { user, temporaryPassword };
  }

  /**
   * Register student
   */
  async registerStudent(
    data: RegistrationRequest,
    ipAddress?: string,
    userAgent?: string
  ) {
    // Start transaction
    return await prisma.$transaction(async (tx) => {
      // Protect sensitive data
      const emailProtected = await protectData(
        `${data.jambNumber.trim().toLowerCase()}@student.mouau.edu.ng`,
        "email"
      );
      const phoneProtected = await protectData(
        data.phoneNumber.trim(),
        "phone"
      );
      const jambProtected = await protectData(
        data.jambNumber.trim().toUpperCase(),
        "phone"
      );

      const finalMatricNumber =
        data.hasMatricNumber === "no"
          ? data.jambNumber.trim().toUpperCase()
          : data.matricNumber!.trim().toUpperCase();

      // Create user account
      const { user, temporaryPassword } = await this.createUser(
        emailProtected.encrypted,
        data.firstName.trim(),
        data.surname.trim()
      );

      // Create student profile
      const student = await tx.student.create({
        data: {
          userId: user.id,
          matricNumber: finalMatricNumber,
          jambRegNumber: data.jambNumber.trim().toUpperCase(),
          hasMatricNumber: data.hasMatricNumber === "yes",

          // Personal Information (encrypted)
          firstName: data.firstName.trim(),
          lastName: data.surname.trim(),
          otherName: data.otherName?.trim() || null,
          gender: data.gender,
          phone: phoneProtected.encrypted,
          email: emailProtected.encrypted,
          passportUrl: data.profileImage || null,
          profileImageSize: data.profileImageSize || null,

          // Academic Information
          college: data.college,
          department: data.department,
          course: "GST 112 - Nigerian People and Culture",
          state: "Not Specified", // Can be collected later
          lga: "Not Specified", // Can be collected later

          // Terms Acceptance
          acceptedTerms: data.acceptedTerms,
          termsAcceptedAt: new Date(),

          // Search Hashes
          emailSearchHash: emailProtected.searchHash,
          phoneSearchHash: phoneProtected.searchHash,
          jambRegSearchHash: jambProtected.searchHash,

          // Activity
          lastActivityAt: new Date(),
        },
      });

      // Find GST 112 course
      const course = await tx.course.findFirst({
        where: { code: "GST 112" },
      });

      if (course) {
        // Create enrollment
        await tx.enrollment.create({
          data: {
            studentId: student.id,
            courseId: course.id,
            dateEnrolled: new Date(),
            isCompleted: false,
            progress: 0,
          },
        });
      }

      // Log registration activity
      await tx.auditLog.create({
        data: {
          userId: user.id,
          action: "GST112_REGISTRATION",
          resourceType: "STUDENT",
          resourceId: student.id,
          details: {
            college: data.college,
            department: data.department,
            hasMatricNumber: data.hasMatricNumber,
          },
          ipAddress,
          userAgent,
          securityLevel: "MEDIUM",
        },
      });

      // Log profile image upload if provided
      if (data.profileImage) {
        await tx.auditLog.create({
          data: {
            userId: user.id,
            action: "GST112_PROFILE_IMAGE_UPLOADED",
            resourceType: "STUDENT",
            resourceId: student.id,
            details: {
              imageSize: data.profileImageSize,
            },
            ipAddress,
            userAgent,
          },
        });
      }

      return { student, user, temporaryPassword };
    });
  }
}

// ============================================
// API ROUTE HANDLERS
// ============================================

export async function POST(request: NextRequest) {
  try {
    const body: RegistrationRequest = await request.json();

    // Get client info
    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    // Validate input
    const validator = new RegistrationValidator();

    if (!validator.validateRequiredFields(body)) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          errors: validator.getErrors(),
        },
        { status: 400 }
      );
    }

    // Validate specific fields
    validator.validateJambNumber(body.jambNumber);

    if (body.hasMatricNumber === "yes" && body.matricNumber) {
      validator.validateMatricNumber(body.matricNumber);
    }

    validator.validatePhoneNumber(body.phoneNumber);
    validator.validateProfileImageSize(body.profileImageSize);

    if (validator.hasErrors()) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          errors: validator.getErrors(),
        },
        { status: 400 }
      );
    }

    // Initialize service
    const service = new GST112RegistrationService();

    // Check registration period
    await service.checkRegistrationPeriod();

    // Check for duplicates
    await service.checkDuplicates(
      body.jambNumber,
      body.hasMatricNumber === "yes" ? body.matricNumber : undefined
    );

    // Register student
    const result = await service.registerStudent(body, ipAddress, userAgent);

    // Generate email verification token
    const verificationToken = await JWTUtils.generateEmailVerificationToken({
      type: "school",
      email: result.user.email,
      entityId: result.student.id,
    });

    // TODO: Send welcome email with temporary password and verification link
    // await sendWelcomeEmail({
    //   to: result.user.email,
    //   studentName: `${body.firstName} ${body.surname}`,
    //   temporaryPassword: result.temporaryPassword,
    //   verificationToken,
    // });

    return NextResponse.json(
      {
        success: true,
        message:
          "Registration successful! Please check your email for verification instructions.",
        data: {
          studentId: result.student.id,
          matricNumber: result.student.matricNumber,
          email: result.user.email,
          // Don't send password in production - only via email
          // temporaryPassword: result.temporaryPassword,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);

    // Handle specific errors
    if (error.message.includes("already registered")) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 409 } // Conflict
      );
    }

    if (error.message.includes("Registration period")) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 403 } // Forbidden
      );
    }

    if (error.message.includes("not found")) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Registration failed. Please try again later.",
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// Export for use in other files
export { RegistrationValidator, GST112RegistrationService };
