import mappleLogo from "@/assets/helio-logo.png";

export function MappleMark({ className = "size-6" }: { className?: string }) {
  return <img src={mappleLogo} alt="" aria-hidden="true" className={className} />;
}
