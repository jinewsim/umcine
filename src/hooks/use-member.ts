import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login } from "@/api/auth/login";
import { getMe, updateMe } from "@/api/members/me";
import { signup } from "@/api/members/signup";
import { useAuthStore, useMemberId } from "@/stores/auth-store";

const meKey = (memberId: number | null) => ["members", "me", memberId] as const;

export function useMeQuery() {
  const token = useAuthStore((state) => state.accessToken);
  const memberId = useMemberId();

  return useQuery({
    queryKey: meKey(memberId),
    queryFn: ({ signal }) => getMe(signal),
    enabled: Boolean(token),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useSignupMutation() {
  const router = useRouter();

  return useMutation({
    mutationFn: signup,
    onSuccess: (response) => {
      alert(response.message);
      router.push("/login");
    },
    onError: () => alert("회원가입에 실패했어요. 다시 시도해 주세요."),
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: login,
    onSuccess: ({ accessToken }) => {
      useAuthStore.getState().setAccessToken(accessToken);
      void queryClient.invalidateQueries({ queryKey: ["members", "me"] });
      router.push("/");
    },
    onError: () => alert("로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요."),
  });
}

export function useUpdateMeMutation() {
  const queryClient = useQueryClient();
  const memberId = useMemberId();

  return useMutation({
    mutationFn: updateMe,
    onSuccess: async (member) => {
      await queryClient.cancelQueries({ queryKey: meKey(memberId) });
      queryClient.setQueryData(meKey(memberId), member);
    },
    onError: () => alert("내 정보 수정에 실패했어요. 다시 시도해 주세요."),
  });
}
