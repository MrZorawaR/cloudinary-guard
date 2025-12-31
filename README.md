# Next.js + Cloudinary + Supabase Image CRUD System

A **production-safe, cost-controlled, and performance-optimized image management system** built using:

- **Next.js (App Router)**
- **Cloudinary** (for image storage & delivery)
- **Supabase** (PostgreSQL metadata storage)
- **Tailwind CSS** (fully responsive UI)

This project is intentionally designed to **prevent Cloudinary credit abuse**, **eliminate bandwidth waste**, and **enforce strict image delivery rules**.

---

## Core Objective

To build a **secure and scalable image CRUD system** where:

- Originals are **never** served to the frontend
- Image transformations are **strictly capped**
- Cloudinary costs remain **predictable**
- Developers cannot accidentally introduce transformation spam

---

## Architecture Overview

```

Browser
↓
Next.js App Router
↓
API Routes (/api/images)
↓
Cloudinary (original storage)
↓
Supabase (image metadata)

```

### Data Flow

1. **Admin uploads image**
2. Image is:
   - Validated (size ≤ 1MB)
   - Resized server-side (max 1600px)
   - EXIF data stripped
3. Image stored in **Cloudinary (original only)**
4. `public_id` stored in **Supabase**
5. Frontend requests **pre-defined transformed URLs only**

---

## Folder Structure

```

app/
├─ page.tsx                 // Public gallery
├─ admin/
│   └─ page.tsx             // Admin dashboard
├─ api/
│   └─ images/
│       └─ route.ts         // CRUD API
lib/
├─ cloudinary.ts            // Server-only Cloudinary config
├─ supabase.ts              // Supabase service role client
├─ image-utils.ts           // Safe transformation helpers

````

---

## Image Delivery Rules (HARD ENFORCED)

### Rule 1 — Never Serve Original Images

Original images (1–2MB) are **storage-only**.

```txt
❌ /upload/my-image.jpg
✅ /upload/w_768,f_auto,q_auto/my-image.jpg
````

---

### Rule 2 — Fixed Widths Only

Only these widths are allowed:

```ts
export const CLOUDINARY_SIZES = {
  thumbnail: 400,
  mobile: 768,
  desktop: 1024,
};
```

Why?

* Each new width = new Cloudinary transformation
* This caps transformation costs permanently

---

### Rule 3 — Always Force Format & Quality

Every Cloudinary URL **must include**:

```txt
f_auto,q_auto
```

Benefits:

* Automatic WebP / AVIF
* 60–80% bandwidth reduction
* Lower Cloudinary credit usage

---

### Rule 4 — Max Frontend Width = 1024px

* No hero banners
* No retina images
* No ultra-wide assets

**1024px is sufficient for 99% screens.**

---

### Rule 5 — Correct `<Image />` Usage

All images are rendered using `next/image`:

```tsx
<Image
  src={cloudinaryUrl}
  width={768}
  height={500}
  sizes="(max-width: 768px) 100vw, 768px"
  loading="lazy"
/>
```

Why:

* Browser-level caching
* Prevents duplicate downloads
* Improves LCP & CLS

---

### Rule 6 — Static Assets Never Go to Cloudinary

Static images belong in `/public`:

* Homepage banners
* About page images
* Logos & icons
* Marketing graphics

**Cloudinary is ONLY for admin-managed dynamic content.**

---

### Rule 7 — No Runtime Transformations

Forbidden:

```txt
?w=screenWidth
?w=window.innerWidth
```

Allowed:

```txt
w_400
w_768
w_1024
```

Widths are **hardcoded** and never calculated dynamically.

---

### Rule 8 — Max 3 Variants Per Image

Each image can have:

* Thumbnail → `400px`
* Mobile → `768px`
* Desktop → `1024px`

No retina.
No experimental sizes.

---

### Rule 9 — Cloudinary Security

**Dashboard settings required:**

* ✅ Strict Transformations enabled
* ❌ Unsigned transformations disabled
* ❌ Hotlinking blocked

(Optional) Signed URLs for admin-only images.

---

## Upload Rules (Admin Only)

Before an image is accepted:

* Max upload size: **1MB**
* Server-side resize to **1600px max**
* EXIF data stripped
* No frontend uploads directly to Cloudinary

Handled in:

```
POST /api/images
```

---

## Deletion Strategy

Deleting and re-uploading images:

❌ Wastes transformation credits
❌ Breaks caching
❌ Causes reprocessing

**Preferred strategy:**

* Reuse `public_id`
* Version images if needed
* Delete only when necessary

---

## Supabase Schema

```sql
create table images (
  id uuid primary key default uuid_generate_v4(),
  public_id text not null,
  created_at timestamp default now()
);
```

Only metadata is stored.
Images live exclusively in Cloudinary.

---

## Public Gallery

* Uses **mobile variant (768px)**
* Fully responsive grid
* Lazy-loaded images
* Zero original image leakage

---

## Admin Dashboard

Features:

* Image upload (validated)
* Thumbnail preview (400px)
* Image deletion
* Responsive grid layout

Accessed via:

```
/admin
```

---

## Environment Variables

```env
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

NEXT_PUBLIC_SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```

⚠️ Service role key is **server-only** and must never be exposed to the client.

---

## Performance & Cost Guarantees

* ✔ No unexpected Cloudinary bills
* ✔ Predictable transformation usage
* ✔ Optimized LCP & CLS
* ✔ Safe for 10k+ images
* ✔ Production-ready by design

---


## Philosophy

> **Image systems fail silently.
> This one fails loudly and safely.**

Every rule in this project exists to:

* Protect performance
* Control costs
* Enforce discipline
* Scale without surprises

---

## Status

**Production-ready.**
Safe to deploy.
Safe to scale.


