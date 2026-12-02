import Link from "next/link";
import type { TmdbMovieListItem } from "../../api/movies/models";
import { TmdbImage } from "./tmdb-image";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { BookmarkButton } from "../bookmark-button";

interface MovieCardProps {
  movie: TmdbMovieListItem;
}

export default function MovieCard({ movie }: MovieCardProps) {
  return (
    <article className="flex min-w-0 flex-col gap-1">
      <div className="relative w-full overflow-hidden rounded-[10px]">
        <Link href={`/movies/${movie.id}`} className="block aspect-[242/274] w-full">
          <TmdbImage className="h-full w-full object-cover" src={getTmdbPosterUrl(movie.poster_path)} alt={`${movie.title} 포스터`} />
        </Link>
        <BookmarkButton movieId={movie.id} movieTitle={movie.title} className="absolute top-2 right-2" />
      </div>
      <Link href={`/movies/${movie.id}`} className="mt-1 no-underline"><h2 className="line-clamp-2 text-[14px] leading-5 font-extrabold text-[#17191E]">{movie.title}</h2></Link>
      <p className="text-[12px] text-[#969DA8]">{movie.release_date}</p>
    </article>
  );
}
