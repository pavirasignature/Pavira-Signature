type AuthBackdropProps = {
  tone?: "light" | "dark";
  className?: string;
};

export default function AuthBackdrop({
  tone = "light",
  className = "",
}: AuthBackdropProps) {
  const isLight = tone === "light";
  const stroke = isLight
    ? "rgba(12, 58, 46, 0.09)"
    : "rgba(249, 246, 240, 0.12)";
  const backgroundImage = isLight
    ? "radial-gradient(ellipse at 82% 18%, rgba(212, 175, 55, 0.12), transparent 38%), radial-gradient(ellipse at 12% 84%, rgba(12, 58, 46, 0.07), transparent 36%)"
    : "radial-gradient(ellipse at 84% 16%, rgba(212, 175, 55, 0.12), transparent 38%), radial-gradient(ellipse at 12% 84%, rgba(249, 246, 240, 0.06), transparent 36%)";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
      style={{ backgroundImage }}
    >
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className="absolute -right-36 -top-36 w-[44rem] max-w-[90vw]"
      >
        <g stroke={stroke} strokeWidth="1">
          <circle cx="300" cy="300" r="248" />
          <circle cx="300" cy="300" r="212" />
          <circle cx="300" cy="300" r="156" />
          <circle cx="300" cy="300" r="96" />
          {Array.from({ length: 16 }, (_, index) => (
            <ellipse
              key={index}
              cx="300"
              cy="96"
              rx="15"
              ry="58"
              transform={`rotate(${index * 22.5} 300 300)`}
            />
          ))}
        </g>
      </svg>
      <svg
        viewBox="0 0 360 360"
        fill="none"
        className="absolute -bottom-40 -left-24 w-[24rem] max-w-[65vw]"
      >
        <g stroke={stroke} strokeWidth="1">
          <circle cx="180" cy="180" r="154" />
          <circle cx="180" cy="180" r="118" />
          <circle cx="180" cy="180" r="70" />
        </g>
      </svg>
    </div>
  );
}
