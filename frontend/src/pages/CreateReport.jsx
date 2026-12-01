
import { useEffect, useState } from "react";
import API from "../api/axios";
import { ArrowLeft, Upload, X, Send } from "lucide-react";

function CreateReport({ initialType = "lost", onBack, onSuccess }) {
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        color: "",
        brand: "",
        location: "",
        report_type: initialType,
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    useEffect(() => {
        setFormData((prev) => ({
            ...prev,
            report_type: initialType,
        }));
    }, [initialType]);


    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image must be smaller than 5 MB.");
            return;
        }

        setError("");
        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const removeImage = () => {
        if (preview) URL.revokeObjectURL(preview);
        setImage(null);
        setPreview("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const data = new FormData();

            Object.entries(formData).forEach(([key, value]) => {
                data.append(key, value);
            });

            if (image) {
                data.append("image", image);
            }

            const response = await API.post("/reports/", data);

            setSuccess(response.data.message || "Report submitted successfully!");

            setFormData({
                title: "",
                description: "",
                category: "",
                color: "",
                brand: "",
                location: "",
                report_type: "lost",
            });

            removeImage();

            if (onSuccess) {
                setTimeout(() => onSuccess(), 1000);
            }
        } catch (err) {
            console.error("REPORT SUBMISSION ERROR:", err);
            console.error("SERVER RESPONSE:", err.response?.data);
            console.error("STATUS CODE:", err.response?.status);

            const missingFields = err.response?.data?.missing_fields;

            if (missingFields?.length) {
                setError(
                    `Missing fields: ${missingFields.join(", ")}`
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    err.response?.data?.error ||
                    "Unable to submit report. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
            <div className="max-w-3xl mx-auto">

                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-slate-400 hover:text-white mb-8"
                >
                    <ArrowLeft size={18} />
                    Back to Dashboard
                </button>

                <div className="mb-8">
                    <p className="text-sm text-indigo-400 font-medium mb-2">
                        CAMPUSFIND AI
                    </p>
                    <h1 className="text-3xl font-bold">Create a Report</h1>
                    <p className="text-slate-400 mt-2">
                        Help your campus community find missing belongings.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6"
                >

                    <div>
                        <label className="block text-sm mb-3">Report Type</label>

                        <div className="grid grid-cols-2 gap-3">
                            {["lost", "found"].map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() =>
                                        setFormData({ ...formData, report_type: type })
                                    }
                                    className={`p-4 rounded-xl border capitalize ${formData.report_type === type
                                        ? "bg-indigo-600 border-indigo-500"
                                        : "bg-slate-800 border-slate-700"
                                        }`}
                                >
                                    {type} Item
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm mb-2">Item Name *</label>
                        <input
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Black Water Bottle"
                            required
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-2">Description *</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe the item and any identifying details..."
                            rows="4"
                            required
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-2">Category *</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                            >
                                <option value="">Select category</option>
                                <option>Electronics</option>
                                <option>Accessories</option>
                                <option>Documents</option>
                                <option>Clothing</option>
                                <option>Books</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm mb-2">Color *</label>
                            <input
                                name="color"
                                value={formData.color}
                                onChange={handleChange}
                                placeholder="e.g. Black"
                                required
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                            />
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-2">Brand</label>
                            <input
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                placeholder="e.g. Samsung"
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                            />
                        </div>

                        <div>
                            <label className="block text-sm mb-2">Location *</label>
                            <input
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="e.g. Central Library"
                                required
                                className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm mb-3">Item Photograph</label>

                        {preview ? (
                            <div className="relative w-full max-w-xs">
                                <img
                                    src={preview}
                                    alt="Selected item"
                                    className="w-full h-48 object-cover rounded-xl"
                                />
                                <button
                                    type="button"
                                    onClick={removeImage}
                                    className="absolute top-2 right-2 bg-black/70 p-2 rounded-full"
                                >
                                    <X size={18} />
                                </button>
                            </div>
                        ) : (
                            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-xl p-8 cursor-pointer hover:border-indigo-500">
                                <Upload size={28} className="text-indigo-400 mb-3" />
                                <span className="text-sm">Click to upload an image</span>
                                <span className="text-xs text-slate-500 mt-2">
                                    PNG, JPG, JPEG or WEBP · Maximum 5 MB
                                </span>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />
                            </label>
                        )}
                    </div>

                    {error && (
                        <p className="text-red-400 text-sm">{error}</p>
                    )}

                    {success && (
                        <p className="text-green-400 text-sm">{success}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl p-4 font-semibold"
                    >
                        <Send size={18} />
                        {loading ? "Submitting..." : "Submit Report"}
                    </button>

                </form>
            </div>
        </div>
    );
}

export default CreateReport;
