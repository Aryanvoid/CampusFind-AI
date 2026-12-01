
import {
  ArrowLeft,
  MapPin,
  Clock,
  Package,
  Tag,
  Palette,
  Building2,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

function ReportDetails({ report, onBack, onClaim }) {
  if (!report) {
    return <div className="min-h-screen p-8">Report not found.</div>;
  }

  const imageUrl = report.image
    ? `http://127.0.0.1:5000/api/reports/uploads/${encodeURIComponent(report.image)}`
    : null;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-300 hover:text-white mb-8"
        >
          <ArrowLeft size={19} />
          Back to Dashboard
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">

          {imageUrl ? (
            <div className="bg-slate-950 flex justify-center p-4">
              <img
                src={imageUrl}
                alt={report.title}
                className="max-h-[420px] w-full object-contain rounded-xl"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          ) : (
            <div className="h-56 flex items-center justify-center bg-slate-800">
              <Package size={65} className="text-slate-500" />
            </div>
          )}

          <div className="p-6 md:p-8">

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className={`px-4 py-1 rounded-full text-sm font-semibold ${report.report_type === "lost"
                    ? "bg-red-500/15 text-red-400"
                    : "bg-green-500/15 text-green-400"
                  }`}
              >
                {report.report_type.toUpperCase()}
              </span>

              <span className="px-4 py-1 rounded-full bg-blue-500/15 text-blue-400 text-sm">
                {report.status}
              </span>
            </div>

            <h1 className="text-3xl font-bold mb-3">
              {report.title}
            </h1>

            <p className="text-slate-400 leading-7 mb-8">
              {report.description}
            </p>

            <h2 className="text-lg font-semibold mb-5">
              Item Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              <Info
                icon={<Tag size={19} />}
                label="Category"
                value={report.category}
              />

              <Info
                icon={<Palette size={19} />}
                label="Colour"
                value={report.color}
              />

              <Info
                icon={<Building2 size={19} />}
                label="Brand"
                value={report.brand}
              />

              <Info
                icon={<MapPin size={19} />}
                label="Location"
                value={report.location}
              />

              <Info
                icon={<CalendarDays size={19} />}
                label="Reported On"
                value={
                  report.created_at
                    ? new Date(report.created_at).toLocaleString()
                    : "Not available"
                }
              />

              <Info
                icon={<ShieldCheck size={19} />}
                label="Report ID"
                value={`#${report.id}`}
              />

            </div>

            <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
              <div className="flex gap-3">
                <ShieldCheck className="text-blue-400 shrink-0" />
                <p className="text-sm text-slate-300">
                  CampusFind AI suggestions require verification.
                  Always confirm ownership before returning an item.
                </p>
              </div>
            </div>


            {report.report_type === "found" && report.status === "active" && (
              <button
                onClick={onClaim}
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-4 rounded-xl transition-colors"
              >
                Claim This Item
              </button>
            )}



          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ icon, label, value }) {
  return (
    <div className="flex gap-3 items-start">
      <div className="text-blue-400 mt-1">{icon}</div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-slate-200 font-medium">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

export default ReportDetails;
