import Link from "next/link";
import { Building2, ArrowLeft, SearchX } from "lucide-react";

export default function SocietyNotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-slate-100 mx-auto mb-6">
          <SearchX className="h-10 w-10 text-slate-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          Society Not Found
        </h1>
        <p className="text-slate-500 mb-8">
          The society you&apos;re looking for doesn&apos;t exist or may have been
          removed. Try searching for a different society.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg px-5 py-2.5 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/areas"
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-medium rounded-lg px-5 py-2.5 border border-slate-200 transition"
          >
            <Building2 className="h-4 w-4" />
            Browse Areas
          </Link>
        </div>
      </div>
    </div>
  );
}
