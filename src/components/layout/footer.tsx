export function Footer() {
  return (
    <footer className="mt-auto flex min-h-[50px] items-center justify-end border-t border-[#E3E6EB] bg-white px-5 text-[11px] text-[#969DA8] sm:px-10 xl:px-20">
      <span className="mr-2 text-[10px] font-black tracking-tight text-[#29B6F6]">TMDB</span>
      <span>This product uses the TMDB API but is not endorsed or certified by <a className="underline" href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB</a>.</span>
    </footer>
  );
}
