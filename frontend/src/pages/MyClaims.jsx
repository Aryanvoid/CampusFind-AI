
import { useEffect, useState } from "react";
import { ArrowLeft, Clock, CheckCircle, XCircle, Package } from "lucide-react";
import API from "../api/axios";

export default function MyClaims({ onBack }) {
  const [claims, setClaims] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClaims = async () => {
      try {
        const [claimResponse, reportResponse] = await Promise.all([
          API.get("/claims/my"),
          API.get("/reports/"),
        ]);

        setClaims(claimResponse.data.claims || []);
        setReports(reportResponse.data.reports || []);
      } catch (err) {
        setError("Unable to load your claims. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchClaims();
  }, []);

  const getReport = (reportId) =>
    reports.find((report) => report.id === reportId);

  const handleRecoveryConfirmation = async (claimId) => {
    const confirmed = window.confirm(
      "Have you actually received your item? Confirm only if you have."
    );

    if (!confirmed) return;

    try {
      await API.post(
        `/claims/${claimId}/confirm-recovery`
      );

      setClaims((previous) =>
        previous.map((claim) =>
          claim.id === claimId
            ? { ...claim, recovery_confirmed: true }
            : claim
        )
      );

      alert("Recovery confirmation submitted successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to submit recovery confirmation."
      );
    }
  };

  const statusStyles = {
    pending: "bg-amber-500/15 text-amber-400",
    approved: "bg-emerald-500/15 text-emerald-400",
    rejected: "bg-red-500/15 text-red-400",
  };

  const StatusIcon = ({ status }) => {
    if (status === "approved") return <CheckCircle size={17} />;
    if (status === "rejected") return <XCircle size={17} />;
    return <Clock size={17} />;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={19} />
          Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold">My Claims</h1>
        <p className="text-slate-400 mt-2 mb-8">
          Track the status of your ownership requests.
        </p>

        {loading ? (
          <p className="text-slate-400">Loading your claims...</p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : claims.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
            <Package size={45} className="mx-auto text-slate-500 mb-4" />
            <h2 className="text-xl font-semibold">No claims yet</h2>
            <p className="text-slate-400 mt-2">
              Your submitted ownership claims will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {claims.map((claim) => {
              const report = getReport(claim.report_id);
              const status = claim.status?.toLowerCase() || "pending";

              return (
                <div
                  key={claim.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
                >
                  <div className="flex flex-wrap justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500 uppercase">
                        Claim #{claim.id}
                      </p>

                      <h2 className="text-xl font-semibold mt-2">
                        {report?.title || `Report #${claim.report_id}`}
                      </h2>
                    </div>

                    <span
                      className={`h-fit px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 ${statusStyles[status] || statusStyles.pending
                        }`}
                    >
                      <StatusIcon status={status} />
                      {status.toUpperCase()}
                    </span>
                  </div>

                  <div className="mt-5">
                    <p className="text-sm text-slate-500 mb-2">
                      Your explanation
                    </p>
                    <p className="text-slate-300 leading-6">
                      {claim.message}
                    </p>
                  </div>

                  {status === "approved" && (
                    <div className="mt-5">
                      {claim.recovery_confirmed ? (
                        <p className="text-emerald-400 flex items-center gap-2">
                          <CheckCircle size={18} />
                          Recovery confirmation submitted. Awaiting admin verification.
                        </p>
                      ) : (
                        <button
                          onClick={() => handleRecoveryConfirmation(claim.id)}
                          className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition"
                        >
                          I Received This Item
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap justify-between gap-3 mt-6 pt-5 border-t border-slate-800 text-sm text-slate-500">
                    <span>
                      Item: {report?.title || "Unavailable"}
                    </span>
                    <span>
                      Submitted:{" "}
                      {claim.created_at
                        ? new Date(claim.created_at).toLocaleDateString()
                        : "Not available"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
