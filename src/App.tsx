import React, { useState, useEffect } from "react";
import {
  Wrench,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Search,
  Plus,
  Trash2,
  FileCheck,
  AlertCircle,
  Clock,
  CheckCircle2,
  Loader2,
  Camera,
  MessageSquare,
  Sparkles,
  MapPin,
  Calendar,
  X,
  UserCheck,
  ArrowLeft,
  Briefcase,
  HelpCircle,
  Inbox
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User, Complaint, Notification } from "./types";
import StudentLayout from "./components/StudentLayout";
import AdminLayout from "./components/AdminLayout";

export default function App() {
  // Global States
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("sc-token"));
  const [currentPage, setCurrentPage] = useState<string>("landing");
  
  // App Domain Data States
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [categories, setCategories] = useState<string[]>([
    "Electrical",
    "Plumbing",
    "Cleanliness",
    "Internet",
    "Furniture",
    "Others"
  ]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeComplaint, setActiveComplaint] = useState<Complaint | null>(null);

  // Authentication State
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authRole, setAuthRole] = useState<"student" | "admin">("student");

  // Filter States
  const [adminStatusFilter, setAdminStatusFilter] = useState<string>("All");
  const [adminCategoryFilter, setAdminCategoryFilter] = useState<string>("All");
  const [studentSearchTerm, setStudentSearchTerm] = useState("");
  const [adminSearchTerm, setAdminSearchTerm] = useState("");

  // Submission Form State
  const [submitTitle, setSubmitTitle] = useState("");
  const [submitCategory, setSubmitCategory] = useState("");
  const [submitLocation, setSubmitLocation] = useState("");
  const [submitDescription, setSubmitDescription] = useState("");
  const [uploadedBase64, setUploadedBase64] = useState<string>("");

  // Resolving Form State (Admin Action)
  const [adminTargetStatus, setAdminTargetStatus] = useState<"Pending" | "In Progress" | "Resolved">("In Progress");
  const [adminRemarks, setAdminRemarks] = useState("");

  // Global helper states
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Category Management Form State (Admin)
  const [newCategoryName, setNewCategoryName] = useState("");

  // Sync Logged In State from token
  useEffect(() => {
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        setUser(decoded as User);
        if (decoded.role === "admin") {
          setCurrentPage("admin-dashboard");
        } else {
          setCurrentPage("student-dashboard");
        }
      } catch (err) {
        // Stale token, flush
        localStorage.removeItem("sc-token");
        setToken(null);
        setUser(null);
        setCurrentPage("landing");
      }
    } else {
      setUser(null);
      if (currentPage !== "login" && currentPage !== "register" && currentPage !== "admin-login") {
        setCurrentPage("landing");
      }
    }
  }, [token]);

  // Fetch Complaints, Categories, Notifications
  useEffect(() => {
    if (!token) return;

    const fetchAllData = async () => {
      try {
        // Fetch Categories
        const catRes = await fetch("/api/categories");
        if (catRes.ok) {
          const catData = await catRes.json();
          setCategories(catData);
        }

        // Fetch Complaints
        const complaintsRes = await fetch("/api/complaints", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (complaintsRes.ok) {
          const compData = await complaintsRes.json();
          setComplaints(compData);
        }

        // Fetch Notifications (if student)
        if (user && user.role === "student") {
          const notesRes = await fetch("/api/notifications", {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (notesRes.ok) {
            const notesData = await notesRes.json();
            setNotifications(notesData);
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchAllData();
  }, [token, reloadTrigger, currentPage]);

  // Authentication Handlers
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!authEmail || !authPassword || !authName) {
      setErrorMsg("Please fill out all required validation areas.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: authName,
          email: authEmail,
          password: authPassword,
          role: authRole
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to create account.");
      } else {
        localStorage.setItem("sc-token", data.token);
        setToken(data.token);
        // Clear forms
        setAuthName("");
        setAuthEmail("");
        setAuthPassword("");
      }
    } catch (err) {
      setErrorMsg("Network disruption. Please try compiling again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent, isForAdmin = false) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!authEmail || !authPassword) {
      setErrorMsg("Email and password fields are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid user credentials.");
      } else {
        // Enforce role consistency
        if (isForAdmin && data.user.role !== "admin") {
          setErrorMsg("Access Denied. Current user credentials do not reflect Admin privileges.");
          return;
        }

        localStorage.setItem("sc-token", data.token);
        setToken(data.token);
        setAuthEmail("");
        setAuthPassword("");
      }
    } catch (err) {
      setErrorMsg("Network error during validation. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("sc-token");
    setToken(null);
    setUser(null);
    setComplaints([]);
    setNotifications([]);
    setCurrentPage("landing");
  };

  // Submit Complaint Handler
  const handleSubmitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!submitTitle || !submitCategory || !submitLocation || !submitDescription) {
      setErrorMsg("Title, category, location, and description are required.");
      return;
    }

    setLoading(true);

    // Stock fallback images based on selected category to keep UI highly beautiful
    let finalImageUrl = uploadedBase64;
    if (!finalImageUrl) {
      const stockImages: Record<string, string> = {
        Electrical: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=600&q=80",
        Plumbing: "https://images.unsplash.com/photo-1542013936693-8848e574047a?auto=format&fit=crop&w=600&q=80",
        Cleanliness: "https://images.unsplash.com/photo-1613521141703-c1222d7e04f1?auto=format&fit=crop&w=600&q=80",
        Internet: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80",
        Furniture: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80",
        Others: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80"
      };
      finalImageUrl = stockImages[submitCategory] || stockImages["Others"];
    }

    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: submitTitle,
          category: submitCategory,
          location: submitLocation,
          description: submitDescription,
          imageUrl: finalImageUrl
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to log complaint.");
      } else {
        setSuccessMsg(`Complaint logged successfully under ID: #${data.id}`);
        // Reset inputs
        setSubmitTitle("");
        setSubmitCategory("");
        setSubmitLocation("");
        setSubmitDescription("");
        setUploadedBase64("");
        setReloadTrigger((prev) => prev + 1);

        // Redirect to History
        setTimeout(() => {
          setSuccessMsg("");
          setCurrentPage("my-complaints");
        }, 2000);
      }
    } catch (err) {
      setErrorMsg("Connection failure while saving complaint.");
    } finally {
      setLoading(false);
    }
  };

  // Image upload base64 parser
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size limit exceeded. Choose a photo smaller than 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Admin Update Status & Remarks Handler
  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeComplaint) return;

    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const res = await fetch(`/api/complaints/${activeComplaint.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          status: adminTargetStatus,
          remarks: adminRemarks
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update state.");
      } else {
        setSuccessMsg("Grievance state keys adjusted successfully.");
        setActiveComplaint(data);
        setAdminRemarks("");
        setReloadTrigger((prev) => prev + 1);
        setTimeout(() => setSuccessMsg(""), 2500);
      }
    } catch (err) {
      setErrorMsg("Network failure adjusting status.");
    } finally {
      setLoading(false);
    }
  };

  // Mark all notifications read
  const handleMarkAllRead = async () => {
    if (!token) return;
    try {
      await fetch("/api/notifications/read", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error("Failed marking read:", err);
    }
  };

  // Admin Add Custom Category Handler
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ category: newCategoryName.trim() })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Category registration aborted.");
      } else {
        setCategories(data.categories);
        setNewCategoryName("");
        setSuccessMsg("New complaint category active.");
        setTimeout(() => setSuccessMsg(""), 2000);
      }
    } catch (err) {
      setErrorMsg("Network exception registering category.");
    }
  };

  const handleDeleteCategory = async (category: string) => {
    if (!confirm(`Are you sure you want to delete category '${category}'?`)) return;

    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch("/api/categories", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ category })
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to remove category.");
      } else {
        setCategories(data.categories);
        setSuccessMsg("Category deregistered.");
        setTimeout(() => setSuccessMsg(""), 2000);
      }
    } catch (err) {
      setErrorMsg("Network error.");
    }
  };

  return (
    <div className="font-sans min-h-screen bg-background text-on-surface antialiased selection:bg-primary-container selection:text-white">
      
      {/* ----------------- LANDING PAGE VIEW ----------------- */}
      {currentPage === "landing" && (
        <div className="min-h-screen bg-background flex flex-col justify-between">
          {/* Header */}
          <header className="sticky top-0 left-0 w-full z-50 flex justify-between items-center px-4 md:px-10 h-16 bg-surface-container-lowest border-b border-outline-variant shadow-sm">
            <span className="text-headline-md font-bold text-primary tracking-tight font-sans">SmartCampus</span>
            <div className="flex gap-4">
              <button
                onClick={() => setCurrentPage("login")}
                className="px-4 py-2 border border-outline-variant hover:bg-surface-container text-body-sm font-bold rounded-lg transition-all"
                id="landing-login-trigger"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setAuthRole("student");
                  setCurrentPage("register");
                }}
                className="px-4 py-2 bg-primary hover:bg-primary-container text-white text-body-sm font-bold rounded-lg shadow-sm transition-all"
                id="landing-register-trigger"
              >
                Register
              </button>
            </div>
          </header>

          {/* Hero Section */}
          <main className="flex-1 max-w-7xl mx-auto px-4 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-secondary-container text-on-secondary-container rounded-full font-mono text-[11px] font-bold">
                🛡️ CAMPUS COMPLAINT HUB
              </span>
              <h1 className="font-sans text-[42px] md:text-[56px] leading-[1.1] font-extrabold text-on-surface tracking-tight">
                Resolve Campus <span className="text-primary">Issues Faster.</span>
              </h1>
              <p className="text-body-lg text-on-surface-variant leading-relaxed max-w-lg font-sans">
                The unified digital bridge between students and campus operations. Log maintenance tickets, attach proof, and track real-time technician schedules until it's fixed.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={() => setCurrentPage("login")}
                  className="px-8 py-3.5 bg-primary hover:bg-primary-container text-white font-sans text-body-sm font-bold rounded-xl shadow-lg hover:shadow-primary/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 outline-none group"
                >
                  Student Access
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => {
                    setAuthRole("student");
                    setCurrentPage("register");
                  }}
                  className="px-8 py-3.5 bg-surface-container-lowest border border-outline text-on-surface hover:bg-surface-container-high font-sans text-body-sm font-bold rounded-xl transition-all outline-none"
                >
                  Join Directory
                </button>
              </div>

              {/* High precision stats row */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-outline-variant max-w-md">
                <div>
                  <p className="text-headline-md font-sans font-extrabold text-primary">2.4k+</p>
                  <p className="text-[10px] text-outline uppercase font-mono font-bold tracking-wider">REPORTS SOLVED</p>
                </div>
                <div>
                  <p className="text-headline-md font-sans font-extrabold text-primary">24h</p>
                  <p className="text-[10px] text-outline uppercase font-mono font-bold tracking-wider">AVG RESPONSE</p>
                </div>
                <div>
                  <p className="text-headline-md font-sans font-extrabold text-primary">98%</p>
                  <p className="text-[10px] text-outline uppercase font-mono font-bold tracking-wider">SATISFACTION</p>
                </div>
              </div>
            </div>

            {/* High visual presentation side banner */}
            <div className="relative">
              <div className="absolute inset-0 bg-primary/5 rounded-3xl blur-2xl z-0"></div>
              <div className="relative z-10 overflow-hidden rounded-2xl border-4 border-surface-container-lowest shadow-2xl">
                <img
                  className="w-full object-cover aspect-[4/3] md:aspect-[16/10]"
                  src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1000&q=80"
                  alt="Modern university block glass exterior at golden hour"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-surface-container-lowest/90 backdrop-blur p-4 rounded-xl shadow-md border border-outline-variant">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-container text-white rounded-lg">
                      <Sparkles className="w-5.5 h-5.5" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-on-surface">Active Network Feed</p>
                      <p className="text-[11px] text-on-surface-variant font-mono">Completed Library ventilation overhaul successfully • Fixed today</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>

          {/* Three-step accountability process instructions */}
          <section className="bg-surface-container-low py-16 border-t border-b border-outline-variant">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <h2 className="text-headline-lg font-bold font-sans text-on-surface">Streamlining Accountability</h2>
              <p className="text-body-md text-on-surface-variant mt-2 max-w-xl mx-auto">
                A simple, systematic procedure designed to close the gap between reporting an issue and verifying its resolution.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 text-left">
                <div className="p-6 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-pink-100 dark:bg-pink-900/30 text-rose-600 flex items-center justify-center font-bold text-lg mb-4">1</div>
                  <h3 className="text-body-md font-bold text-on-surface">Submit Details</h3>
                  <p className="text-body-sm text-on-surface-variant mt-2">
                    Specify the location, category, description, and optionally upload a snapshot. Our system logs it securely with metadata keys.
                  </p>
                </div>
                <div className="p-6 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center font-bold text-lg mb-4">2</div>
                  <h3 className="text-body-md font-bold text-on-surface">Monitor Transition</h3>
                  <p className="text-body-sm text-on-surface-variant mt-2">
                    Observe as administrative coordinators update status from Pending to In Progress, providing assigned inspector remarks.
                  </p>
                </div>
                <div className="p-6 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center font-bold text-lg mb-4">3</div>
                  <h3 className="text-body-md font-bold text-on-surface">Verify Resolution</h3>
                  <p className="text-body-sm text-on-surface-variant mt-2">
                    Get in-app status alerts instantly when resolved. Confirm completion or reopen files if criteria keys have not been met.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* CTA Footer with links */}
          <footer className="w-full bg-surface-container border-t border-outline-variant py-8 px-4 md:px-10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-on-surface-variant/80 font-sans">
            <div className="text-center md:text-left">
              <span className="font-bold text-primary select-none text-body-sm tracking-tight mr-2">SmartCampus</span>
              <span>© 2026 Admin Block Operations console.</span>
            </div>
            <div className="flex gap-6 items-center flex-wrap justify-center">
              <a href="#" className="hover:underline">University Website</a>
              <a href="#" className="hover:underline">Campus Security</a>
              <button
                onClick={() => setCurrentPage("admin-login")}
                className="text-primary font-bold hover:underline flex items-center gap-1"
                id="landing-admin-portal-trigger"
              >
                🔐 Administrator Sign In
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* ----------------- REGISTER PAGE VIEW ----------------- */}
      {currentPage === "register" && (
        <div className="min-h-screen bg-surface-container-low flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant shadow-xl rounded-2xl p-6 md:p-8">
            <button
              onClick={() => setCurrentPage("landing")}
              className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary hover:underline text-xs font-bold mb-6"
              id="back-to-landing-register"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Overview
            </button>

            <div className="text-center mb-6">
              <h2 className="text-headline-lg font-extrabold font-sans text-on-surface leading-tight">Create SmartCampus ID</h2>
              <p className="text-body-sm text-on-surface-variant mt-1.5">Join the network to track issues transparently.</p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-error-container text-on-error-container border border-rose-300 rounded-lg flex items-start gap-2 text-xs">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jane Doe"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">University Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@smartcampus.edu"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Secret Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Access Role Profile</label>
                <select
                  value={authRole}
                  onChange={(e) => setAuthRole(e.target.value as "student" | "admin")}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="student">Student Account</option>
                  <option value="admin">Administrator (Governance Access)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-primary-container text-white font-sans text-body-sm font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Registration"}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-outline-variant text-center text-xs text-on-surface-variant">
              <span>Already registered? </span>
              <button
                onClick={() => setCurrentPage("login")}
                className="text-primary font-bold hover:underline"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- LOGIN PAGE VIEW ----------------- */}
      {currentPage === "login" && (
        <div className="min-h-screen bg-surface-container-low flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-lowest border border-outline-variant shadow-xl rounded-2xl p-6 md:p-8">
            <button
              onClick={() => setCurrentPage("landing")}
              className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary hover:underline text-xs font-bold mb-6"
              id="back-to-landing-login"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Overview
            </button>

            <div className="text-center mb-6">
              <h2 className="text-headline-lg font-extrabold font-sans text-on-surface leading-tight">Student Login</h2>
              <p className="text-body-sm text-on-surface-variant mt-1.5">Sign in to your dashboard to organize and submit tickets.</p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-error-container text-on-error-container border border-rose-300 rounded-lg flex items-start gap-2 text-xs">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => handleLogin(e, false)} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">University Email</label>
                <input
                  type="email"
                  required
                  placeholder="name@smartcampus.edu"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                  id="student-login-email"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Secret Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                  id="student-login-password"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-on-surface-variant font-medium">Demo Details: student@campus.edu / password123</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-primary-container text-white font-sans text-body-sm font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                id="student-login-submit"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Access Dashboard"}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-outline-variant text-center text-xs text-on-surface-variant">
              <span>Need a SmartCampus ID? </span>
              <button
                onClick={() => {
                  setAuthRole("student");
                  setCurrentPage("register");
                }}
                className="text-primary font-bold hover:underline"
              >
                Register Here
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- ADMIN LOGIN VIEW ----------------- */}
      {currentPage === "admin-login" && (
        <div className="min-h-screen bg-inverse-surface flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface-container-lowest border border-outline shadow-2xl rounded-2xl p-6 md:p-8">
            <button
              onClick={() => setCurrentPage("landing")}
              className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary hover:underline text-xs font-bold mb-6"
              id="back-to-landing-admin-login"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Overview
            </button>

            <div className="text-center mb-6">
              <span className="px-3 py-1 bg-rose-500/10 text-rose-500 rounded-full font-mono text-[9px] font-bold tracking-wider uppercase mb-2 inline-block">
                Secure Terminal
              </span>
              <h2 className="text-headline-lg font-extrabold font-sans text-on-surface leading-tight">Admin Portal</h2>
              <p className="text-body-sm text-on-surface-variant mt-1.5">Coordinator access control interface.</p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-error-container text-on-error-container border border-rose-300 rounded-lg flex items-start gap-2 text-xs">
                <AlertCircle className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={(e) => handleLogin(e, true)} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Administrator Email</label>
                <input
                  type="email"
                  required
                  placeholder="admin@campus.edu"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                  id="admin-login-email"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Secret Master Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary"
                  id="admin-login-password"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-on-surface-variant font-medium">Credential: admin@campus.edu / password123</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-primary-container text-white font-sans text-body-sm font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                id="admin-login-submit"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Authenticate Coordinator"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- AUTH WRAPPER INTEGRATION SECTION ----------------- */}
      {user && (
        <>
          {/* STUDENT DESKTOP & MOBILE EXPERIENCE WORKSPACE */}
          {user.role === "student" && (
            <StudentLayout
              user={user}
              onLogout={handleLogout}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              notifications={notifications}
              onMarkAllAsRead={handleMarkAllRead}
            >
              
              {/* STUDENT DASHBOARD SCREEN */}
              {currentPage === "student-dashboard" && (
                <div className="space-y-6">
                  {/* Greeting Box */}
                  <div className="bg-primary-container text-white p-6 md:p-8 rounded-2xl relative overflow-hidden flex flex-col justify-center shadow-lg">
                    <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 z-0"></div>
                    <span className="text-xs uppercase font-mono font-bold tracking-widest z-10 select-none text-white/80">SMARTCAMPUS ACTIVE SESSION</span>
                    <h2 className="text-display font-extrabold z-10 tracking-tight mt-2">Welcome back, {user.name}!</h2>
                    <p className="text-body-md text-white/90 max-w-xl mt-2 leading-relaxed z-10">
                      View details, file maintenance tickets, and check status parameters instantly. There are currently {complaints.filter(c => c.status !== "Resolved").length} open reports waiting for administrative dispatch.
                    </p>
                    <div className="flex gap-4 mt-6 z-10">
                      <button
                        onClick={() => setCurrentPage("submit-complaint")}
                        className="px-5 py-2.5 bg-white hover:bg-white/90 text-primary text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-md active:scale-95 transition-all outline-none"
                      >
                        <Plus className="w-4 h-4 text-primary" />
                        Log New Complaint
                      </button>
                      <button
                        onClick={() => setCurrentPage("my-complaints")}
                        className="px-5 py-2.5 bg-transparent border border-white/30 hover:bg-white/10 text-white text-xs font-bold rounded-lg transition-all"
                      >
                        History Directory
                      </button>
                    </div>
                  </div>

                  {/* Summary Parameter Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div onClick={() => setCurrentPage("my-complaints")} className="bg-surface-container-lowest border border-outline-variant/60 p-5 rounded-xl flex items-center gap-4 hover:shadow-md transition-shadow duration-200 cursor-pointer">
                      <div className="w-12 h-12 bg-surface-container-high text-on-surface-variant rounded-full flex items-center justify-center">
                        <Inbox className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-on-surface-variant/70">Total Submitted</p>
                        <p className="text-headline-lg font-extrabold font-sans mt-0.5 text-on-surface">{complaints.length}</p>
                      </div>
                    </div>

                    <div onClick={() => setCurrentPage("my-complaints")} className="bg-surface-container-lowest border border-outline-variant/60 p-5 rounded-xl flex items-center gap-4 hover:shadow-md transition-shadow duration-200 cursor-pointer">
                      <div className="w-12 h-12 bg-amber-500/10 text-amber-600 rounded-full flex items-center justify-center">
                        <Clock className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-on-surface-variant/70">Pending / Active</p>
                        <p className="text-headline-lg font-extrabold font-sans mt-0.5 text-on-surface">
                          {complaints.filter(c => c.status !== "Resolved").length}
                        </p>
                      </div>
                    </div>

                    <div onClick={() => setCurrentPage("my-complaints")} className="bg-surface-container-lowest border border-outline-variant/60 p-5 rounded-xl flex items-center gap-4 hover:shadow-md transition-shadow duration-200 cursor-pointer">
                      <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-full flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-on-surface-variant/70">Resolved Fixed</p>
                        <p className="text-headline-lg font-extrabold font-sans mt-0.5 text-on-surface">
                          {complaints.filter(c => c.status === "Resolved").length}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Splits view: Recent Activity on left, Shortcuts & Security Contact on right */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Recent Activity lists */}
                    <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant p-5 rounded-xl space-y-4">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="font-sans font-extrabold text-headline-sm text-on-surface">Your Recent Activity</h3>
                        <button onClick={() => setCurrentPage("my-complaints")} className="text-xs text-primary font-bold hover:underline">View All History</button>
                      </div>

                      {complaints.length === 0 ? (
                        <div className="p-10 text-center text-on-surface-variant border border-dashed border-outline-variant/60 rounded-xl bg-surface-container-low">
                          <Inbox className="w-8 h-8 mx-auto text-outline stroke-[1.5] mb-2" />
                          <p className="text-body-sm font-medium">You haven't filed any complaints yet</p>
                          <p className="text-xs text-on-surface-variant/70 mt-1">Submit tickets to monitor security, facilities, or repairs.</p>
                          <button
                            onClick={() => setCurrentPage("submit-complaint")}
                            className="text-xs font-bold text-primary hover:underline mt-4 bg-primary/10 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
                          >
                            <Plus className="w-4.5 h-4.5" /> Submit First Grievance
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {complaints.slice(0, 3).map((item) => (
                            <div
                              key={item.id}
                              onClick={() => {
                                setActiveComplaint(item);
                                setCurrentPage("complaint-details");
                              }}
                              className="p-4 rounded-xl border border-outline-variant/50 hover:bg-surface-container-low transition-all duration-200 cursor-pointer flex gap-4 text-left group"
                            >
                              <div className="mt-1">
                                <span className={`p-2 rounded-lg inline-flex ${
                                  item.status === "Resolved"
                                    ? "bg-emerald-500/10 text-emerald-600"
                                    : item.status === "In Progress"
                                    ? "bg-primary/10 text-primary"
                                    : "bg-amber-500/10 text-amber-600"
                                }`}>
                                  {item.status === "Resolved" ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center gap-2">
                                  <h4 className="font-sans font-bold text-body-sm text-on-surface group-hover:text-primary transition-colors truncate">
                                    {item.title}
                                  </h4>
                                  <span className={`px-2 py-0.5 rounded-full font-sans font-bold text-[10px] uppercase ${
                                    item.status === "Resolved"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : item.status === "In Progress"
                                      ? "bg-blue-100 text-blue-800"
                                      : "bg-amber-100 text-amber-800"
                                  }`}>
                                    {item.status}
                                  </span>
                                </div>
                                <p className="text-xs text-on-surface-variant truncate mt-1">
                                  {item.description}
                                </p>
                                <div className="flex flex-wrap items-center gap-4 text-[10px] text-outline font-mono mt-3">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                                    {item.location}
                                  </span>
                                  <span>•</span>
                                  <span>Ticket #{item.id}</span>
                                  <span>•</span>
                                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Shortcuts Block */}
                    <div className="space-y-6">
                      <div className="bg-inverse-surface text-[#f3f4f6] rounded-xl p-6 relative overflow-hidden">
                        <h4 className="font-sans font-extrabold text-body-md mb-2">Need Direct Help?</h4>
                        <p className="text-xs text-surface-variant/80 leading-relaxed mb-4">
                          If there is a structural safety emergency (fire hazard, loose gas lines, lab fumes, active leak), contact General Secops.
                        </p>
                        <a
                          href="tel:911"
                          onClick={() => alert("Simulating phone call: Connecting to Campus Secops central dispatch block...")}
                          className="w-full bg-error text-white font-sans text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-center gap-1.5 hover:bg-rose-700 transition-colors cursor-pointer outline-none"
                        >
                          ☎️ Call Secops Hotline (911)
                        </a>
                      </div>

                      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
                        <h4 className="font-sans font-extrabold text-body-sm text-on-surface mb-3">Campus Shortcuts</h4>
                        <div className="space-y-2.5">
                          {[
                            { name: "Academic Calendar", desc: "Access terms & test schedules" },
                            { name: "Student Handbook", desc: "Conduct rules & building indices" },
                            { name: "Physical Campus Navigation", desc: "Detailed department vectors" },
                          ].map((shortcut, i) => (
                            <a
                              key={i}
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                alert(`Opening ${shortcut.name}: Integrated PDF document or offline page mock.`);
                              }}
                              className="flex items-center justify-between p-2.5 hover:bg-surface-container-low rounded-lg transition-colors group text-left"
                            >
                              <div>
                                <p className="text-xs font-bold text-on-surface group-hover:text-primary transition-colors">{shortcut.name}</p>
                                <p className="text-[10px] text-on-surface-variant/70 font-sans mt-0.5">{shortcut.desc}</p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-outline group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STUDENT FILE COMPLAINT SCREEN */}
              {currentPage === "submit-complaint" && (
                <div className="space-y-6">
                  {/* Breadcrumb Header */}
                  <div className="text-left">
                    <nav className="flex items-center text-[10px] text-on-surface-variant/70 font-mono space-x-1.5 uppercase tracking-wider mb-2">
                      <span onClick={() => setCurrentPage("student-dashboard")} className="hover:text-primary cursor-pointer">Dashboard</span>
                      <span>/</span>
                      <span className="text-on-surface font-bold">New Grievance</span>
                    </nav>
                    <h2 className="text-headline-lg font-extrabold font-sans text-on-surface">Submit a Complaint</h2>
                    <p className="text-xs text-on-surface-variant mt-1.5">Record incident coordinates systematically so administrators can dispatch maintenance crews.</p>
                  </div>

                  {errorMsg && (
                    <div className="p-3.5 bg-error-container text-on-error-container border border-rose-300 rounded-xl flex items-start gap-2 text-xs">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div className="p-3.5 bg-emerald-500/10 text-emerald-600 border border-emerald-300 rounded-xl flex items-start gap-2 text-xs">
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Complaint Submission Form */}
                    <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 md:p-6 shadow-sm">
                      <form onSubmit={handleSubmitComplaint} className="space-y-5 text-left">
                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1.5">Complaint Title</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Broken ceiling ventilation in Room 402B"
                            value={submitTitle}
                            onChange={(e) => setSubmitTitle(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
                            id="submit-ticket-title"
                          />
                          <p className="text-[10px] text-on-surface-variant/70 mt-1 font-mono italic">Specify clear parameters (Minimum 10 characters).</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-xs font-bold text-on-surface mb-1.5">Grievance Category</label>
                            <select
                              required
                              value={submitCategory}
                              onChange={(e) => setSubmitCategory(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest"
                              id="submit-ticket-category"
                            >
                              <option value="">Select Category...</option>
                              {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-on-surface mb-1.5">Incident Location</label>
                            <select
                              required
                              value={submitLocation}
                              onChange={(e) => setSubmitLocation(e.target.value)}
                              className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest"
                              id="submit-ticket-location"
                            >
                              <option value="">Select Location...</option>
                              <option value="Classroom">Classroom</option>
                              <option value="Lab">Lab/Workshop</option>
                              <option value="Library">Central Library</option>
                              <option value="Hostel">Hostel Complex</option>
                              <option value="Campus Area">Common Campus Area</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1.5">Comprehensive Description</label>
                          <textarea
                            required
                            placeholder="Provide details of the failure (such as water flowing, electrical safety issues, specific furniture indices, timestamp etc.)"
                            value={submitDescription}
                            onChange={(e) => setSubmitDescription(e.target.value)}
                            rows={5}
                            className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all resize-none"
                            id="submit-ticket-description"
                          />
                        </div>

                        {/* Drag and Drop Upload */}
                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1.5">Supporting Image Attachment (Optional)</label>
                          <div
                            onClick={() => document.getElementById("hidden-file-input")?.click()}
                            className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center bg-surface-container-low hover:bg-surface-container-high transition-all cursor-pointer group"
                            id="submit-ticket-upload-zone"
                          >
                            <Camera className="w-8 h-8 text-primary group-hover:scale-105 transition-transform mb-2 stroke-[1.5]" />
                            <p className="text-xs font-semibold text-on-surface select-none">Click to browse attachment snapshot</p>
                            <p className="text-[10px] text-outline mt-1 font-mono">PNG, JPG, or JPEG (Max 5MB limit)</p>
                            <input
                              type="file"
                              id="hidden-file-input"
                              accept="image/*"
                              onChange={handleImageChange}
                              className="hidden"
                            />
                          </div>

                          {uploadedBase64 && (
                            <div className="mt-4 flex items-center gap-3 bg-surface-container p-2.5 rounded-lg border border-outline-variant">
                              <img
                                src={uploadedBase64}
                                alt="Local parsed thumbnail"
                                className="w-12 h-12 object-cover rounded border border-outline"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-on-surface truncate">Custom photo detected</p>
                                <p className="text-[10px] text-outline font-mono">Image attached successfully</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setUploadedBase64("")}
                                className="p-1.5 hover:bg-surface-container-high hover:text-error text-outline rounded transition-all"
                                aria-label="Remove photo"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Submission Form Controls */}
                        <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 border-t border-outline-variant/50">
                          <button
                            type="submit"
                            disabled={loading}
                            className="w-full sm:w-auto px-8 py-3 bg-primary hover:bg-primary-container text-white font-sans text-body-sm font-bold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 outline-none"
                            id="submit-ticket-form-submit"
                          >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Log Grievance"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCurrentPage("student-dashboard")}
                            className="w-full sm:w-auto px-8 py-3 bg-transparent border border-outline-variant text-on-surface hover:bg-surface-container-high font-sans text-body-sm font-bold rounded-xl transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>

                    {/* Guidelines & Safety Area */}
                    <div className="lg:col-span-4 space-y-6">
                      <div className="bg-secondary-container text-on-secondary-container p-5 rounded-xl text-left">
                        <div className="flex items-center gap-2 mb-3 text-on-secondary-container font-bold">
                          <Sparkles className="w-5 h-5" />
                          <h4 className="font-sans text-body-sm">Logger Checklist</h4>
                        </div>
                        <ul className="space-y-3 text-xs leading-relaxed">
                          <li className="flex items-start gap-2">
                            <span>✅</span>
                            <span><strong>Location Specifics:</strong> Mention room tags, lab desks, or nearby pillars to aid our dispatch teams.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span>✅</span>
                            <span><strong>Stock Support:</strong> If you don't upload a picture, we automatically generate high-res category illustrations for catalog indexing.</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <span>✅</span>
                            <span><strong>Continuous Alerts:</strong> You will get push notification bells when our admin updates parameters.</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STUDENT TICKET HISTORY DIRECTORY SCREEN */}
              {currentPage === "my-complaints" && (
                <div className="space-y-6">
                  {/* Formatted Header list */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-left">
                    <div>
                      <nav className="flex items-center text-[10px] text-on-surface-variant/70 font-mono space-x-1.5 uppercase tracking-wider mb-2">
                        <span onClick={() => setCurrentPage("student-dashboard")} className="hover:text-primary cursor-pointer">Dashboard</span>
                        <span>/</span>
                        <span className="text-on-surface font-bold">My History</span>
                      </nav>
                      <h2 className="text-headline-lg font-sans font-extrabold text-on-surface">Complaint Logs History</h2>
                      <p className="text-xs text-on-surface-variant mt-1">Check administrative timelines, state changes, and responses logged on your custom tickets.</p>
                    </div>
                  </div>

                  {/* Filter Area search bar */}
                  <div className="flex flex-col sm:flex-row gap-4 items-center bg-surface-container-lowest border border-outline-variant p-4 rounded-xl">
                    <div className="relative flex-1 w-full">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline">
                        <Search className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        placeholder="Search logs by keyword..."
                        value={studentSearchTerm}
                        onChange={(e) => setStudentSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
                        id="student-history-search-input"
                      />
                    </div>
                  </div>

                  {/* Complaint list cards */}
                  {complaints.length === 0 ? (
                    <div className="p-16 text-center text-on-surface-variant border border-dashed border-outline-variant/60 rounded-xl bg-surface-container-lowest">
                      <Inbox className="w-12 h-12 mx-auto text-outline stroke-[1.2] mb-3" />
                      <h4 className="font-sans font-bold text-body-md text-on-surface">No logs matching criteria</h4>
                      <p className="text-xs text-on-surface-variant mt-1.5">You haven't posted any issues yet. Submit new incidents to populate.</p>
                      <button
                        onClick={() => setCurrentPage("submit-complaint")}
                        className="mt-4 px-6 py-2.5 bg-primary text-white text-xs font-bold rounded-lg shadow-md hover:bg-primary-container"
                      >
                        Submit Ticket
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {complaints
                        .filter((c) =>
                          c.title.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                          c.description.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                          c.id.toLowerCase().includes(studentSearchTerm.toLowerCase())
                        )
                        .map((item) => (
                          <div
                            key={item.id}
                            onClick={() => {
                              setActiveComplaint(item);
                              setCurrentPage("complaint-details");
                            }}
                            className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:scale-[1.01] text-left"
                          >
                            <div className="relative aspect-[16/10] bg-surface-container overflow-hidden">
                              <img
                                src={item.imageUrl}
                                alt="Incident visual overview"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute top-3 right-3">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-sans font-bold uppercase shadow-sm ${
                                  item.status === "Resolved"
                                    ? "bg-emerald-500 text-white"
                                    : item.status === "In Progress"
                                    ? "bg-primary text-white"
                                    : "bg-amber-500 text-white"
                                }`}>
                                  {item.status}
                                </span>
                              </div>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between">
                              <div>
                                <span className="font-mono text-[9px] font-bold text-outline tracking-widest block uppercase mb-1">
                                  {item.category}
                                </span>
                                <h3 className="font-sans font-bold text-body-md text-on-surface group-hover:text-primary transition-colors line-clamp-1">
                                  {item.title}
                                </h3>
                                <p className="text-xs text-on-surface-variant line-clamp-2 mt-1.5 leading-relaxed">
                                  {item.description}
                                </p>
                              </div>

                              <div className="mt-4 pt-3 border-t border-outline-variant/65 flex items-center justify-between font-sans text-[10px] text-outline font-mono">
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                                  {item.location}
                                </span>
                                <span>Ticket #{item.id}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {/* STUDENT COMPLAINT DETAILS PAGE SCREEN */}
              {currentPage === "complaint-details" && activeComplaint && (
                <div className="space-y-6">
                  {/* Header details */}
                  <div className="text-left">
                    <button
                      onClick={() => setCurrentPage("my-complaints")}
                      className="flex items-center gap-1 text-xs font-bold text-on-surface-variant hover:text-primary hover:underline mb-4"
                      id="details-back-to-history"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back to History
                    </button>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-outline uppercase tracking-wider block">
                          Grievance ID #{activeComplaint.id} • {activeComplaint.category}
                        </span>
                        <h2 className="text-headline-lg font-sans font-extrabold text-on-surface mt-1">{activeComplaint.title}</h2>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant mt-2 font-mono">
                          <span className="flex items-center gap-1 font-sans">
                            <MapPin className="w-4 h-4 text-outline" /> {activeComplaint.location}
                          </span>
                          <span>•</span>
                          <span>Logged: {new Date(activeComplaint.createdAt).toLocaleString()}</span>
                        </div>
                      </div>

                      <span className={`px-4 py-2 rounded-xl text-xs font-sans font-bold uppercase shadow-sm ${
                        activeComplaint.status === "Resolved"
                          ? "bg-emerald-500 text-white"
                          : activeComplaint.status === "In Progress"
                          ? "bg-primary text-white"
                          : "bg-amber-500 text-white"
                      }`}>
                        {activeComplaint.status}
                      </span>
                    </div>
                  </div>

                  {/* Flow progress check overview */}
                  <div className="bg-surface-container-lowest border border-outline-variant p-6 rounded-2xl shadow-sm text-left">
                    <h3 className="font-sans font-bold text-body-sm text-on-surface mb-6">Dispatch Resolution Timelines</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                      {[
                        { step: "Pending Dispatch", active: true, desc: "Complaint successfully locked into admin servers awaiting technician check." },
                        { step: "Work Dispatch", active: activeComplaint.status !== "Pending", desc: "Inspector dispatched and work order actively logged into block systems." },
                        { step: "Overhaul Resolved", active: activeComplaint.status === "Resolved", desc: "Audit keys completed. Maintenance teams reported fixed and released." },
                      ].map((item, i) => (
                        <div key={i} className="flex gap-3 relative">
                          <div className="flex flex-col items-center">
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                              item.active ? "bg-primary text-white ring-4 ring-primary/15" : "bg-surface-container-high text-on-surface-variant font-medium"
                            }`}>
                              {i + 1}
                            </span>
                            {i < 2 && (
                              <div className="w-0.5 h-12 bg-outline-variant hidden md:block absolute top-8 left-4 z-0"></div>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-on-surface">{item.step}</p>
                            <p className="text-[11px] text-on-surface-variant/70 mt-1">{item.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Body description & Image block split layout */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
                    {/* Descriptions */}
                    <div className="lg:col-span-8 space-y-6">
                      <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 space-y-4 shadow-sm">
                        <h4 className="font-sans font-extrabold text-body-md text-on-surface border-b pb-2">Description Summary</h4>
                        <p className="text-body-sm text-on-surface-variant leading-relaxed">
                          {activeComplaint.description}
                        </p>
                      </div>

                      {/* Display Remarks if coordinates checked */}
                      {activeComplaint.remarks ? (
                        <div className="bg-secondary-container text-on-secondary-container rounded-2xl p-6 shadow-sm">
                          <div className="flex items-center gap-2 mb-3 font-bold text-on-secondary-container">
                            <MessageSquare className="w-5 h-5 shrink-0" />
                            <h4 className="font-sans text-body-sm">Coordinator Dispatch Updates & Remarks</h4>
                          </div>
                          <p className="text-xs leading-relaxed font-sans text-on-secondary-container/90">
                            {activeComplaint.remarks}
                          </p>
                          <div className="mt-4 pt-3 border-t border-outline-variant/40 text-[10px] font-mono select-none opacity-80 flex justify-between items-center">
                            <span>COORDINATOR ID #ALEX-RIVERS</span>
                            <span>Updated: {new Date(activeComplaint.updatedAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-surface-container-low border border-dashed border-outline-variant p-6 rounded-2xl text-center">
                          <Clock className="w-6 h-6 mx-auto text-outline mb-2 stroke-[1.5]" />
                          <h4 className="text-xs font-bold text-on-surface">Awaiting Coordinator Assignment</h4>
                          <p className="text-[11px] text-on-surface-variant/70 mt-1">
                            An administrator Coordinator will evaluate your logged parameters and formulate dispatch actions soon.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Image Attachment detail card */}
                    <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant p-4 rounded-2xl shadow-sm space-y-4">
                      <h4 className="font-sans font-extrabold text-body-sm text-on-surface">Verified Incident Image</h4>
                      {activeComplaint.imageUrl ? (
                        <div className="rounded-xl overflow-hidden border border-outline-variant">
                          <img
                            src={activeComplaint.imageUrl}
                            alt="Incident snapshot Proof"
                            className="w-full object-cover aspect-square"
                          />
                        </div>
                      ) : (
                        <div className="bg-surface-container-low py-10 rounded-xl text-center border">
                          <Camera className="w-8 h-8 text-outline mx-auto stroke-[1.2] mb-1" />
                          <p className="text-[10px] text-outline">No physical photo provided</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </StudentLayout>
          )}

          {/* ----------------- ADMINISTRATOR CONTROL DESK EXPERIENCE WORKSPACE ----------------- */}
          {user.role === "admin" && (
            <AdminLayout
              user={user}
              onLogout={handleLogout}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            >
              
              {/* ADMIN CONTROL PANEL DASHBOARD SCREEN */}
              {currentPage === "admin-dashboard" && (
                <div className="space-y-6">
                  {/* Dashboard header */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-left">
                    <div>
                      <h2 className="text-headline-lg font-sans font-extrabold text-on-surface">Governance Dashboard</h2>
                      <p className="text-xs text-on-surface-variant mt-1">Integrity Supervisor Panel • Real-time dispatch coordinates oversight</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => setCurrentPage("admin-complaints")}
                        className="px-4 py-2 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg flex items-center gap-1.5 shadow-sm outline-none"
                      >
                        <Briefcase className="w-4.5 h-4.5" /> Dispatch Console
                      </button>
                    </div>
                  </div>

                  {/* Summary Parameter Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
                    <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl">
                      <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-outline">Grievances Unresolved</p>
                      <p className="text-headline-lg font-extrabold font-sans mt-0.5 text-on-surface">
                        {complaints.filter(c => c.status !== "Resolved").length}
                      </p>
                      <span className="text-[10px] text-amber-600 font-mono mt-1.5 inline-block">⏳ Highly active files requiring dispatch</span>
                    </div>

                    <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl">
                      <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-outline">Grievances Solved</p>
                      <p className="text-headline-lg font-extrabold font-sans mt-0.5 text-on-surface">
                        {complaints.filter(c => c.status === "Resolved").length}
                      </p>
                      <span className="text-[10px] text-emerald-600 font-mono mt-1.5 inline-block">✅ Fixed and released</span>
                    </div>

                    <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl">
                      <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-outline">Active Category Tags</p>
                      <p className="text-headline-lg font-extrabold font-sans mt-0.5 text-on-surface">
                        {categories.length}
                      </p>
                      <span className="text-[10px] text-outline font-mono mt-1.5 inline-block">🏷️ Unique indices</span>
                    </div>

                    <div className="bg-surface-container-lowest border border-outline-variant p-5 rounded-xl">
                      <p className="text-[10px] uppercase font-mono font-bold tracking-wider text-outline">Network Operations</p>
                      <p className="text-headline-lg font-extrabold font-sans mt-0.5 text-on-surface">100%</p>
                      <span className="text-[10px] text-primary font-mono mt-1.5 inline-block">● Secure Online Node</span>
                    </div>
                  </div>

                  {/* Split Screen layout: Categories Manager & Dispatch list */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
                    
                    {/* Categories tag supervisor panel left */}
                    <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm space-y-4">
                      <h3 className="font-sans font-extrabold text-body-md text-on-surface border-b pb-2">Category Configurations</h3>

                      {errorMsg && (
                        <p className="text-xs text-error font-medium p-2 bg-error-container/50 border border-rose-300 rounded-lg">{errorMsg}</p>
                      )}

                      {successMsg && (
                        <p className="text-xs text-emerald-600 font-medium p-2 bg-emerald-500/10 border border-emerald-300 rounded-lg">{successMsg}</p>
                      )}

                      <form onSubmit={handleAddCategory} className="space-y-3">
                        <label className="block text-[11px] font-bold text-on-surface">Register New Category Index</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            placeholder="e.g. Health & Safety"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary"
                          />
                          <button
                            type="submit"
                            className="bg-primary text-white p-1.5 rounded-lg hover:bg-primary-container transition-all text-xs font-bold shrink-0 flex items-center justify-center gap-1"
                          >
                            <Plus className="w-4 h-4" /> Add
                          </button>
                        </div>
                      </form>

                      {/* Display Categories list */}
                      <div className="space-y-2 pt-3 border-t border-outline-variant/50">
                        <label className="block text-[11px] font-mono tracking-wider font-bold text-outline">Active Category Dictionary</label>
                        <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
                          {categories.map((cat) => (
                            <div key={cat} className="flex justify-between items-center p-2 bg-surface-container-low rounded-lg transition-colors border group">
                              <span className="text-xs font-medium text-on-surface font-sans">{cat}</span>
                              <button
                                onClick={() => handleDeleteCategory(cat)}
                                className="text-outline hover:text-error hover:bg-rose-500/10 p-1 rounded transition-colors shrink-0"
                                aria-label="Delete category"
                              >
                                <Trash2 className="w-3.5 h-3.5 stroke-[1.8]" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Quick overview of latest complaints requiring dispatch */}
                    <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="font-sans font-extrabold text-body-md text-on-surface">Open Student Grievances</h3>
                        <button onClick={() => setCurrentPage("admin-complaints")} className="text-xs text-primary font-bold hover:underline">Full directory console</button>
                      </div>

                      {complaints.filter(c => c.status !== "Resolved").length === 0 ? (
                        <div className="p-10 text-center text-on-surface-variant border border-dashed border-outline-variant/60 rounded-xl bg-surface-container-low">
                          <Inbox className="w-8 h-8 mx-auto text-outline stroke-[1.5] mb-2" />
                          <p className="text-body-sm font-medium">All systems green</p>
                          <p className="text-xs text-on-surface-variant/70 mt-0.5">There are no pending tickets logged for dispatch oversight.</p>
                        </div>
                      ) : (
                        <div className="space-y-3.5">
                          {complaints
                            .filter(c => c.status !== "Resolved")
                            .slice(0, 4)
                            .map((item) => (
                              <div
                                key={item.id}
                                onClick={() => {
                                  setActiveComplaint(item);
                                  setCurrentPage("admin-complaint-details");
                                }}
                                className="p-4 rounded-xl border border-outline-variant/55 hover:bg-surface-container-low transition-all duration-200 cursor-pointer flex gap-3 text-left group"
                              >
                                <div className="mt-0.5">
                                  <span className={`p-1.5 rounded-lg inline-flex ${
                                    item.status === "In Progress" ? "bg-primary/10 text-primary" : "bg-amber-500/10 text-amber-600"
                                  }`}>
                                    <Clock className="w-4 h-4" />
                                  </span>
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex justify-between items-start gap-2">
                                    <h4 className="font-sans font-bold text-xs text-on-surface group-hover:text-primary transition-colors truncate">
                                      {item.title}
                                    </h4>
                                    <span className={`px-2 py-0.5 rounded-full font-sans font-bold text-[9px] uppercase ${
                                      item.status === "In Progress" ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"
                                    }`}>
                                      {item.status}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-on-surface-variant truncate mt-1">Logged by: {item.createdByName} ({item.createdBy})</p>
                                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-outline font-mono mt-3.5 pt-2 border-t border-dotted">
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5 shrink-0" /> {item.location}
                                    </span>
                                    <span>•</span>
                                    <span>Ticket #{item.id}</span>
                                    <span>•</span>
                                    <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              )}

              {/* ADMIN GRID TICKET COMPLAINTS DIRECTORY SCREEN */}
              {currentPage === "admin-complaints" && (
                <div className="space-y-6">
                  {/* Header detail operations */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-left">
                    <div>
                      <nav className="flex items-center text-[10px] text-on-surface-variant/70 font-mono space-x-1.5 uppercase tracking-wider mb-2">
                        <span onClick={() => setCurrentPage("admin-dashboard")} className="hover:text-primary cursor-pointer">Dashboard</span>
                        <span>/</span>
                        <span className="text-on-surface font-bold">Complaints Management</span>
                      </nav>
                      <h2 className="text-headline-lg font-sans font-extrabold text-on-surface">Campus Student Grievance Index</h2>
                      <p className="text-xs text-on-surface-variant mt-1">System administrators overview of all incident files logged onto network databases.</p>
                    </div>
                  </div>

                  {/* Filtering elements block */}
                  <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col md:flex-row gap-4 items-center">
                    {/* Search keywords */}
                    <div className="relative flex-1 w-full">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline">
                        <Search className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        placeholder="Search dispatch records, titles, descriptions, creators..."
                        value={adminSearchTerm}
                        onChange={(e) => setAdminSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-surface-container-low border-none rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
                        id="admin-search-input"
                      />
                    </div>

                    {/* Status dropdown */}
                    <div className="flex gap-4 w-full md:w-auto">
                      <div className="flex-1 md:w-44 text-left">
                        <select
                          value={adminStatusFilter}
                          onChange={(e) => setAdminStatusFilter(e.target.value)}
                          className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest"
                        >
                          <option value="All">All Statuses</option>
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>

                      {/* Category selector */}
                      <div className="flex-1 md:w-44 text-left">
                        <select
                          value={adminCategoryFilter}
                          onChange={(e) => setAdminCategoryFilter(e.target.value)}
                          className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest"
                        >
                          <option value="All">All Categories</option>
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Table listing layout */}
                  <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden text-left">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse font-sans">
                        <thead className="bg-surface-container-low border-b border-outline-variant">
                          <tr>
                            <th className="px-6 py-4 text-[10px] font-mono tracking-wider font-bold text-outline uppercase">Ticket ID</th>
                            <th className="px-6 py-4 text-[10px] font-mono tracking-wider font-bold text-outline uppercase">Incident Title</th>
                            <th className="px-6 py-4 text-[10px] font-mono tracking-wider font-bold text-outline uppercase">Details & Location</th>
                            <th className="px-6 py-4 text-[10px] font-mono tracking-wider font-bold text-outline uppercase">Student Creator</th>
                            <th className="px-6 py-4 text-[10px] font-mono tracking-wider font-bold text-outline uppercase">Status</th>
                            <th className="px-6 py-4 text-[10px] font-mono tracking-wider font-bold text-outline uppercase">Date Logged</th>
                            <th className="px-6 py-4 text-[10px] font-mono tracking-wider font-bold text-outline uppercase text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline-variant/60">
                          {complaints
                            .filter((c) => {
                              const matchesStatus = adminStatusFilter === "All" || c.status === adminStatusFilter;
                              const matchesCategory = adminCategoryFilter === "All" || c.category === adminCategoryFilter;
                              const matchesSearch =
                                c.title.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
                                c.description.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
                                c.id.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
                                c.createdByName.toLowerCase().includes(adminSearchTerm.toLowerCase()) ||
                                c.createdBy.toLowerCase().includes(adminSearchTerm.toLowerCase());
                              return matchesStatus && matchesCategory && matchesSearch;
                            })
                            .map((item) => (
                              <tr key={item.id} className="hover:bg-surface-container-low transition-colors group">
                                <td className="px-6 py-4 font-mono font-bold text-xs text-primary">#{item.id}</td>
                                <td className="px-6 py-4">
                                  <div className="font-bold text-xs text-on-surface line-clamp-1">{item.title}</div>
                                  <div className="text-[10px] text-outline font-mono uppercase mt-0.5">{item.category}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-medium">
                                    <MapPin className="w-3.5 h-3.5 text-outline" /> {item.location}
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="text-xs font-bold text-on-surface">{item.createdByName}</div>
                                  <div className="text-[10px] text-on-surface-variant/70 font-mono mt-0.5">{item.createdBy}</div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-sans font-extrabold uppercase shadow-sm ${
                                    item.status === "Resolved"
                                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                      : item.status === "In Progress"
                                      ? "bg-blue-100 text-blue-800 border border-blue-200"
                                      : "bg-amber-100 text-amber-800 border border-amber-200"
                                  }`}>
                                    {item.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-[11px] text-on-surface-variant font-mono">
                                  {new Date(item.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <button
                                    onClick={() => {
                                      setActiveComplaint(item);
                                      setCurrentPage("admin-complaint-details");
                                    }}
                                    className="px-3.5 py-1.5 bg-surface-container-high hover:bg-primary hover:text-white text-on-surface-variant text-xs font-bold rounded-lg transition-all flex items-center gap-1 ml-auto"
                                  >
                                    Review
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ADMIN COMPLAINT DETAIL & DISPATCH UPDATE SCREEN */}
              {currentPage === "admin-complaint-details" && activeComplaint && (
                <div className="space-y-6">
                  {/* Detailed administrator ticket back handler */}
                  <div className="text-left">
                    <button
                      onClick={() => setCurrentPage("admin-complaints")}
                      className="flex items-center gap-1 text-xs font-bold text-on-surface-variant hover:text-primary hover:underline mb-4 outline-none"
                      id="admin-detail-back"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back to Directory
                    </button>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-outline block uppercase tracking-wider">
                          STUDENT REQUEST LOG INDEX #{activeComplaint.id}
                        </span>
                        <h2 className="text-headline-lg font-sans font-extrabold text-on-surface mt-1">{activeComplaint.title}</h2>
                        <p className="text-xs text-on-surface-variant mt-1.5 font-mono">
                          Category: {activeComplaint.category} • Location: {activeComplaint.location} • Submitted: {new Date(activeComplaint.createdAt).toLocaleString()}
                        </p>
                      </div>

                      <span className={`px-4 py-2 rounded-xl text-xs font-sans font-bold uppercase shadow-sm ${
                        activeComplaint.status === "Resolved"
                          ? "bg-emerald-500 text-white"
                          : activeComplaint.status === "In Progress"
                          ? "bg-primary text-white"
                          : "bg-amber-500 text-white"
                      }`}>
                        {activeComplaint.status}
                      </span>
                    </div>
                  </div>

                  {/* Flow layout update status action box & details split */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
                    {/* Status updater column */}
                    <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 shadow-sm space-y-6">
                      <h3 className="font-sans font-extrabold text-body-md text-on-surface border-b pb-2">Dispatch Status Regulator</h3>

                      {errorMsg && (
                        <p className="text-xs text-error font-medium p-3 bg-error-container/50 border border-rose-300 rounded-xl">{errorMsg}</p>
                      )}

                      {successMsg && (
                        <p className="text-xs text-emerald-600 font-medium p-3 bg-emerald-500/10 border border-emerald-300 rounded-xl">{successMsg}</p>
                      )}

                      <form onSubmit={handleUpdateStatus} className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1.5">Adjust Dispatch State</label>
                          <div className="grid grid-cols-3 gap-3">
                            {["Pending", "In Progress", "Resolved"].map((statusOption) => (
                              <button
                                key={statusOption}
                                type="button"
                                onClick={() => setAdminTargetStatus(statusOption as any)}
                                className={`py-2.5 rounded-lg text-xs font-bold transition-all border outline-none ${
                                  adminTargetStatus === statusOption
                                    ? "bg-primary text-white border-primary shadow-md"
                                    : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high border-outline-variant/60"
                                }`}
                              >
                                {statusOption}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1.5">Coordinator Remarks & Comment logs</label>
                          <textarea
                            required
                            placeholder="Add dispatch logs, technician estimates, scheduling, or completeoverhaul confirmations..."
                            value={adminRemarks}
                            onChange={(e) => setAdminRemarks(e.target.value)}
                            rows={4}
                            className="w-full px-3.5 py-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-body-sm outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all reschedule-none"
                            id="admin-remarks-input"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-2.5 bg-primary hover:bg-primary-container text-white text-xs font-bold rounded-lg shadow-md transition-all flex items-center justify-center gap-1.5 outline-none"
                          id="admin-status-update-submit"
                        >
                          {loading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : "Apply Dispatch Operations"}
                        </button>
                      </form>

                      {/* Display original complaint details */}
                      <div className="border-t border-outline-variant/50 pt-5 space-y-4">
                        <label className="block text-xs font-mono font-bold text-outline uppercase tracking-wider">Original Grievance Entry</label>
                        <div className="p-4 rounded-xl bg-surface-container-low text-xs leading-relaxed text-on-surface-variant whitespace-pre-line">
                          {activeComplaint.description}
                        </div>
                      </div>
                    </div>

                    {/* Incident Metadata creator checklist */}
                    <div className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-sm space-y-5">
                      <h4 className="font-sans font-extrabold text-body-sm text-on-surface border-b pb-2">Verified incident parameters</h4>
                      
                      <div className="space-y-4 text-xs font-sans">
                        <div className="flex justify-between items-center py-1.5 border-b border-dotted">
                          <span className="text-outline">File Logging creator:</span>
                          <span className="font-bold text-on-surface truncate ml-2 max-w-[150px]" title={activeComplaint.createdByName}>{activeComplaint.createdByName}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dotted">
                          <span className="text-outline">Logging email ID:</span>
                          <span className="font-bold text-on-surface truncate ml-2 max-w-[150px]" title={activeComplaint.createdBy}>{activeComplaint.createdBy}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dotted">
                          <span className="text-outline">Target Zone Tag:</span>
                          <span className="font-bold text-on-surface leading-none">{activeComplaint.location}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5">
                          <span className="text-outline">Dispatch Class category:</span>
                          <span className="font-bold text-primary">{activeComplaint.category}</span>
                        </div>
                      </div>

                      {/* Proof of photo if checked */}
                      <div className="border-t border-outline-variant/50 pt-4 space-y-2">
                        <h4 className="font-sans font-bold text-xs text-on-surface">Physical Proof Attachment</h4>
                        {activeComplaint.imageUrl ? (
                          <div className="rounded-lg overflow-hidden border border-outline-variant">
                            <img
                              src={activeComplaint.imageUrl}
                              alt="Incident screenshot proof"
                              className="w-full object-cover aspect-video"
                            />
                          </div>
                        ) : (
                          <div className="bg-surface-container-low py-8 rounded-lg text-center border text-[10px] text-outline">
                            No visual proof attached.
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </AdminLayout>
          )}
        </>
      )}

    </div>
  );
}
