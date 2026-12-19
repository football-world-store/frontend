import { getPasswordStrength, type PasswordStrength } from "@/lib/validations";

interface PasswordStrengthMeterProps {
  password: string;
}

const LEVELS: Record<
  Exclude<PasswordStrength, "empty">,
  { label: string; filled: number; bar: string; text: string }
> = {
  weak: { label: "Fraca", filled: 1, bar: "bg-error", text: "text-error" },
  medium: {
    label: "Média",
    filled: 2,
    bar: "bg-primary-container",
    text: "text-primary",
  },
  strong: {
    label: "Forte",
    filled: 3,
    bar: "bg-tertiary",
    text: "text-tertiary",
  },
};

const SEGMENTS = [1, 2, 3] as const;

export const PasswordStrengthMeter = ({
  password,
}: PasswordStrengthMeterProps) => {
  const strength = getPasswordStrength(password);
  const level = strength === "empty" ? null : LEVELS[strength];

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between font-label text-xs">
        <span className="text-on-surface-variant">Força da senha</span>
        {/* aria-live: leitor de tela anuncia a mudança de nível */}
        <span
          role="status"
          aria-live="polite"
          className={level ? level.text : "text-on-surface-variant"}
        >
          {level ? level.label : "—"}
        </span>
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {SEGMENTS.map((segment) => (
          <span
            key={segment}
            className={[
              "h-1.5 flex-1 rounded-pill transition-colors",
              level && segment <= level.filled
                ? level.bar
                : "bg-surface-container-highest",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
};
