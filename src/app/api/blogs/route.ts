import { NextResponse } from "next/server";
import { BASE_URL } from "@/lib/apiConfig";

import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const res = await fetch(`${BASE_URL}/blogs/all`, {
      next: { tags: ["blogs"] },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Failed to fetch blogs" },
        { status: res.status }
      );
    }

    const data = await res.json();

    return NextResponse.json(data.data);
  } catch (error) {
    logger.error(error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
