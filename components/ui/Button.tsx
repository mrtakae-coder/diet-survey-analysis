import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "md" | "sm";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ children, className = "", variant = "primary", size = "md", type, ...props }: ButtonProps) {
  const classes = ["button", `button-${variant}`, size === "sm" ? "button-sm" : "", className].filter(Boolean).join(" ");

  return (
    <button className={classes} type={type ?? "button"} {...props}>
      {children}
    </button>
  );
}
