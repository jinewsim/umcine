import type { InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type FieldStatus = "default" | "error" | "success";

interface TextFieldAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  /** public/icons 안의 아이콘 경로 (예: /icons/mail.svg) */
  iconSrc?: string;
  /** 입력창 오른쪽 텍스트 버튼 (예: 중복 확인) */
  action?: TextFieldAction;
  /** 입력 조건 안내 문구 */
  helperText?: string;
  /** 검증 결과 문구. status가 error/success일 때 helperText 대신 표시 */
  message?: string;
  status?: FieldStatus;
}

export function TextField({
  id,
  label,
  iconSrc,
  action,
  helperText,
  message,
  status = "default",
  className,
  ...inputProps
}: TextFieldProps) {
  const messageId = `${id}-message`;
  const visibleMessage = status !== "default" && message ? message : helperText;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] leading-[17px] font-bold text-[#17191E]">
        {label}
      </label>

      <div
        className={cn(
          "flex h-12 items-center gap-2 rounded-[8px] border bg-white px-4 transition-colors focus-within:border-[#4C63E3]",
          status === "error" && "border-[#E5484D] focus-within:border-[#E5484D]",
          status === "success" && "border-[#30A46C] focus-within:border-[#30A46C]",
          status === "default" && "border-[#E3E6EB]",
          inputProps.disabled && "bg-[#F1F3F5]",
        )}
      >
        {iconSrc && (
          <img src={iconSrc} alt="" aria-hidden="true" className="h-[18px] w-[18px] shrink-0 opacity-60" />
        )}
        <input
          id={id}
          aria-invalid={status === "error"}
          aria-describedby={visibleMessage ? messageId : undefined}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent text-[14px] text-[#17191E] outline-none placeholder:text-[#ADB3BC] disabled:cursor-not-allowed disabled:text-[#606774]",
            className,
          )}
          {...inputProps}
        />
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            disabled={action.disabled}
            className="shrink-0 text-[13px] font-extrabold whitespace-nowrap text-[#4C63E3] disabled:text-[#ADB3BC]"
          >
            {action.label}
          </button>
        )}
      </div>

      {visibleMessage && (
        <p
          id={messageId}
          className={cn(
            "text-[12px] leading-[15px]",
            status === "error" && "text-[#E5484D]",
            status === "success" && "text-[#30A46C]",
            status === "default" && "text-[#969DA8]",
          )}
        >
          {visibleMessage}
        </p>
      )}
    </div>
  );
}
