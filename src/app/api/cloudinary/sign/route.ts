import crypto from "crypto";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (
    !cloudName ||
    !apiKey ||
    !apiSecret ||
    cloudName === "YOUR_CLOUD_NAME" ||
    apiKey === "YOUR_API_KEY"
  ) {
    return NextResponse.json(
      {
        error:
          "Missing CLOUDINARY_CLOUD_NAME or CLOUDINARY_API_KEY in .env.local",
      },
      { status: 500 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as { folder?: string };
  const folder = body.folder || "harsh-edits";
  const timestamp = Math.floor(Date.now() / 1000);

  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  return NextResponse.json({
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder,
  });
}
