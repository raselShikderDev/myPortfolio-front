import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import pool from "@/lib/db";

export async function POST(request: NextRequest) {
  let user: Awaited<ReturnType<typeof verifyToken>>;
  try {
    const token = request.headers.get("authorization")?.split(" ")[1];
    user = await verifyToken(token as string);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Authentication failed" },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const resumeFile = formData.get("resume") as File;

    if (!(resumeFile instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Resume file is required" },
        { status: 400 }
      );
    }

    // Validate file size (max 10MB)
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    if (resumeFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "File size exceeds 10MB limit" },
        { status: 400 }
      );
    }

    // Validate file type
    const ALLOWED_FILE_TYPES = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!ALLOWED_FILE_TYPES.includes(resumeFile.type)) {
      return NextResponse.json(
        { success: false, message: "Invalid file type. Only PDF, DOC, and DOCX files are allowed." },
        { status: 400 }
      );
    }

    // Convert File to Buffer
    const arrayBuffer = await resumeFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to cloud storage (e.g., Cloudinary or S3)
    // For this example, we'll just return a success message
    // In a real app, you would upload the buffer to your storage provider
    const uploadResult = {
      url: `https://example.com/resumes/${resumeFile.name}`,
      key: resumeFile.name,
    };

    logger.log("Resume uploaded successfully");

    return NextResponse.json(
      { success: true, url: uploadResult.url, key: uploadResult.key },
      { status: 200 }
    );
  } catch (error) {
    logger.error("Error uploading resume:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error during upload" },
      { status: 500 }
    );
  }
}