interface Props { src: string | null; alt: string; className: string; }
export function TmdbImage({ src, alt, className }: Props) {
  // TMDB 이미지는 이미 크기별 URL(w500, w1280)을 제공해서 기존 img를 그대로 사용해요.
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} className={className} /> : <div role="img" aria-label={alt || "배경 이미지 없음"} className={`flex items-center justify-center bg-[#E3E6EB] text-sm text-[#606774] ${className}`}>이미지 없음</div>;
}
