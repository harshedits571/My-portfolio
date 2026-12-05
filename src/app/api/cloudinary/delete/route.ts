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

  const body = (await req.json().catch(() => ({}))) as {
    publicId?: string;
    resourceType?: "video" | "image";
  };

  if (!body.publicId) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const resourceType = body.resourceType === "image" ? "image" : "video";
  const timestamp = Math.floor(Date.now() / 1000);

  const paramsToSign = `public_id=${body.publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  const formData = new FormData();
  formData.append("public_id", body.publicId);
  formData.append("timestamp", String(timestamp));
  formData.append("api_key", apiKey);
  formData.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.error?.message || "Cloudinary delete failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, result: data });
}
