import Image from "next/image";
import { cloudinaryTransform, CLOUDINARY_SIZES } from "@/lib/image-utils";

async function getImages() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/image`, {
    cache: "no-store",
  });
  return res.json();
}

export default async function Home() {
  const images = await getImages();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-semibold text-gray-900">
            Cloudinary Gallery
          </h1>
          <p className="text-sm text-gray-500">
            Optimized, responsive images served via Cloudinary
          </p>
        </div>

        {images.length === 0 ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed bg-white">
            <p className="text-sm text-gray-500">
              No images found
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((img: any) => (
              <div
                key={img.id}
                className="group overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md"
              >
                <Image
                  src={cloudinaryTransform(
                    img.public_id,
                    CLOUDINARY_SIZES.mobile
                  )}
                  width={768}
                  height={500}
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="h-60 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                  alt="Gallery image"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
