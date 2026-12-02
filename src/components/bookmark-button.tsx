"use client";

import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { useFavorite } from "@/hooks/use-favorites";
import { useMemberId } from "@/stores/auth-store";
import { cn } from "../utils/cn";

interface BookmarkButtonProps {
  movieId: number;
  movieTitle: string;
  /** card: 포스터 위 아이콘 / detail: 상세 화면 버튼 / inline: 검색 결과 버튼 */
  variant?: "card" | "detail" | "inline";
  className?: string;
}

function BookmarkIcon({
  size,
  filled,
  stroke,
}: {
  size: number;
  filled: boolean;
  stroke: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 3.5h12v17l-6-4-6 4v-17Z"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
        fill={filled ? stroke : "none"}
      />
    </svg>
  );
}

export function BookmarkButton({
  movieId,
  movieTitle,
  variant = "card",
  className,
}: BookmarkButtonProps) {
  const router = useRouter();
  const memberId = useMemberId();
  const { isFavorite: isBookmarked, query, mutation, isChanging } = useFavorite(movieId, variant === "detail");
  const disabled = memberId !== null && (query.isPending || isChanging);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (memberId === null) {
      router.push("/login");
    } else if (query.isError) {
      void query.refetch();
    } else if (!disabled) {
      mutation.mutate(isBookmarked);
    }
  }
  const label = `${movieTitle} ${isBookmarked ? "북마크 해제" : "북마크 추가"}`;

  if (variant === "detail") {
    return (
      <button
        type="button"
        aria-pressed={isBookmarked}
        onClick={handleClick}
        disabled={disabled}
        title={memberId !== null && query.isError ? "즐겨찾기 상태 다시 조회" : undefined}
        className={cn(
          "inline-flex min-h-[42px] items-center gap-2 rounded-[8px] bg-[#4F63E9] px-4 text-[14px] font-extrabold text-white",
          className,
        )}
      >
        <BookmarkIcon size={18} filled={isBookmarked} stroke="currentColor" />
        {isBookmarked ? "북마크 해제" : "북마크 추가"}
      </button>
    );
  }

  if (variant === "inline") {
    return (
      <button
        type="button"
        aria-pressed={isBookmarked}
        onClick={handleClick}
        disabled={disabled}
        title={memberId !== null && query.isError ? "즐겨찾기 상태 다시 조회" : undefined}
        className={cn(
          "inline-flex h-8 w-fit items-center gap-1.5 rounded-[7px] border px-3 text-[12px] font-extrabold",
          isBookmarked
            ? "border-[#2563EB] bg-[#2563EB] text-white"
            : "border-[#E3E6EB] bg-white text-[#17191E]",
          className,
        )}
      >
        <BookmarkIcon size={15} filled={isBookmarked} stroke="currentColor" />
        {isBookmarked ? "북마크 해제" : "북마크 추가"}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isBookmarked}
      onClick={handleClick}
        disabled={disabled}
        title={memberId !== null && query.isError ? "즐겨찾기 상태 다시 조회" : undefined}
      className={cn(
        "flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border",
        isBookmarked ? "border-[#2563EB] bg-[#2563EB]" : "border-white bg-[#17191E]",
        className,
      )}
    >
      <BookmarkIcon size={23} filled={isBookmarked} stroke="white" />
    </button>
  );
}
