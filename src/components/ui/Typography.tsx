import type { ReactNode } from "react";

type HeadingTag = "h1" | "h2" | "h3" | "h4";
type HeadingSize = "hero" | "xl" | "lg" | "md" | "sm";
type TextAlign = "left" | "center" | "right";

const headingSizeClasses: Record<HeadingSize, string> = {
  hero: "text-3xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight",
  xl: "text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight",
  lg: "text-2xl sm:text-3xl leading-[1.18] tracking-tight",
  md: "text-xl sm:text-2xl leading-snug",
  sm: "text-lg sm:text-xl leading-snug",
};

const headingToneClasses = {
  ink: "text-ink",
  brand: "text-brand",
  white: "text-white",
};

const alignClasses: Record<TextAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export interface SectionHeadingProps {
  as?: HeadingTag;
  size?: HeadingSize;
  tone?: keyof typeof headingToneClasses;
  align?: TextAlign;
  className?: string;
  children: ReactNode;
}

export function SectionHeading({
  as: Tag = "h2",
  size = "lg",
  tone = "ink",
  align = "left",
  className = "",
  children,
}: SectionHeadingProps) {
  return (
    <Tag
      className={[
        "font-heading font-semibold",
        headingSizeClasses[size],
        headingToneClasses[tone],
        alignClasses[align],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </Tag>
  );
}

const eyebrowToneClasses = {
  brand: "text-brand",
  teal: "text-brand-teal",
  muted: "text-slate-500",
};

export interface SectionEyebrowProps {
  size?: "sm" | "md";
  tone?: keyof typeof eyebrowToneClasses;
  className?: string;
  children: ReactNode;
}

export function SectionEyebrow({
  size = "md",
  tone = "brand",
  className = "",
  children,
}: SectionEyebrowProps) {
  return (
    <span
      className={[
        "inline-block font-mono font-bold tracking-[0.14em] uppercase",
        size === "sm" ? "text-[10px]" : "text-[11px]",
        eyebrowToneClasses[tone],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </span>
  );
}

const paragraphSizeClasses = {
  lg: "text-base sm:text-lg leading-relaxed",
  md: "text-sm sm:text-base leading-relaxed",
  sm: "text-xs sm:text-sm leading-relaxed",
  xs: "text-xs leading-relaxed",
};

const paragraphToneClasses = {
  muted: "text-slate-600",
  ink: "text-ink",
  brand: "text-brand",
};

export interface ParagraphProps {
  size?: keyof typeof paragraphSizeClasses;
  tone?: keyof typeof paragraphToneClasses;
  align?: TextAlign;
  className?: string;
  children: ReactNode;
}

export function Paragraph({
  size = "md",
  tone = "muted",
  align = "left",
  className = "",
  children,
}: ParagraphProps) {
  return (
    <p
      className={[
        paragraphSizeClasses[size],
        paragraphToneClasses[tone],
        alignClasses[align],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </p>
  );
}
