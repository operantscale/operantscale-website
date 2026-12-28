import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { useId, useRef, useState } from "react";
import { SAMPLE_PHOTOS } from "@/lib/demo/catalogue";
import { removePhoto, uploadPhoto } from "@/lib/demo/client";
import { PHOTO_LIMITS, type Photo } from "@/lib/demo/model";
import { photoProblem, preparePhoto } from "@/lib/demo/photos";
import { demoButton, IconButton, Problem } from "./ui";

/** Up to four photos. Each is resized here, checked again on the server and stored privately. */
export function BookingPhotos({
  photos,
  onChange,
  onBusy,
}: {
  photos: readonly Photo[];
  onChange: (update: (photos: readonly Photo[]) => readonly Photo[]) => void;
  onBusy: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [waiting, setWaiting] = useState(0);
  const [problem, setProblem] = useState<string | null>(null);
  const left = PHOTO_LIMITS.perBooking - photos.length - waiting;

  const add = async (files: File[]) => {
    setProblem(null);
    const good: File[] = [];
    for (const file of files) {
      const bad = photoProblem(file);
      if (bad) setProblem(`${file.name}: ${bad}`);
      else good.push(file);
    }
    if (good.length > left)
      setProblem(`You can add up to ${PHOTO_LIMITS.perBooking} photos. The rest were left out.`);
    const taken = good.slice(0, left);
    if (taken.length === 0) return;
    onBusy(true);
    setWaiting(taken.length);
    for (const file of taken) {
      try {
        const base64 = await preparePhoto(file);
        const result = await uploadPhoto(file.name, base64);
        if (result.ok && result.id) {
          const photo = { id: result.id, src: `/demo/photo/${result.id}`, name: file.name };
          onChange((list) => [...list, photo]);
        } else if (!result.ok) setProblem(`${file.name}: ${result.message}`);
      } catch {
        setProblem(`${file.name}: this photo couldn't be read. Try another one.`);
      }
      setWaiting((count) => count - 1);
    }
    onBusy(false);
  };

  const remove = async (photo: Photo) => {
    onChange((list) => list.filter((p) => p.id !== photo.id));
    if (!photo.id.startsWith("sample-")) await removePhoto(photo.id);
    input.current?.focus();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={input}
          id={id}
          type="file"
          multiple
          accept={PHOTO_LIMITS.types.join(",")}
          disabled={left <= 0}
          aria-describedby={`${id}-hint`}
          onChange={(event) => {
            void add([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
          className="peer sr-only"
        />
        <label
          htmlFor={id}
          className={demoButton(
            "secondary",
            "cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring peer-disabled:pointer-events-none peer-disabled:opacity-50",
          )}
        >
          <ImagePlus aria-hidden="true" className="size-4" />
          Add photos
        </label>
        {photos.length === 0 && waiting === 0 && (
          <button
            type="button"
            onClick={() => onChange(() => SAMPLE_PHOTOS)}
            className={demoButton("ghost", "text-info-ink")}
          >
            Use sample photos
          </button>
        )}
      </div>
      <p id={`${id}-hint`} className="mt-2 text-[0.8125rem] text-muted-foreground">
        JPG, PNG or WebP, up to {PHOTO_LIMITS.perBooking} photos of 15 MB each.
      </p>
      {problem && (
        <div className="mt-3">
          <Problem>{problem}</Problem>
        </div>
      )}
      {(photos.length > 0 || waiting > 0) && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo) => (
            <li key={photo.id} className="demo-in relative">
              <img
                src={photo.src}
                alt={photo.name}
                width={320}
                height={240}
                className="aspect-[4/3] w-full rounded-lg bg-secondary object-cover"
              />
              <IconButton
                label={`Remove ${photo.name}`}
                icon={Trash2}
                onClick={() => void remove(photo)}
                className="absolute top-1.5 right-1.5 bg-card/95 text-foreground shadow-sm hover:bg-card md:size-9"
              />
            </li>
          ))}
          {Array.from({ length: waiting }, (_, index) => (
            <li
              key={index}
              className="flex aspect-[4/3] items-center justify-center gap-2 rounded-lg bg-secondary text-[0.8125rem] text-muted-foreground"
            >
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Uploading
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="sr-only">
        {waiting > 0 ? `Uploading ${waiting} photos` : `${photos.length} photos added`}
      </p>
    </div>
  );
}
