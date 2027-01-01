/** Kerangka singkat selama data dibaca. */
export default function Memuat() {
  return (
    <div role="status" aria-label="Memuat" className="animate-pulse">
      <div className="h-11 w-64 max-w-full rounded-kecil bg-embun" />
      <div className="mt-4 h-5 w-44 rounded-kecil bg-embun" />
      <div className="mt-9 h-72 rounded-besar bg-embun" />
      <div className="mt-4 h-40 rounded-besar bg-embun" />
    </div>
  );
}
