import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const colors = ["--primary", "--accent", "--success", "--gradient-end"];

// Confetti burst shown once when a booking is completed.
export default function Celebrate() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setOn(false), 4200);
    return () => clearTimeout(t);
  }, []);
  if (!on) return null;
  return createPortal(
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 70 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 100) + "%",
            background: `rgb(var(${colors[i % colors.length]}))`,
            animationDelay: (i % 14) * 0.08 + "s",
            animationDuration: 2.2 + (i % 5) * 0.3 + "s",
            "--drift": ((i % 9) - 4) * 22 + "px",
          }}
        />
      ))}
    </div>,
    document.body,
  );
}
