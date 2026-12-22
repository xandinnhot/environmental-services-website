import { Empty, Intro } from "@/components/shell";
import { Gallery } from "@/components/gallery";
import { getPhotos } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta(
  "Galeria",
  "Galeria de imagens publicadas por Raquel Graffin.",
  "/galeria",
);
export default async function GalleryPage() {
  const photos = await getPhotos();
  return (
    <>
      <Intro section="Galeria" title="Galeria de imagens" />
      <section className="section wrap" aria-label="Imagens da galeria">
        {photos.length ? (
          <Gallery photos={photos} />
        ) : (
          <Empty>Ainda não há imagens publicadas.</Empty>
        )}
      </section>
    </>
  );
}
