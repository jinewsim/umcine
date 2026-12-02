"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { deleteRating, getRatings, saveRating, type Rating } from "@/api/movies/ratings";
import { useMemberId } from "@/stores/auth-store";

export function MovieRating({ movieId }: { movieId: number }) {
  const memberId = useMemberId();

  return (
    <aside className="border-t border-[#E3E6EB] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
      <h2 className="text-[22px] font-bold text-[#17191E]">내 평점</h2>
      {memberId === null ? (
        <Link href="/login" className="mt-2 inline-block text-[#2563EB]">로그인하고 평점 남기기</Link>
      ) : (
        <MemberRating key={memberId} memberId={memberId} movieId={movieId} />
      )}
    </aside>
  );
}

const ratingsKey = (memberId: number) => ["members", memberId, "ratings"] as const;

function MemberRating({ memberId, movieId }: { memberId: number; movieId: number }) {
  const ratings = useQuery({
    queryKey: ratingsKey(memberId),
    queryFn: ({ signal }) => getRatings(memberId, signal),
  });

  if (ratings.isPending) return <p role="status">평점을 불러오는 중이에요.</p>;
  if (ratings.isError) return <p role="alert">평점을 불러오지 못했어요.</p>;

  const stored = ratings.data.find((rating) => rating.movieId === movieId);
  return <RatingForm key={stored?.ratingId ?? "new"} memberId={memberId} movieId={movieId} stored={stored} />;
}

function RatingForm({ memberId, movieId, stored }: { memberId: number; movieId: number; stored?: Rating }) {
  const queryClient = useQueryClient();
  const queryKey = ratingsKey(memberId);
  const [draft, setDraft] = useState<{ score: number; comment: string }>();
  const score = draft?.score ?? stored?.score ?? 0;
  const comment = draft?.comment ?? stored?.comment ?? "";
  const ratingId = stored?.ratingId;

  const save = useMutation({
    mutationFn: () => saveRating(movieId, { score, comment: comment.trim() }, ratingId),
    onSuccess: async (saved) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Rating[]>(queryKey, (ratings = []) => [
        ...ratings.filter((rating) => rating.ratingId !== saved.ratingId),
        saved,
      ]);
      setDraft(undefined);
    },
  });

  const remove = useMutation({
    mutationFn: deleteRating,
    onSuccess: async (_result, deletedId) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<Rating[]>(queryKey, (ratings = []) =>
        ratings.filter((rating) => rating.ratingId !== deletedId));
    },
  });

  const pending = save.isPending || remove.isPending;
  const canSave = score > 0 && (!stored || score !== stored.score || comment.trim() !== (stored.comment ?? ""));

  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      if (canSave && !pending) {
        remove.reset();
        save.mutate();
      }
    }}>
      <p className="mt-2 text-[12px] text-[#606774]">별점은 필수, 후기는 선택이에요.</p>
      <fieldset disabled={pending} className="mt-3 flex gap-2" aria-label="영화 별점">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value}점`}
            aria-pressed={score === value}
            onClick={() => setDraft({ score: value, comment })}
            className={`h-10 w-10 rounded-[5px] border border-[#E3E6EB] text-[23px] ${score >= value ? "text-[#F5AD26]" : "text-[#969DA8]"}`}
          >
            ★
          </button>
        ))}
      </fieldset>
      <textarea
        aria-label="후기"
        value={comment}
        onChange={(event) => setDraft({ score, comment: event.target.value })}
        maxLength={500}
        disabled={pending}
        placeholder="영화를 보고 느낀 점을 남겨보세요."
        className="mt-3 h-[104px] w-full resize-none rounded-[8px] border border-[#E3E6EB] bg-white p-3 text-[13px]"
      />
      <button
        type="submit"
        disabled={!canSave || pending}
        className="mt-2 h-[42px] w-full rounded-[7px] bg-[#17191E] text-[14px] font-extrabold text-white disabled:opacity-50"
      >
        {save.isPending ? "저장 중" : stored ? "평점 수정" : "평점 등록"}
      </button>
      {ratingId !== undefined && (
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            save.reset();
            remove.mutate(ratingId);
          }}
          className="mt-2 text-[13px] font-bold text-[#C2362B] underline"
        >
          {remove.isPending ? "삭제 중" : "평점 삭제"}
        </button>
      )}
      {(save.isError || remove.isError) && <p role="alert">평점을 변경하지 못했어요. 다시 시도해 주세요.</p>}
    </form>
  );
}
