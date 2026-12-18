type VideoCoverProps = {
  hue: number;
  label: string;
  durationSec?: number;
  showPlayIcon?: boolean;
  className?: string;
};

/**
 * A coloured placeholder that stands in for a video thumbnail,
 * so the demo needs no real photos.
 */
export function VideoCover({
  hue,
  label,
  durationSec,
  showPlayIcon = true,
  className = "",
}: VideoCoverProps) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 70% 45%), hsl(${(hue + 40) % 360} 65% 30%))`,
      }}
    >
      <span className="absolute top-3 left-3 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white">
        {label}
      </span>
      {showPlayIcon && (
        <span
          className="flex size-12 items-center justify-center rounded-full bg-white/90 shadow"
          aria-hidden="true"
        >
          <svg viewBox="0 0 20 20" className="ml-0.5 size-5 text-slate-900" fill="currentColor">
            <path d="M6 4.5v11l9-5.5-9-5.5z" />
          </svg>
        </span>
      )}
      {durationSec !== undefined && (
        <span className="absolute right-3 bottom-3 rounded bg-black/60 px-1.5 py-0.5 text-xs font-medium text-white">
          0:{String(durationSec).padStart(2, "0")}
        </span>
      )}
    </div>
  );
}
