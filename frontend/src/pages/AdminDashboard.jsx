import { useState, useEffect } from "react";
import API from "../api/axios";
import {
    LayoutDashboard,
    Package,
    ClipboardList,
    Users,
    CheckCircle,
    Clock,
    LogOut,
    ShieldCheck
} from "lucide-react";

export default function AdminDashboard({ user, onLogout, onBack }) {
    const [activeTab, setActiveTab] = useState("overview");

    const [stats, setStats] = useState({
        total_reports: 0,
        pending_claims: 0,
        recovered_items: 0,
        total_users: 0
    });

    const [statsLoading, setStatsLoading] = useState(true);

    const [reports, setReports] = useState([]);
    const [reportsLoading, setReportsLoading] = useState(false);
    const [reportsError, setReportsError] = useState("");


    const [selectedReport, setSelectedReport] = useState(null);

    const [recoveryConfirmations, setRecoveryConfirmations] = useState([]);
    const [confirmationsLoading, setConfirmationsLoading] = useState(false);
    const [confirmationsError, setConfirmationsError] = useState("");

    const [claims, setClaims] = useState([]);
    const [claimsLoading, setClaimsLoading] = useState(false);
    const [claimsError, setClaimsError] = useState("");


    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [usersError, setUsersError] = useState("");


    const [userSearch, setUserSearch] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await API.get("/admin/stats");
                setStats(response.data.stats);
            } catch (error) {
                console.error("Failed to fetch admin statistics:", error);
            } finally {
                setStatsLoading(false);
            }
        };

        fetchStats();
    }, []);

    useEffect(() => {
        if (activeTab !== "confirmations") return;

        const fetchConfirmations = async () => {
            setConfirmationsLoading(true);
            setConfirmationsError("");

            try {
                const response = await API.get("/admin/recovery-confirmations");

                setRecoveryConfirmations(response.data.confirmations);
            } catch (error) {
                console.error("Failed to fetch confirmations:", error);

                setConfirmationsError(
                    error.response?.data?.message ||
                    "Failed to load recovery confirmations."
                );
            } finally {
                setConfirmationsLoading(false);
            }
        };

        fetchConfirmations();
    }, [activeTab]);


    useEffect(() => {
        if (activeTab !== "reports") return;

        const fetchReports = async () => {
            setReportsLoading(true);
            setReportsError("");

            try {
                const response = await API.get("/admin/reports");
                setReports(response.data.reports);
            } catch (error) {
                console.error("Failed to fetch reports:", error);
                setReportsError(
                    error.response?.data?.message || "Failed to load reports."
                );
            } finally {
                setReportsLoading(false);
            }
        };

        fetchReports();
    }, [activeTab]);

    useEffect(() => {
        if (activeTab !== "claims") return;

        const fetchClaims = async () => {
            setClaimsLoading(true);
            setClaimsError("");

            try {
                const response = await API.get("/admin/claims");
                setClaims(response.data.claims || []);
            } catch (error) {
                console.error("Failed to fetch claims:", error);

                setClaimsError(
                    error.response?.data?.message || "Failed to load claims."
                );
            } finally {
                setClaimsLoading(false);
            }
        };

        fetchClaims();
    }, [activeTab]);


    useEffect(() => {
        if (activeTab !== "users") return;

        const fetchUsers = async () => {
            setUsersLoading(true);
            setUsersError("");

            try {
                const response = await API.get("/admin/users");
                setUsers(response.data.users || []);
            } catch (error) {
                console.error("Failed to fetch users:", error);

                setUsersError(
                    error.response?.data?.message ||
                    "Failed to load users."
                );
            } finally {
                setUsersLoading(false);
            }
        };

        fetchUsers();
    }, [activeTab]);


    const menuItems = [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        { id: "reports", label: "Manage Reports", icon: Package },
        { id: "claims", label: "Manage Claims", icon: ClipboardList },
        { id: "users", label: "Users", icon: Users },
        { id: "confirmations", label: "Recovery Confirmations", icon: CheckCircle },
    ];





    const handleResolveClaim = async (claimId) => {
        const confirmed = window.confirm(
            "Have you verified that the student received the item? Mark this report as resolved?"
        );

        if (!confirmed) return;

        try {
            await API.post(`/admin/claims/${claimId}/resolve`);

            // Remove the resolved confirmation immediately
            setRecoveryConfirmations((previous) =>
                previous.filter((item) => item.id !== claimId)
            );

            const response = await API.get("/admin/recovery-confirmations");
            setRecoveryConfirmations(response.data.confirmations || []);

            // Refresh Overview statistics
            const statsResponse = await API.get("/admin/stats");
            setStats(statsResponse.data.stats);

            alert("Report successfully marked as resolved!");

        } catch (error) {
            console.error("Resolution failed:", error);

            alert(
                error.response?.data?.message ||
                "Failed to resolve the report."
            );
        }
    };

    const handleClaimStatus = async (claimId, status) => {
        try {
            await API.put(`/admin/claims/${claimId}/status`, {
                status: status
            });

            // Update claim status immediately
            setClaims((previousClaims) =>
                previousClaims.map((claim) =>
                    claim.id === claimId
                        ? { ...claim, status: status }
                        : claim
                )
            );

            // Refresh dashboard statistics
            const statsResponse = await API.get("/admin/stats");
            setStats(statsResponse.data.stats);

            alert(
                status === "approved"
                    ? "Claim approved successfully!"
                    : "Claim rejected successfully!"
            );

        } catch (error) {
            console.error("Failed to update claim:", error);

            alert(
                error.response?.data?.message ||
                "Failed to update claim status."
            );
        }
    };


    return (
        <div className="min-h-screen bg-slate-950 text-white flex">

            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 border-r border-slate-800 p-6 flex flex-col">
                <div className="flex items-center gap-3 mb-10">
                    <div className="bg-indigo-600 p-2 rounded-xl">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <h1 className="font-bold text-xl">CampusFind</h1>
                        <p className="text-xs text-slate-400">Admin Panel</p>
                    </div>
                </div>

                <button
                    onClick={onBack}
                    className="w-full flex items-center gap-3 px-4 py-3 mb-3 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition"
                >
                    <LayoutDashboard size={19} />
                    Back to Dashboard
                </button>

                <nav className="space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === item.id
                                    ? "bg-indigo-600 text-white"
                                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                    }`}
                            >
                                <Icon size={19} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="mt-auto border-t border-slate-800 pt-5">
                    <p className="text-sm text-slate-300 mb-3">
                        {user?.full_name || "Administrator"}
                    </p>

                    <button
                        onClick={onLogout}
                        className="flex items-center gap-3 text-slate-400 hover:text-red-400 transition"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-8">
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h2 className="text-3xl font-bold">
                            {menuItems.find(item => item.id === activeTab)?.label}
                        </h2>
                        <p className="text-slate-400 mt-1">
                            CampusFind administration
                        </p>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl flex items-center gap-2">
                        <ShieldCheck size={18} className="text-indigo-400" />
                        <span className="text-sm">Administrator</span>
                    </div>
                </header>


                {activeTab === "overview" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

                        <StatCard
                            title="Total Reports"
                            value={statsLoading ? "..." : stats.total_reports}
                            icon={Package}
                        />

                        <StatCard
                            title="Pending Claims"
                            value={statsLoading ? "..." : stats.pending_claims}
                            icon={Clock}
                        />

                        <StatCard
                            title="Recovered Items"
                            value={statsLoading ? "..." : stats.recovered_items}
                            icon={CheckCircle}
                        />

                        <StatCard
                            title="Total Users"
                            value={statsLoading ? "..." : stats.total_users}
                            icon={Users}
                        />

                    </div>
                )}


                {activeTab === "reports" && (
                    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="mb-6">
                            <h3 className="text-xl font-semibold">All Reports</h3>
                            <p className="text-slate-400 text-sm mt-1">
                                Manage all lost and found items reported on campus.
                            </p>
                        </div>

                        {selectedReport && (
                            <div className="mb-6 p-6 rounded-2xl bg-slate-800 border border-slate-700">
                                <div className="flex justify-between items-center mb-5">
                                    <h2 className="text-xl font-bold text-white">
                                        Report Details
                                    </h2>

                                    <button
                                        onClick={() => setSelectedReport(null)}
                                        className="px-4 py-2 rounded-lg bg-slate-700 text-white hover:bg-slate-600"
                                    >
                                        Close
                                    </button>
                                </div>

                                {selectedReport.image && (
                                    <img
                                        src={`http://127.0.0.1:5000/api/reports/uploads/${encodeURIComponent(selectedReport.image)}`}
                                        alt={selectedReport.title}
                                        className="w-48 h-48 object-cover rounded-xl mb-5"
                                    />
                                )}

                                <div className="grid grid-cols-2 gap-4 text-slate-300">
                                    <p><strong>Title:</strong> {selectedReport.title}</p>
                                    <p><strong>Category:</strong> {selectedReport.category}</p>
                                    <p><strong>Type:</strong> {selectedReport.report_type}</p>
                                    <p><strong>Status:</strong> {selectedReport.status}</p>
                                    <p><strong>Location:</strong> {selectedReport.location}</p>
                                    <p><strong>Brand:</strong> {selectedReport.brand || "Not specified"}</p>
                                    <p><strong>Color:</strong> {selectedReport.color || "Not specified"}</p>
                                    <p><strong>Report ID:</strong> {selectedReport.id}</p>
                                </div>

                                <div className="mt-4 text-slate-300">
                                    <strong>Description:</strong>
                                    <p className="mt-2">{selectedReport.description}</p>
                                </div>
                            </div>
                        )}

                        {reportsLoading ? (
                            <p className="text-slate-400">Loading reports...</p>
                        ) : reportsError ? (
                            <p className="text-red-400">{reportsError}</p>
                        ) : reports.length === 0 ? (
                            <p className="text-slate-400">No reports found.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left min-w-[750px]">
                                    <thead>
                                        <tr className="border-b border-slate-700 text-slate-400 text-sm">
                                            <th className="py-4 px-3">ID</th>
                                            <th className="py-4 px-3">Item</th>
                                            <th className="py-4 px-3">Category</th>
                                            <th className="py-4 px-3">Location</th>
                                            <th className="py-4 px-3">Type</th>
                                            <th className="py-4 px-3">Status</th>
                                            <th className="py-4 px-3">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {reports.map((report) => (
                                            <tr
                                                key={report.id}
                                                className="border-b border-slate-800 hover:bg-slate-800/60"
                                            >
                                                <td className="py-4 px-3 text-slate-400">
                                                    #{report.id}
                                                </td>

                                                <td className="py-4 px-3 font-medium">
                                                    {report.title}
                                                </td>

                                                <td className="py-4 px-3 text-slate-300">
                                                    {report.category}
                                                </td>

                                                <td className="py-4 px-3 text-slate-300">
                                                    {report.location}
                                                </td>

                                                <td className="py-4 px-3">
                                                    <span className={`px-3 py-1 rounded-full text-xs ${report.report_type === "lost"
                                                        ? "bg-red-500/10 text-red-400"
                                                        : "bg-green-500/10 text-green-400"
                                                        }`}>
                                                        {report.report_type}
                                                    </span>
                                                </td>

                                                <td className="py-4 px-3">
                                                    <span className="px-3 py-1 rounded-full text-xs bg-slate-800 text-slate-300">
                                                        {report.status}
                                                    </span>
                                                </td>
                                                <button
                                                    onClick={() => setSelectedReport(report)}
                                                    className="px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-sm"
                                                >
                                                    View
                                                </button>
                                            </tr>


                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}

                {activeTab === "claims" && (
                    <div className="space-y-6">

                        <h2 className="text-2xl font-bold text-white">
                            Manage Claims
                        </h2>

                        {claimsLoading && (
                            <p className="text-slate-400">Loading claims...</p>
                        )}

                        {claimsError && (
                            <p className="text-red-400">{claimsError}</p>
                        )}

                        {!claimsLoading && !claimsError && claims.length === 0 && (
                            <div className="p-6 rounded-xl bg-slate-800 text-slate-400">
                                No claims submitted yet.
                            </div>
                        )}

                        <div className="space-y-4">
                            {claims.map((claim) => (
                                <div
                                    key={claim.id}
                                    className="p-5 rounded-xl bg-slate-800 border border-slate-700"
                                >
                                    <div className="flex flex-wrap justify-between gap-3">
                                        <h3 className="text-lg font-bold text-white">
                                            {claim.report_title}
                                        </h3>

                                        <span className="text-sm text-amber-400">
                                            {claim.status.toUpperCase()}
                                        </span>
                                    </div>

                                    <p className="text-slate-400 mt-3">
                                        Claimant: {claim.claimant_name}
                                    </p>

                                    <p className="text-slate-300 mt-2">
                                        Message: {claim.message}
                                    </p>

                                    {claim.status === "pending" && (
                                        <div className="flex gap-3 mt-5">

                                            <button
                                                onClick={() => handleClaimStatus(claim.id, "approved")}
                                                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
                                            >
                                                Approve
                                            </button>

                                            <button
                                                onClick={() => handleClaimStatus(claim.id, "rejected")}
                                                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white"
                                            >
                                                Reject
                                            </button>

                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                    </div>
                )}

                {activeTab === "confirmations" && (
                    <div className="space-y-6">

                        <h2 className="text-2xl font-bold text-white">
                            Recovery Confirmations
                        </h2>

                        {confirmationsLoading && (
                            <p className="text-slate-400">
                                Loading confirmations...
                            </p>
                        )}

                        {confirmationsError && (
                            <p className="text-red-400">
                                {confirmationsError}
                            </p>
                        )}

                        {!confirmationsLoading &&
                            !confirmationsError &&
                            recoveryConfirmations.length === 0 && (
                                <div className="p-6 rounded-xl bg-slate-800 text-slate-400">
                                    No recovery confirmations yet.
                                </div>
                            )}

                        <div className="grid gap-4">
                            {recoveryConfirmations.map((confirmation) => (
                                <div
                                    key={confirmation.id}
                                    className="p-5 rounded-xl bg-slate-800 border border-slate-700"
                                >
                                    <h3 className="text-lg font-bold text-white">
                                        {confirmation.report.title}
                                    </h3>

                                    <p className="text-slate-400 mt-2">
                                        Claimant: {confirmation.claimant_name}
                                    </p>

                                    <p className="text-slate-400">
                                        Claim message: {confirmation.message}
                                    </p>

                                    <p className="text-green-400 mt-3">
                                        Student confirmed receiving the item
                                    </p>

                                    <button
                                        onClick={() => handleResolveClaim(confirmation.id)}
                                        className="mt-4 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-500 transition"
                                    >
                                        Verify & Resolve
                                    </button>
                                </div>
                            ))}
                        </div>

                    </div>
                )}




                {activeTab === "users" && (
                    <div className="space-y-6">

                        <div>
                            <h3 className="text-2xl font-bold">Manage Users</h3>
                            <p className="text-slate-400 mt-1">
                                View all registered CampusFind users.
                            </p>

                            <input
                                type="text"
                                value={userSearch}
                                onChange={(e) => setUserSearch(e.target.value)}
                                placeholder="Search by name, email or ID..."
                                className="w-full md:w-96 mt-5 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white outline-none focus:border-indigo-500"
                            />
                        </div>



                        {usersLoading && (
                            <p className="text-slate-400">Loading users...</p>
                        )}

                        {usersError && (
                            <p className="text-red-400">{usersError}</p>
                        )}

                        {!usersLoading && !usersError && users.length === 0 && (
                            <p className="text-slate-400">No users found.</p>
                        )}

                        {!usersLoading && users.length > 0 && (
                            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
                                <table className="w-full text-left min-w-[700px]">

                                    <thead>
                                        <tr className="border-b border-slate-700 text-slate-400 text-sm">
                                            <th className="p-4">ID</th>
                                            <th className="p-4">Name</th>
                                            <th className="p-4">Email</th>
                                            <th className="p-4">Account Type</th>
                                            <th className="p-4">Role</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {users.filter((person) =>
                                            person.full_name.toLowerCase().includes(userSearch.toLowerCase()) ||
                                            person.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                                            String(person.id).includes(userSearch)
                                        ).map((person) => (
                                            <tr
                                                key={person.id}
                                                className="border-b border-slate-800 hover:bg-slate-800/60"
                                            >
                                                <td className="p-4 text-slate-400">
                                                    #{person.id}
                                                </td>

                                                <td className="p-4 font-medium">
                                                    {person.full_name}
                                                </td>

                                                <td className="p-4 text-slate-300">
                                                    {person.email}
                                                </td>

                                                <td className="p-4 text-slate-300">
                                                    {person.email_type}
                                                </td>

                                                <td className="p-4">
                                                    <span className={`px-3 py-1 rounded-full text-xs ${person.role === "admin"
                                                        ? "bg-indigo-500/10 text-indigo-400"
                                                        : "bg-green-500/10 text-green-400"
                                                        }`}>
                                                        {person.role}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                </table>
                            </div>
                        )}
                    </div>
                )}




            </main>
        </div>
    );
}

function StatCard({ title, value, icon: Icon }) {
    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex justify-between items-center mb-5">
                <p className="text-slate-400 text-sm">{title}</p>
                <Icon size={21} className="text-indigo-400" />
            </div>

            <h3 className="text-3xl font-bold">{value}</h3>
        </div>
    );
}
