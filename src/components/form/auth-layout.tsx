import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  children: ReactNode;
}

// 로그인·회원가입 화면의 가운데 정렬 레이아웃
export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <main className="flex w-full flex-1 items-center justify-center px-5 py-16">
      <section className="w-full max-w-[430px]">
        <h1 className="mb-6 text-[32px] leading-[38px] font-extrabold tracking-[-0.5px] text-[#17191E]">{title}</h1>
        {children}
      </section>
    </main>
  );
}
