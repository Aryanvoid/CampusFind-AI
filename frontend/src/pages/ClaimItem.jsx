
import { useState } from "react";
import { ArrowLeft, Send, ShieldCheck } from "lucide-react";
import API from "../api/axios";

export default function ClaimItem({ report, onBack, onSuccess }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!message.trim()) {
      setError("Please explain why you believe this item belongs to you.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await API.post("/claims/", {
        report_id: report.id,
        message: message.trim(),
      });

      onSuccess();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.msg ||
        "Unable to submit claim. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Claim This Item</h1>

        <p className="text-slate-400 mb-8">
          Provide details to help verify your ownership.
        </p>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 mb-6">
          <p className="text-sm text-emerald-400 font-semibold uppercase">
            Found Item
          </p>

          <h2 className="text-xl font-semibold mt-2">
            {report.title}
          </h2>

          <p className="text-slate-400 text-sm mt-2">
            {report.description}
          </p>

          <p className="text-slate-500 text-sm mt-3">
            Location: {report.location}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
        >
          <label className="block font-medium mb-3">
            Why do you believe this item belongs to you?
          </label>

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe identifying details that can help verify ownership..."
            rows={5}
            maxLength={1000}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 outline-none focus:border-indigo-500 resize-none"
          />

          <p className="text-xs text-slate-500 text-right mt-2">
            {message.length}/1000 characters
          </p>

          {error && (
            <p className="text-red-400 text-sm mt-3">{error}</p>
          )}

          <div className="flex gap-3 items-start bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 mt-5">
            <ShieldCheck className="text-indigo-400 shrink-0" size={20} />
            <p className="text-sm text-slate-300">
              Your claim will remain pending until an administrator
              reviews it. Do not include passwords or other sensitive
              information.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="w-full mt-6 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl py-3 font-semibold flex items-center justify-center gap-2"
          >
            <Send size={18} />
            {loading ? "Submitting..." : "Submit Claim"}
          </button>
        </form>
      </div>
    </div>
  );
}
