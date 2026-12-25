interface SwanLogoProps {
  className?: string;
  inverted?: boolean;
  alt?: string;
}

export function SwanLogo({
  className = "h-8 w-8",
  inverted = false,
  alt = "Zyren Versé",
}: SwanLogoProps) {
  return (
    <img
      src="/zyren-swan-mark.png"
      alt={alt}
      className={`object-contain select-none ${inverted ? "brightness-0 invert" : ""} ${className}`}
      draggable={false}
    />
  );
}
