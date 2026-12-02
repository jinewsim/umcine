"use client";

import { useMeQuery, useUpdateMeMutation } from "@/hooks/use-member";
import type { MemberInfo } from "@/api/members/me";
import { useMemberId } from "@/stores/auth-store";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { checkNicknameDuplicate } from "@/api/members/check-nickname-duplicate";
import { TextField } from "@/components/form/text-field";
import { ProfileAvatar } from "@/components/my/profile-avatar";
import { useProfileImage, useProfileStore } from "@/stores/profile-store";
import { isValidNickname } from "@/utils/auth/validation";

const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const DEFAULT_NICKNAME_CHECK = {
  isChecking: false,
  isChecked: false,
  isAvailable: false,
};

export function MyInfoEditPage() {
  const me = useMeQuery();
  const memberId = useMemberId();

  if (me.isPending) return <p role="status" className="p-8">내 정보를 불러오는 중이에요.</p>;
  if (me.isError || memberId === null) return <p role="alert" className="p-8">내 정보를 불러오지 못했어요.</p>;

  return <EditForm key={memberId} profile={me.data} memberId={memberId} />;
}

function EditForm({ profile, memberId }: { profile: MemberInfo; memberId: number }) {
  const router = useRouter();
  const profileImageUrl = useProfileImage();
  const setImage = useProfileStore((state) => state.setImage);
  const updateMe = useUpdateMeMutation();
  const [nickname, setNickname] = useState(profile.nickname);
  const [nicknameCheck, setNicknameCheck] = useState(DEFAULT_NICKNAME_CHECK);
  const [previewImageUrl, setPreviewImageUrl] = useState(profileImageUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // 저장하지 않고 나간 미리보기 URL을 정리하기 위해 기억
  const unsavedPreviewRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (unsavedPreviewRef.current) URL.revokeObjectURL(unsavedPreviewRef.current);
    };
  }, []);

  const trimmedNickname = nickname.trim();
  const isNicknameChanged = trimmedNickname !== profile.nickname;
  const isNicknameValid = isValidNickname(nickname);
  const showNicknameError = nickname.length > 0 && !isNicknameValid;
  const isImageChanged = previewImageUrl !== profileImageUrl;

  // 바뀐 닉네임은 형식 검사와 중복 확인을 통과해야 저장 가능
  const isNicknameReady = !isNicknameChanged || (isNicknameValid && nicknameCheck.isAvailable);
  const canSave = (isNicknameChanged || isImageChanged) && isNicknameReady;

  const handleChangeNickname = (value: string) => {
    if (nicknameCheck.isChecking) return;
    setNicknameCheck(DEFAULT_NICKNAME_CHECK);
    setNickname(value);
  };

  const handleCheckNickname = async () => {
    if (!isNicknameValid || !isNicknameChanged || nicknameCheck.isChecking) return;

    setNicknameCheck({ isChecking: true, isChecked: false, isAvailable: false });
    try {
      const { available } = await checkNicknameDuplicate(trimmedNickname);
      setNicknameCheck({ isChecking: false, isChecked: true, isAvailable: available });
      alert(available ? "사용할 수 있는 닉네임이에요." : "이미 사용 중인 닉네임이에요.");
    } catch {
      setNicknameCheck(DEFAULT_NICKNAME_CHECK);
      alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    }
  };

  const handleChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // 같은 파일을 다시 선택해도 change 이벤트가 발생하도록 초기화
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("이미지 파일만 선택할 수 있어요.");
      return;
    }
    if (file.size > MAX_PROFILE_IMAGE_SIZE) {
      alert("프로필 이미지는 최대 5MB까지 올릴 수 있어요.");
      return;
    }

    if (unsavedPreviewRef.current) URL.revokeObjectURL(unsavedPreviewRef.current);
    const nextUrl = URL.createObjectURL(file);
    unsavedPreviewRef.current = nextUrl;
    setPreviewImageUrl(nextUrl);
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSave || updateMe.isPending) return;

    if (isNicknameChanged) {
      try {
        await updateMe.mutateAsync(trimmedNickname);
      } catch {
        return;
      }
    }

    if (isImageChanged && previewImageUrl) {
      setImage(memberId, previewImageUrl);
      unsavedPreviewRef.current = null;
    }

    alert("변경사항을 저장했어요.");
    router.push("/my");
  };
  const handleWithdraw = () => {
    alert("회원 탈퇴 기능은 API 연동 후 사용할 수 있어요.");
  };

  const nicknameStatus = showNicknameError
    ? "error"
    : nicknameCheck.isChecked
      ? nicknameCheck.isAvailable ? "success" : "error"
      : "default";
  const nicknameMessage = showNicknameError
    ? "닉네임은 2~12자로 입력해 주세요."
    : nicknameCheck.isAvailable
      ? "사용할 수 있는 닉네임이에요."
      : "이미 사용 중인 닉네임이에요.";

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 py-8 sm:px-10 xl:px-20">
      <form id="my-info-edit-form" onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-[34px] font-extrabold text-[#17191E]">내 정보 수정</h1>
            <p className="mt-2 text-[13px] text-[#606774]">닉네임과 프로필 이미지만 변경할 수 있어요.</p>
          </div>
          <button
            type="submit"
            disabled={!canSave || updateMe.isPending}
            className="flex h-9 shrink-0 items-center rounded-[8px] bg-[#4C63E3] px-4 text-[13px] font-extrabold text-white hover:bg-[#3F55D1] disabled:bg-[#B8C1F3]"
          >
            {updateMe.isPending ? "저장 중" : "변경사항 저장"}
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-[1fr_2fr]">
          <section className="flex flex-col items-center" aria-label="프로필 이미지">
            <div className="relative">
              <ProfileAvatar imageUrl={previewImageUrl} nickname={profile.nickname} className="h-[110px] w-[110px]" />
              <button
                type="button"
                aria-label="프로필 이미지 변경"
                disabled={updateMe.isPending}
                onClick={() => fileInputRef.current?.click()}
                className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full bg-white"
              >
                <img src="/icons/edit.svg" alt="" aria-hidden="true" className="h-7 w-7" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleChangeImage}
              />
            </div>
            <p className="mt-3 text-[14px] font-extrabold text-[#17191E]">프로필 이미지</p>
            <p className="mt-1 text-[11px] text-[#969DA8]">현재 세션에만 적용 · 최대 5MB</p>
            {isImageChanged && previewImageUrl && (
              <button
                type="button"
                onClick={() => setPreviewImageUrl(profileImageUrl)}
                className="mt-2 text-[12px] font-bold text-[#606774] underline"
              >
                변경 취소
              </button>
            )}
          </section>

          <section className="flex flex-col gap-5" aria-label="기본 정보">
            <TextField
              id="edit-nickname"
              label="닉네임"
              placeholder="2~12자"
              value={nickname}
              onChange={(e) => handleChangeNickname(e.target.value)}
              disabled={nicknameCheck.isChecking || updateMe.isPending}
              status={nicknameStatus}
              message={nicknameMessage}
              action={{
                label: nicknameCheck.isChecking ? "확인 중" : "중복 확인",
                onClick: handleCheckNickname,
                disabled: !isNicknameValid || !isNicknameChanged || nicknameCheck.isChecking,
              }}
            />
            <TextField id="edit-email" label="이메일" type="email" value={profile.email} disabled readOnly />
          </section>
        </div>
      </form>

      <section
        className="mt-16 flex flex-wrap items-center justify-between gap-4 rounded-[10px] border border-[#E9B4AF] bg-[#FBEDEB] px-5 py-4"
        aria-labelledby="withdraw-title"
      >
        <div>
          <h2 id="withdraw-title" className="text-[13px] font-extrabold text-[#C2362B]">회원 탈퇴</h2>
          <p className="mt-1 text-[12px] text-[#C2362B]">
            탈퇴하면 작성한 평점, 후기와 즐겨찾기가 모두 삭제되며 복구할 수 없습니다.
          </p>
        </div>
        <button
          type="button"
          onClick={handleWithdraw}
          className="h-9 rounded-[8px] border border-[#C2362B] bg-white px-4 text-[13px] font-extrabold text-[#C2362B]"
        >
          회원 탈퇴
        </button>
      </section>
    </main>
  );
}
