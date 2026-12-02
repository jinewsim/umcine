interface PaginationProps { page: number; totalPages: number; onPageChange: (page: number) => void; }
export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  return <nav className="mt-10 flex justify-center gap-2" aria-label="페이지 이동">{Array.from({ length: totalPages }, (_, index) => index + 1).map((value) => <button key={value} type="button" aria-current={page === value ? "page" : undefined} onClick={() => onPageChange(value)} className={`h-9 w-9 rounded-[8px] text-[14px] font-bold ${page === value ? "bg-[#2563EB] text-white" : "border border-[#E3E6EB] bg-white text-[#606774]"}`}>{value}</button>)}</nav>;
}
