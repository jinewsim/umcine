"use client";

import { useLoginMutation } from "@/hooks/use-member";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthHydrated, useAuthStore } from "@/stores/auth-store";
import { AuthLayout } from "@/components/form/auth-layout";
import { PrimaryButton } from "@/components/form/primary-button";
import { TextField } from "@/components/form/text-field";
import { isValidEmail } from "@/utils/auth/validation";

const DEFAULT_FORM = {
  email: "",
  password: "",
};

type LoginFormKey = keyof typeof DEFAULT_FORM;

export function LoginPage() {
  const [form, setForm] = useState(DEFAULT_FORM);
  const loginMutation = useLoginMutation();
  const router = useRouter();
  const isHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);

  // 기존 beforeLoad + redirect 대신, 토큰을 다 불러온 뒤 이미 로그인 상태면 목록으로 보내요.
  // 서버에서는 localStorage의 토큰을 알 수 없으므로 이 검사는 브라우저에서 해요.
  useEffect(() => {
    if (isHydrated && accessToken) router.replace("/");
  }, [isHydrated, accessToken, router]);

  const isEmailValid = isValidEmail(form.email);
  const showEmailError = form.email.length > 0 && !isEmailValid;
  const canSubmit = isEmailValid && form.password.length > 0;

  const handleChangeField = (key: LoginFormKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canSubmit || loginMutation.isPending) return;
    loginMutation.mutate({ email: form.email.trim(), password: form.password });
  };

  return (
    <AuthLayout title="로그인">
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <TextField
          id="login-email"
          label="이메일"
          type="email"
          autoComplete="email"
          iconSrc="/icons/mail.svg"
          placeholder="name@example.com"
          value={form.email}
          onChange={(e) => handleChangeField("email", e.target.value)}
          status={showEmailError ? "error" : "default"}
          message="올바른 이메일 형식으로 입력해 주세요."
        />

        <TextField
          id="login-password"
          label="비밀번호"
          type="password"
          autoComplete="current-password"
          iconSrc="/icons/lock.svg"
          placeholder="비밀번호"
          value={form.password}
          onChange={(e) => handleChangeField("password", e.target.value)}
        />

        <PrimaryButton type="submit" disabled={!canSubmit || loginMutation.isPending} className="mt-1">
          {loginMutation.isPending ? "로그인 중" : "로그인"}
        </PrimaryButton>
      </form>

      <p className="mt-5 text-center text-[13px] text-[#606774]">
        처음이신가요?{" "}
        <Link href="/signup" className="font-extrabold text-[#4C63E3] no-underline">
          회원가입
        </Link>
      </p>
    </AuthLayout>
  );
}
