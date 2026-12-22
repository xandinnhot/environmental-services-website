"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Photo } from "@/lib/db";
export function Gallery({ photos }: { photos: Photo[] }) {
  const modal = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(0);
  const photo = photos[active];
  const move = (delta: number) =>
    setActive((value) => (value + delta + photos.length) % photos.length);
  return (
    <>
      <div className="gallery">
        {photos.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={"Ampliar " + item.alt}
            onClick={(event) => {
              trigger.current = event.currentTarget;
              setActive(i);
              modal.current?.showModal();
            }}
          >
            <Image
              src={item.image_url}
              alt={item.alt}
              width={600}
              height={450}
              unoptimized
            />
            {item.caption && <span>{item.caption}</span>}
          </button>
        ))}
      </div>
      <dialog
        ref={modal}
        className="lightbox"
        aria-label="Imagem ampliada"
        onClose={() => trigger.current?.focus()}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {photo && (
          <>
            <Image
              src={photo.image_url}
              alt={photo.alt}
              width={1050}
              height={850}
              unoptimized
            />
            {photo.caption && <p>{photo.caption}</p>}
            <footer aria-live="polite">
              {photos.length > 1 && (
                <button
                  className="button button-outline"
                  onClick={() => move(-1)}
                >
                  Anterior
                </button>
              )}
              <span>
                {active + 1} / {photos.length}
              </span>
              {photos.length > 1 && (
                <button
                  className="button button-outline"
                  onClick={() => move(1)}
                >
                  Próxima
                </button>
              )}
              <button
                className="button button-dark"
                onClick={() => modal.current?.close()}
              >
                Fechar
              </button>
            </footer>
          </>
        )}
      </dialog>
    </>
  );
}
