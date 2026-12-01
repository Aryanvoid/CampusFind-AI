
import { useState, useEffect } from "react";
import API from "./api/axios";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CreateReport from "./pages/CreateReport";
import ReportDetails from "./pages/ReportDetails";
import BrowseItems from "./pages/BrowseItems";
import ClaimItem from "./pages/ClaimItem";
import MyClaims from "./pages/MyClaims";
import AdminDashboard from "./pages/AdminDashboard";

import {
  LayoutDashboard,
  Search,
  PlusCircle,
  Package,
  ClipboardList,
  ShieldCheck,
  Settings,
  Bell,
  ArrowUpRight,
  MapPin,
  Clock,
  Sparkles,
  SearchCheck,
  Laptop,
  Wallet,
  Headphones,
} from "lucide-react";






function App() {
  const [currentPage, setCurrentPage] = useState("login");
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [reportType, setReportType] = useState("lost");


  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);

  const [aiMatches, setAiMatches] = useState([]);
  const [matchesLoading, setMatchesLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [reportFilter, setReportFilter] = useState("all");
  const [selectedReport, setSelectedReport] = useState(null);


  const fetchAIMatches = async () => {
    setMatchesLoading(true);

    try {
      const response = await API.get("/reports/matches");
      setAiMatches(response.data.matches);
    } catch (error) {
      console.error("Failed to fetch AI matches:", error);
    } finally {
      setMatchesLoading(false);
    }
  };

  // Verify existing login session when the app loads
  useEffect(() => {
    const verifySession = async () => {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        setCurrentPage("login");
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await API.get("/auth/me");

        setUser(response.data.user);
        setCurrentPage("dashboard");
      } catch (error) {
        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("user");

        setUser(null);
        setCurrentPage("login");
      } finally {
        setCheckingAuth(false);
      }
    };

    verifySession();
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setCurrentPage("dashboard");
  };

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");

    setUser(null);
    setCurrentPage("login");
  };

  const fetchReports = async () => {
    setReportsLoading(true);

    try {
      const response = await API.get("/reports/");
      setReports(response.data.reports);
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setReportsLoading(false);
    }
  };

  const filteredReports = reports.filter((report) => {
    if (report.status !== "active") return false;

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      report.title?.toLowerCase().includes(search) ||
      report.brand?.toLowerCase().includes(search) ||
      report.description?.toLowerCase().includes(search);

    const matchesFilter =
      reportFilter === "all" ||
      report.report_type === reportFilter;

    return matchesSearch && matchesFilter;
  });

  useEffect(() => {
    if (user && currentPage === "dashboard") {
      fetchReports();
      fetchAIMatches();
    }
  }, [user, currentPage]);



  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Checking authentication...
      </div>
    );
  }

  if (currentPage === "login") {
    return (
      <Login
        onLogin={handleLogin}
        onRegister={() => setCurrentPage("register")}
      />
    );
  }

  if (currentPage === "register") {
    return (
      <Register
        onNavigateToLogin={() => setCurrentPage("login")}
        onRegisterSuccess={() => setCurrentPage("login")}
      />
    );


  }


  if (currentPage === "admin-dashboard") {
    if (user?.role !== "admin") {
      return <div className="p-10 text-white">Access denied.</div>;
    }

    return (
      <AdminDashboard
        user={user}
        onLogout={handleLogout}
        onBack={() => setCurrentPage("dashboard")}
      />
    );
  }

  if (currentPage === "claim-item") {
    return (
      <ClaimItem
        report={selectedReport}
        onBack={() => setCurrentPage("browse-items")}
        onSuccess={() => {
          alert("Your claim has been submitted successfully!");
          setCurrentPage("browse-items");
        }}
      />
    );
  }


  if (currentPage === "my-claims") {
    return (
      <MyClaims
        onBack={() => setCurrentPage("dashboard")}
      />
    );
  }


  if (currentPage === "report-details") {
    return (
      <ReportDetails
        report={selectedReport}
        onBack={() => {
          setSelectedReport(null);
          setCurrentPage("dashboard");
        }}
        onClaim={() => setCurrentPage("claim-item")}
      />
    );
  }

  if (currentPage === "browse-items") {
    return (
      <BrowseItems
        onBack={() => setCurrentPage("dashboard")}
        onSelectReport={(report) => {
          setSelectedReport(report);
          setCurrentPage("report-details");
        }}
      />
    );
  }


  if (currentPage === "my-reports") {
    const myReports = reports.filter(
      (report) => Number(report.user_id) === Number(user.id)
    );

    return (
      <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10">
        <button
          onClick={() => setCurrentPage("dashboard")}
          className="text-slate-400 hover:text-white mb-8"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold mb-2">My Reports</h1>
        <p className="text-slate-400 mb-8">
          Manage the items you have reported.
        </p>

        {reportsLoading ? (
          <p>Loading your reports...</p>
        ) : myReports.length === 0 ? (
          <p className="text-slate-400">
            You haven't submitted any reports yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myReports.map((report) => (
              <button
                key={report.id}
                onClick={() => {
                  setSelectedReport(report);
                  setCurrentPage("report-details");
                }}
                className="text-left bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500"
              >
                <span className={
                  report.report_type === "lost"
                    ? "text-red-400 uppercase text-xs font-bold"
                    : "text-emerald-400 uppercase text-xs font-bold"
                }>
                  {report.report_type}
                </span>

                <h2 className="text-xl font-semibold mt-3">
                  {report.title}
                </h2>

                <p className="text-slate-400 text-sm mt-2">
                  {report.description}
                </p>

                <p className="text-slate-500 text-sm mt-3">
                  Location: {report.location}
                </p>

                <p className="text-slate-500 text-sm mt-2">
                  Status: {report.status}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }



  if (currentPage === "create-report") {
    return (
      <CreateReport
        initialType={reportType}
        onBack={() => setCurrentPage("dashboard")}
        onSuccess={() => setCurrentPage("dashboard")}
      />
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} onRegister={() => setCurrentPage("register")} />;
  }


  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <SearchCheck size={23} />
          </div>
          <div>
            <h2>CampusFind</h2>
            <span>AI powered recovery</span>
          </div>
        </div>

        <div className="menu-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <a className="nav-item active">
            <LayoutDashboard size={19} />
            Dashboard
          </a>
          <a className="nav-item" onClick={() => setCurrentPage("browse-items")}>
            <Search size={19} />
            Browse Items
          </a>
          <a className="nav-item" onClick={() => {
            setReportType("lost");
            setCurrentPage("create-report");
          }}>
            <PlusCircle size={19} />
            Report an Item
          </a>
          <a className="nav-item"

            onClick={() => setCurrentPage("my-reports")}>
            <Package size={19} />
            My Reports
          </a>
          <a className="nav-item"
            onClick={() => setCurrentPage("my-claims")}>
            <ClipboardList size={19} />
            My Claims
          </a>
        </nav>

        {user?.role === "admin" && (
          <>
            <div className="menu-label admin-label">MANAGEMENT</div>

            <nav className="sidebar-nav">
              <button
                className="nav-item"
                onClick={() => setCurrentPage("admin-dashboard")}
              >
                <ShieldCheck size={19} />
                Admin Panel
              </button>

              <a className="nav-item">
                <Settings size={19} />
                Settings
              </a>
            </nav>
          </>
        )}

        <div className="sidebar-bottom">
          <div className="help-card">
            <Sparkles size={20} />
            <h4>AI Match Engine</h4>
            <p>Smart matching is active and scanning new reports.</p>
            <span className="online-status">● System operational</span>
          </div>

          <div className="profile">
            <div className="avatar">A</div>
            <div>
              <strong>{user?.full_name || "Student"}</strong>
              <span>Campus Member</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace /</span>
            <strong> Dashboard</strong>
          </div>

          <div className="topbar-right">
            <button className="icon-button">
              <Bell size={19} />
              <span className="notification-dot"></span>
            </button>
            <button
              onClick={handleLogout}
              className="font-semibold text-amber-50 hover:text-red-300 bg-slate-950 text-2xl p-3 rounded-2xl"
            >
              Logout
            </button>


            <div className="top-avatar">{user.full_name.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="welcome-section">
            <div>
              <p className="eyebrow">CAMPUS OVERVIEW</p>
              <h1>Good morning, {user?.full_name?.split(" ")[0] || "Student"} <span>👋</span></h1>
              <p className="subtitle">
                Here's what's happening with lost and found items on campus.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => {
                setReportType("lost");
                setCurrentPage("create-report");
              }}
            >
              <PlusCircle size={18} />
              Report an item
            </button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Reports</span>
                <div className="stat-icon purple">
                  <ClipboardList size={20} />
                </div>
              </div>
              <h2>{reports.length}</h2>
              <p><span className="positive">+12%</span> from last month</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Items Recovered</span>
                <div className="stat-icon green">
                  <ShieldCheck size={20} />
                </div>
              </div>
              <h2>186</h2>
              <p><span className="positive">+8.4%</span> from last month</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Active Reports</span>
                <div className="stat-icon orange">
                  <Package size={20} />
                </div>
              </div>
              <h2>
                {reports.filter((report) => report.status === "active").length}
              </h2>
              <p>Currently unresolved</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>AI Matches</span>
                <div className="stat-icon blue">
                  <Sparkles size={20} />
                </div>
              </div>
              <h2>19</h2>
              <p>Potential matches found</p>
            </div>
          </div>

          <div className="content-grid">
            <section className="panel reports-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Reports</h3>
                  <p>Latest items reported around campus</p>
                </div>
                <button className="text-button">
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="report-controls">
                <input
                  type="text"
                  placeholder="Search items, brands, or descriptions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                  value={reportFilter}
                  onChange={(e) => setReportFilter(e.target.value)}
                >
                  <option value="all">All Reports</option>
                  <option value="lost">Lost Items</option>
                  <option value="found">Found Items</option>
                </select>
              </div>

              <div className="reports-list ">
                {reportsLoading ? (
                  <p>Loading reports...</p>
                ) : filteredReports.length === 0 ? (
                  <p>No matching reports found.</p>
                ) : (
                  filteredReports.map((report) => (
                    <div
                      className="report-row cursor-pointer hover:bg-slate-800 transition-colors  hover:text-white "
                      key={report.id}
                      onClick={() => {
                        setSelectedReport(report);
                        setCurrentPage("report-details");
                      }}
                    >
                      <div className="item-icon">
                        <Package size={22} />
                      </div>

                      <div className="report-details">
                        <strong>{report.title}</strong>
                        <span>{report.category}</span>
                      </div>

                      <div className="report-location">
                        <span>
                          <MapPin size={14} /> {report.location}
                        </span>
                        <span>
                          <Clock size={14} />
                          {new Date(report.created_at).toLocaleString()}
                        </span>
                      </div>

                      <span className={`status ${report.report_type.toLowerCase()}`}>
                        {report.report_type}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="panel ai-panel">
              <div className="ai-heading">
                <div className="ai-icon">
                  <Sparkles size={21} />
                </div>
                <div>
                  <h3>AI Match Suggestions</h3>
                  <p>Intelligent item matching</p>
                </div>
              </div>


              {matchesLoading ? (
                <div className="match-card">
                  <p>Scanning reports for possible matches...</p>
                </div>
              ) : aiMatches.length === 0 ? (
                <div className="match-card">
                  <div className="match-score">No matches yet</div>
                  <h4>No potential matches found</h4>
                  <p>
                    When a Lost and Found report has similar details,
                    CampusFind AI will display suggestions here.
                  </p>
                </div>
              ) : (
                aiMatches.slice(0, 3).map((match, index) => (
                  <div className="match-card" key={index}>
                    <div className="match-score">
                      {match.similarity_score}% Similarity
                    </div>

                    <h4>{match.lost_report.title}</h4>
                    <p>
                      Possible found item: {match.found_report.title}
                    </p>

                    <div className="match-divider"></div>

                    {match.matched_factors.map((factor) => (
                      <span className="match-reason" key={factor}>
                        <Sparkles size={14} />
                        {factor.charAt(0).toUpperCase() + factor.slice(1)} matched
                      </span>
                    ))}

                    <button
                      className="match-button"
                      onClick={() => {
                        setSelectedReport(match.found_report);
                        setCurrentPage("report-details");
                      }}
                    >
                      Review Match
                    </button>
                  </div>
                ))
              )}


              <p className="ai-disclaimer">
                Suggestions are generated from item details and require
                verification before recovery.
              </p>
            </section>
          </div>

          <section className="quick-actions">
            <h3>Quick Actions</h3>
            <div className="actions-grid">
              <button className="action-card" onClick={() => setCurrentPage("browse-items")}>
                <div className="action-icon purple">
                  <Search size={21} />
                </div>
                <strong>Find an Item</strong>
                <span>Search reported items</span>
                <ArrowUpRight size={17} className="action-arrow" />
              </button>

              <button className="action-card" onClick={() => {
                setReportType("lost");
                setCurrentPage("create-report");
              }}>
                <div className="action-icon green">
                  <PlusCircle size={21} />
                </div>
                <strong>Report Lost Item</strong>
                <span>Tell us what you lost</span>
                <ArrowUpRight size={17} className="action-arrow" />
              </button>

              <button className="action-card" onClick={() => {
                setReportType("found");
                setCurrentPage("create-report");
              }}>
                <div className="action-icon orange">
                  <Package size={21} />
                </div>
                <strong>Report Found Item</strong>
                <span>Help someone recover it</span>
                <ArrowUpRight size={17} className="action-arrow" />
              </button>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

export default App;
