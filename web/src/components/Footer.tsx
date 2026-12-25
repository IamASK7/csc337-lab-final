// Required on every page: name and registration number
export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-4 py-5 text-sm text-slate-600">
        <span>Asjad Saleh · <strong className="font-semibold text-slate-800">FA23-BCS-020</strong></span>
        <span>CSC337 Advanced Web Technologies · Lab Final · Variant 0 (Lab equipment loans)</span>
      </div>
    </footer>
  );
}
