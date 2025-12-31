"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { cloudinaryTransform, CLOUDINARY_SIZES } from "@/lib/image-utils";

export default function AdminPage() {
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchImages() {
    console.log("FETCHING IMAGES");
    const res = await fetch("/api/image", {
      cache: "no-store",
    });
    setImages(await res.json());
  }

  async function uploadImage(e: any) {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);

    await fetch("/api/image", { method: "POST", body: fd });
    await fetchImages();
    setLoading(false);
  }

  async function deleteImage(public_id: string) {
    setLoading(true);
    await fetch("/api/image", {
      method: "DELETE",
      body: JSON.stringify({ public_id }),
    });
    await fetchImages();
    setLoading(false);
  }

  useEffect(() => {
    fetchImages();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Image Manager
            </h1>
            <p className="text-sm text-gray-500">
              Upload, preview, and manage Cloudinary images
            </p>
          </div>

          {/* Upload */}
          <label className="relative cursor-pointer">
            <input
              type="file"
              onChange={uploadImage}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <div className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition">
              {loading ? "Uploading..." : "Upload Image"}
            </div>
          </label>
        </div>

        {/* Gallery */}
        {images.length === 0 && !loading ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed bg-white">
            <p className="text-sm text-gray-500">
              No images uploaded yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {images.map((img) => (
              <div
                key={img.id}
                className="group relative overflow-hidden rounded-lg border bg-white shadow-sm"
              >
                <Image
                  src={cloudinaryTransform(
                    img.public_id,
                    CLOUDINARY_SIZES.thumbnail
                  )}
                  width={400}
                  height={300}
                  alt="Uploaded image"
                  className="h-40 w-full object-cover transition-transform group-hover:scale-105"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <button
                    onClick={() => deleteImage(img.public_id)}
                    className="rounded-md bg-red-500 px-3 py-1 text-xs font-medium text-white hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
