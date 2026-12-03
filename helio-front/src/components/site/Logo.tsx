import helioLogo from "@/assets/helio-logo.png";

export function HelioMark({ className = "size-6" }: { className?: string }) {
  return <img src={helioLogo} alt="" aria-hidden="true" className={className} />;
}
