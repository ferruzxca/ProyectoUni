"use client";

import { useEffect, useRef } from "react";

export function VideoProgressPlayer({
  src,
  lessonId,
  initialTime = 0,
}: {
  src: string;
  lessonId: string;
  initialTime?: number;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const syncRef = useRef<number>(0);

  useEffect(() => {
    if (videoRef.current && initialTime > 0) {
      videoRef.current.currentTime = initialTime;
    }
  }, [initialTime]);

  async function syncProgress(force = false) {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const now = Date.now();
    if (!force && now - syncRef.current < 8_000) {
      return;
    }
    syncRef.current = now;

    const progressPercent =
      video.duration > 0 ? (video.currentTime / video.duration) * 100 : 0;

    await fetch("/api/lessons/progress", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        courseVideoId: lessonId,
        progressPercent,
        lastPositionSeconds: Math.round(video.currentTime),
      }),
    });
  }

  return (
    <video
      ref={videoRef}
      controls
      className="aspect-video w-full rounded-[28px] border border-[var(--color-border)] bg-black"
      src={src}
      onPause={() => syncProgress(true)}
      onTimeUpdate={() => void syncProgress()}
      onEnded={() => void syncProgress(true)}
    />
  );
}
