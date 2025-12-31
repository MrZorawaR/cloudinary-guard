// app/api/images/route.ts
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const { data } = await supabase
    .from("images")
    .select("*")
    .order("created_at", { ascending: false });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File;

  if (!file || file.size > 1_000_000) {
    return new NextResponse("Invalid file", { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const upload = await cloudinary.uploader.upload_stream(
    {
      folder: "uploads",
      transformation: [{ width: 1600, crop: "limit" }],
      strip_exif: true,
    },
    async (error, result) => {
      if (error || !result) throw error;

      await supabase.from("images").insert({
        public_id: result.public_id,
      });
    }
  );

  upload.end(buffer);

  return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
  const { public_id } = await req.json();

  await cloudinary.uploader.destroy(public_id);
  await supabase.from("images").delete().eq("public_id", public_id);

  return NextResponse.json({ success: true });
}
