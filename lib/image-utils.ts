// lib/image-utils.ts
export const CLOUDINARY_SIZES = {
  thumbnail: 400,
  mobile: 768,
  desktop: 1024,
};

export function cloudinaryTransform(
  publicId: string,
  width: number
) {
  return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_${width},f_auto,q_auto/${publicId}`;
}
