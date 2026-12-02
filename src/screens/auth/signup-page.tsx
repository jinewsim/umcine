"use client";

import { useState } from "react";
import Link from "next/link";
import { checkEmailDuplicate } from "@/api/members/check-email-duplicate";
import { checkNicknameDuplicate } from "@/api/members/check-nickname-duplicate";
import { useSignupMutation } from "@/hooks/use-member";
import { AuthLayout } from "@/components/form/auth-layout";
import { PrimaryButton } from "@/components/form/primary-button";
import { TextField } from "@/components/form/text-field";
import { isValidEmail, isValidNickname, isValidPassword } from "@/utils/auth/validation";

const DEFAULT_FORM = {
  email: "",
  nickname: "",
  password: "",
  passwordConfirm: "",
};

const DEFAULT_DUPLICATE_CHECK = {
  isChecking: false,
  // 중복 확인 요청이 끝났는지 (결과 문구 표시용)
  isChecked: false,
  isAvailable: false,
};

type DefaultFormKey = keyof typeof DEFAULT_FORM;
type DefaultFormValue = (typeof DEFAULT_FORM)[DefaultFormKey];
type DuplicateCheckKey = "email" | "nickname";

const PASSWORD_GUIDE = "영문 대·소문자, 숫자, 특수문자를 모두 포함해 8자 이상 입력해 주세요";

export function SignupPage() {
  const signupMutation = useSignupMutation();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [duplicateCheck, setDuplicateCheck] = useState({
    email: DEFAULT_DUPLICATE_CHECK,
    nickname: DEFAULT_DUPLICATE_CHECK,
  });

  // 입력값의 유효성 검사
  const isEmailValid = isValidEmail(form.email);
  const isNicknameValid = isValidNickname(form.nickname);
  const isPasswordValid = isValidPassword(form.password);
  const isPasswordConfirmValid =
    form.passwordConfirm.length > 0 && form.password === form.passwordConfirm;

  // 입력을 시작한 필드에만 오류 표시
  const showEmailError = form.email.length > 0 && !isEmailValid;
  const showNicknameError = form.nickname.length > 0 && !isNicknameValid;
  const showPasswordError = form.password.length > 0 && !isPasswordValid;
  const showPasswordConfirmError =
    form.passwordConfirm.length > 0 && !isPasswordConfirmValid;

  // 모든 입력값이 유효하면 true
  const isFormValid =
    isEmailValid && isNicknameValid && isPasswordValid && isPasswordConfirmValid;

  // 입력 조건과 두 중복 확인을 모두 통과해야 제출 가능
  const canSubmit =
    isFormValid &&
    duplicateCheck.email.isAvailable &&
    duplicateCheck.nickname.isAvailable;

  const handleChangeField = (key: DefaultFormKey, value: DefaultFormValue) => {
    if (key === "email" || key === "nickname") {
      if (duplicateCheck[key].isChecking) return;
      // 확인한 값을 바꾸면 다시 중복 확인해야 함
      setDuplicateCheck((prev) => ({ ...prev, [key]: DEFAULT_DUPLICATE_CHECK }));
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckDuplicate = async (key: DuplicateCheckKey) => {
    const isValid = key === "email" ? isEmailValid : isNicknameValid;
    if (!isValid || duplicateCheck[key].isChecking) return;

    const label = key === "email" ? "이메일" : "닉네임";
    setDuplicateCheck((prev) => ({
      ...prev,
      [key]: { isChecking: true, isChecked: false, isAvailable: false },
    }));

    try {
      const response =
        key === "email"
          ? await checkEmailDuplicate(form.email.trim())
          : await checkNicknameDuplicate(form.nickname.trim());
      const isAvailable = response.available;
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isChecked: true, isAvailable },
      }));
      alert(
        isAvailable
          ? `사용할 수 있는 ${label}이에요.`
          : `이미 사용 중인 ${label}이에요.`,
      );
    } catch {
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isChecked: false, isAvailable: false },
      }));
      alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setDuplicateCheck((prev) => ({
        ...prev,
        [key]: { ...prev[key], isChecking: false },
      }));
    }
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit || signupMutation.isPending) return;

    signupMutation.mutate({
      email: form.email.trim(),
      nickname: form.nickname.trim(),
      password: form.password,
    });
  };
  // 중복 확인 결과에 따른 필드 상태와 문구
  const getDuplicateFieldState = (key: DuplicateCheckKey, showError: boolean, errorMessage: string) => {
    const label = key === "email" ? "이메일" : "닉네임";
    const check = duplicateCheck[key];
    if (showError) return { status: "error" as const, message: errorMessage };
    if (check.isChecked && check.isAvailable) {
      return { status: "success" as const, message: `사용할 수 있는 ${label}이에요.` };
    }
    if (check.isChecked && !check.isAvailable) {
      return { status: "error" as const, message: `이미 사용 중인 ${label}이에요.` };
    }
    return { status: "default" as const, message: undefined };
  };

  const emailField = getDuplicateFieldState("email", showEmailError, "올바른 이메일 형식으로 입력해 주세요.");
  const nicknameField = getDuplicateFieldState("nickname", showNicknameError, "닉네임은 2~12자로 입력해 주세요.");

  // noValidate는 폼 제출 시 브라우저의 기본 유효성 검사를 끔
  return (
    <AuthLayout title="회원가입">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          id="signup-email"
          label="이메일"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={form.email}
          onChange={(e) => handleChangeField("email", e.target.value)}
          disabled={duplicateCheck.email.isChecking}
          status={emailField.status}
          message={emailField.message}
          action={{
            label: duplicateCheck.email.isChecking ? "확인 중" : "중복 확인",
            onClick: () => handleCheckDuplicate("email"),
            disabled: !isEmailValid || duplicateCheck.email.isChecking,
          }}
        />

        <TextField
          id="signup-nickname"
          label="닉네임"
          autoComplete="nickname"
          placeholder="2~12자"
          value={form.nickname}
          onChange={(e) => handleChangeField("nickname", e.target.value)}
          disabled={duplicateCheck.nickname.isChecking}
          status={nicknameField.status}
          message={nicknameField.message}
          action={{
            label: duplicateCheck.nickname.isChecking ? "확인 중" : "중복 확인",
            onClick: () => handleCheckDuplicate("nickname"),
            disabled: !isNicknameValid || duplicateCheck.nickname.isChecking,
          }}
        />

        <TextField
          id="signup-password"
          label="비밀번호"
          type="password"
          autoComplete="new-password"
          placeholder="8자 이상"
          value={form.password}
          onChange={(e) => handleChangeField("password", e.target.value)}
          helperText={PASSWORD_GUIDE}
          status={showPasswordError ? "error" : isPasswordValid ? "success" : "default"}
          message={showPasswordError ? PASSWORD_GUIDE : "사용할 수 있는 비밀번호예요."}
        />

        <TextField
          id="signup-password-confirm"
          label="비밀번호 확인"
          type="password"
          autoComplete="new-password"
          placeholder="다시 입력"
          value={form.passwordConfirm}
          onChange={(e) => handleChangeField("passwordConfirm", e.target.value)}
          status={showPasswordConfirmError ? "error" : isPasswordConfirmValid ? "success" : "default"}
          message={showPasswordConfirmError ? "비밀번호가 일치하지 않아요." : "비밀번호가 일치해요."}
        />

        <PrimaryButton type="submit" disabled={!canSubmit || signupMutation.isPending} className="mt-1">
          {signupMutation.isPending ? "가입 중" : "가입하기"}
        </PrimaryButton>
      </form>

      <p className="mt-5 text-center text-[13px] text-[#606774]">
        이미 계정이 있나요?{" "}
        <Link href="/login" className="font-extrabold text-[#4C63E3] no-underline">
          로그인
        </Link>
      </p>
    </AuthLayout>
  );
}
