import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function PrimaryButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "flex h-[46px] w-full items-center justify-center rounded-[8px] bg-[#4C63E3] text-[14px] font-extrabold text-white transition-colors hover:bg-[#3F55D1] disabled:bg-[#B8C1F3] disabled:hover:bg-[#B8C1F3]",
        className,
      )}
      {...props}
    />
  );
}
