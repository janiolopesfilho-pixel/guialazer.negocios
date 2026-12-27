import { m } from "framer-motion";
import type { PhotoItem } from "../data/businesses";
import { sanitizeMediaUrl } from "../utils/links";
import { ContactActions } from "./ContactActions";

const pexelsSrc = (id: number, width: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

interface Props {
  photo: PhotoItem;
  index: number;
}

export function GalleryCard({ photo, index }: Props) {
  const customUrl = sanitizeMediaUrl(photo.imageUrl);
  const imgSrc = customUrl || (photo.photoId ? pexelsSrc(photo.photoId, 640) : "/og-image.jpg");
  const imgSrcSet =
    !customUrl && photo.photoId
      ? `${pexelsSrc(photo.photoId, 480)} 480w, ${pexelsSrc(photo.photoId, 800)} 800w, ${pexelsSrc(photo.photoId, 1200)} 1200w`
      : undefined;

  return (
    <m.article
      initial={{ opacity: 0, y: 48, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: (index % 3) * 0.08 }}
      className="group clip-safe relative mb-4 break-inside-avoid overflow-hidden rounded-[28px] bg-sand-200 shadow-[0_20px_45px_-20px_rgba(120,60,30,0.45)] sm:mb-6"
      style={{ aspectRatio: photo.ratio }}
    >
      <img
        src={imgSrc}
        srcSet={imgSrcSet}
        sizes={imgSrcSet ? "(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 94vw" : undefined}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full object-cover transition-transform duration-[1200ms] ease-[var(--ease-apple)] group-hover:scale-[1.06]"
      />

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(40,18,8,0)_45%,rgba(40,18,8,0.85)_100%)]" />

      <span className="absolute top-4 left-4 rounded-full bg-white/85 px-3 py-1 font-label text-[0.68rem] font-semibold tracking-[0.14em] text-terra-700 uppercase">
        {photo.category}
      </span>

      <div className="absolute inset-x-4 bottom-4 text-white sm:inset-x-5 sm:bottom-5">
        <h3 className="font-display text-2xl leading-tight font-semibold">{photo.name}</h3>
        <p className="mt-1 mb-4 text-sm leading-snug text-white/85">{photo.tagline}</p>
        <ContactActions business={photo} />
      </div>
    </m.article>
  );
}
