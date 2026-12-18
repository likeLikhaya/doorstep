"use client";

import { useState, type FormEvent } from "react";
import type { Review } from "@/lib/types";
import { Button } from "./ui/Button";
import { Select, TextArea, TextInput } from "./ui/Field";

type ReviewFormProps = {
  buildingId: string;
  onSubmit: (review: Review) => void;
};

type Errors = Partial<Record<"author" | "rating" | "title" | "body" | "video", string>>;

export const MAX_VIDEO_MB = 50;

/** Checks the form and returns a message for each field that needs fixing. */
export function validateReview(values: {
  author: string;
  rating: string;
  title: string;
  body: string;
  video: File | null;
}): Errors {
  const errors: Errors = {};
  if (!values.author.trim()) errors.author = "Enter your first name.";
  if (!values.rating) errors.rating = "Choose a rating.";
  if (values.title.trim().length < 4) errors.title = "Write a title of at least 4 characters.";
  if (values.body.trim().length < 20) errors.body = "Write at least 20 characters.";
  if (values.video && !values.video.type.startsWith("video/")) {
    errors.video = "Choose a video file.";
  } else if (values.video && values.video.size > MAX_VIDEO_MB * 1024 * 1024) {
    errors.video = `Choose a video under ${MAX_VIDEO_MB} MB.`;
  }
  return errors;
}

export function ReviewForm({ buildingId, onSubmit }: ReviewFormProps) {
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const video = data.get("video");
    const values = {
      author: String(data.get("author") ?? ""),
      rating: String(data.get("rating") ?? ""),
      title: String(data.get("title") ?? ""),
      body: String(data.get("body") ?? ""),
      video: video instanceof File && video.size > 0 ? video : null,
    };

    const nextErrors = validateReview(values);
    setErrors(nextErrors);

    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      // Move focus to the first problem so keyboard and screen reader users find it.
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    onSubmit({
      id: `local-${Date.now()}`,
      buildingId,
      author: values.author.trim(),
      rating: Number(values.rating),
      title: values.title.trim(),
      body: values.body.trim(),
      // A local preview URL for the chosen file. Nothing is uploaded in this demo.
      videoUrl: values.video ? URL.createObjectURL(values.video) : "/videos/clip-1.mp4",
      durationSec: 6,
      postedAt: new Date().toISOString().slice(0, 10),
      livedThere: "Current tenant",
      tags: [],
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
      <TextInput label="First name" name="author" autoComplete="given-name" error={errors.author} />
      <Select label="Rating" name="rating" defaultValue="" error={errors.rating}>
        <option value="" disabled>
          Choose a rating
        </option>
        {[5, 4, 3, 2, 1].map((n) => (
          <option key={n} value={n}>
            {n} {n === 1 ? "star" : "stars"}
          </option>
        ))}
      </Select>
      <TextInput label="Title" name="title" error={errors.title} />
      <TextArea
        label="Your review"
        name="body"
        hint="What is it really like to live here?"
        error={errors.body}
      />
      <TextInput
        label="Video (optional)"
        name="video"
        type="file"
        accept="video/*"
        hint={`Up to ${MAX_VIDEO_MB} MB. It stays on your device in this demo.`}
        error={errors.video}
        className="py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:font-medium"
      />
      <Button type="submit">Post review</Button>
    </form>
  );
}
