"use client";

import { useState } from "react";
import { formatDate } from "@/lib/buildings";
import type { Review } from "@/lib/types";
import { ReviewForm } from "./ReviewForm";
import { Button } from "./ui/Button";
import { Modal } from "./ui/Modal";
import { RatingStars } from "./ui/RatingStars";
import { StateMessage } from "./ui/StateMessage";
import { VideoCover } from "./VideoCover";

type ReviewSectionProps = {
  buildingId: string;
  buildingName: string;
  coverHue: number;
  initialReviews: Review[];
};

export function ReviewSection({
  buildingId,
  buildingName,
  coverHue,
  initialReviews,
}: ReviewSectionProps) {
  const [reviews, setReviews] = useState(initialReviews);
  const [playing, setPlaying] = useState<Review | null>(null);
  const [writing, setWriting] = useState(false);
  const [notice, setNotice] = useState("");

  function addReview(review: Review) {
    setReviews((current) => [review, ...current]);
    setWriting(false);
    setNotice("Thanks! Your review was added. It is only saved in this browser tab.");
  }

  return (
    <section aria-labelledby="reviews-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h2 id="reviews-heading" className="text-lg font-semibold text-slate-900">
          Video reviews <span className="font-normal text-slate-600">({reviews.length})</span>
        </h2>
        <Button onClick={() => setWriting(true)}>Write a review</Button>
      </div>

      <p role="status" className="text-sm font-medium text-teal-800 empty:hidden">
        {notice}
      </p>

      {reviews.length === 0 ? (
        <StateMessage
          title="No reviews yet"
          description={`Live at ${buildingName}? Be the first to share what it's like.`}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {reviews.map((review) => (
            <li
              key={review.id}
              className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200"
            >
              <button
                type="button"
                onClick={() => setPlaying(review)}
                className="block w-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700"
              >
                <span className="sr-only">Play video review: </span>
                <VideoCover
                  hue={(coverHue + review.rating * 12) % 360}
                  label={review.title}
                  durationSec={review.durationSec}
                  className="aspect-video"
                />
              </button>
              <div className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <RatingStars rating={review.rating} />
                  <time dateTime={review.postedAt} className="text-xs text-slate-600">
                    {formatDate(review.postedAt)}
                  </time>
                </div>
                <p className="text-sm text-slate-800">{review.body}</p>
                <p className="text-xs text-slate-600">
                  {review.author} · lived here {review.livedThere.toLowerCase()}
                </p>
                {review.tags.length > 0 && (
                  <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
                    {review.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={playing !== null} onClose={() => setPlaying(null)} title={playing?.title ?? ""}>
        {playing && (
          <div className="flex flex-col">
            <video
              src={playing.videoUrl}
              controls
              autoPlay
              muted
              playsInline
              className="aspect-[9/16] max-h-[60dvh] w-full bg-black object-contain"
            >
              <track kind="captions" />
            </video>
            <div className="flex flex-col gap-2 p-5">
              <RatingStars rating={playing.rating} />
              <p className="text-sm text-slate-800">{playing.body}</p>
              <p className="text-xs text-slate-600">{playing.author}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={writing} onClose={() => setWriting(false)} title={`Review ${buildingName}`}>
        <ReviewForm buildingId={buildingId} onSubmit={addReview} />
      </Modal>
    </section>
  );
}
