import { Icon } from "@/components/atoms";
import { PASSWORD_RULES } from "@/lib/validations";

import { PasswordStrengthMeter } from "./PasswordStrengthMeter";

interface PasswordChecklistProps {
  password: string;
}

export const PasswordChecklist = ({ password }: PasswordChecklistProps) => (
  <div className="flex flex-col gap-3">
    <PasswordStrengthMeter password={password} />
    <ul
      aria-label="Requisitos da senha"
      className="flex flex-col gap-1 text-xs"
    >
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(password);
        return (
          <li
            key={rule.id}
            className={[
              "flex items-center gap-2 transition-colors",
              ok ? "text-primary" : "text-on-surface-variant",
            ].join(" ")}
          >
            <Icon
              name={ok ? "check_circle" : "radio_button_unchecked"}
              size="sm"
            />
            <span>{rule.label}</span>
            <span className="sr-only">{ok ? "(atendido)" : "(pendente)"}</span>
          </li>
        );
      })}
    </ul>
  </div>
);
