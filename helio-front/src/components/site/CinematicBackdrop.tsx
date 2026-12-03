import { CinematicField } from "./CinematicField";

export function CinematicBackdrop({
  progress = 0.25,
  intensity = 0.55,
}: {
  progress?: number;
  intensity?: number;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <CinematicField
        progress={progress}
        intensity={intensity}
        className="absolute inset-0 h-full w-full opacity-70"
      />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.25)_0%,rgba(0,0,0,0.6)_65%,rgba(0,0,0,0.85)_100%)]"
        aria-hidden="true"
      />
    </div>
  );
}
