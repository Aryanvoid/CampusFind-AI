
import { useEffect, useState } from "react";
import { Search, ArrowLeft, Package } from "lucide-react";
import API from "../api/axios";

export default function BrowseItems({ onBack, onSelectReport }) {
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await API.get("/reports/");
        setReports(response.data.reports || []);
      } catch (err) {
        setError("Unable to load reports. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const filteredReports = reports.filter((report) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch = [
      report.title,
      report.description,
      report.brand,
      report.category,
      report.location,
    ].some((value) => value?.toLowerCase().includes(search));

    const matchesFilter =
      filter === "all" || report.report_type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <h1 className="text-3xl font-bold mb-2">Browse Items</h1>
      <p className="text-slate-400 mb-8">
        Search through lost and found items on campus.
      </p>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-4 flex-1">
          <Search className="text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search items, brands, descriptions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent outline-none py-4 w-full"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 outline-none"
        >
          <option value="all">All Items</option>
          <option value="lost">Lost Items</option>
          <option value="found">Found Items</option>
        </select>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading reports...</p>
      ) : error ? (
        <p className="text-red-400">{error}</p>
      ) : filteredReports.length === 0 ? (
        <div className="text-center py-20 bg-slate-900 rounded-2xl">
          <Package size={40} className="mx-auto text-slate-500 mb-4" />
          <h2 className="text-xl font-semibold">No items found</h2>
          <p className="text-slate-400 mt-2">
            Try changing your search or filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => {
            const imageUrl = report.image
              ? `http://127.0.0.1:5000/api/reports/uploads/${encodeURIComponent(report.image)}`
              : null;

            return (
              <button
                key={report.id}
                onClick={() => onSelectReport(report)}
                className="text-left bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500 transition-colors"
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={report.title}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-slate-800 flex items-center justify-center">
                    <Package size={40} className="text-slate-500" />
                  </div>
                )}

                <div className="p-5">
                  <span className={`text-xs font-semibold uppercase ${report.report_type === "lost"
                      ? "text-red-400"
                      : "text-emerald-400"
                    }`}>
                    {report.report_type}
                  </span>

                  <h2 className="text-lg font-semibold mt-2">
                    {report.title}
                  </h2>

                  <p className="text-sm text-slate-400 mt-2 line-clamp-2">
                    {report.description}
                  </p>

                  <p className="text-sm text-slate-500 mt-3">
                    <span className="text-slate-400">Location:</span> {report.location}
                  </p>

                  <p className="text-sm text-slate-400 mt-2">
                    Reported by: <span className="text-white font-medium">
                      {report.reporter_name || "Unknown"}
                    </span>
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
