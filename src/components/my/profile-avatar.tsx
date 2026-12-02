import { cn } from "@/utils/cn";

interface ProfileAvatarProps {
  imageUrl: string | null;
  nickname: string;
  className?: string;
}

// 프로필 이미지가 없으면 기본 사람 아이콘 표시
export function ProfileAvatar({ imageUrl, nickname, className }: ProfileAvatarProps) {
  return (
    <div className={cn("flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E3E6EB]", className)}>
      {imageUrl ? (
        <img src={imageUrl} alt={`${nickname} 프로필 이미지`} className="h-full w-full object-cover" />
      ) : (
        <img src="/icons/person.svg" alt="" aria-hidden="true" className="h-1/2 w-1/2" />
      )}
    </div>
  );
}
