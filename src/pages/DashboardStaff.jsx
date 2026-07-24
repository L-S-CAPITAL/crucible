import { useState } from 'react';
import {
  ShieldAlert, Users, DollarSign, Activity, Server, AlertTriangle,
  BarChart3, TrendingUp, Clock, FileText, UserCheck, Key, PieChart,
  Search, RefreshCw, Download, Settings, ScrollText, CheckCircle2,
  XCircle, AlertCircle, Filter, Eye, PenTool
} from "lucide-react";
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
const SAMPLE_USERS = [
  { id: 1, name: "James Wilson", email: "james@dev.com", plan: "Enterprise", status: "active", lastActive: "2026-07-24 08:45" },
  { id: 2, name: "Sarah Chen", email: "sarah.chen@lumina.com", plan: "Professional", status: "active", lastActive: "2026-07-24 07:30" },
  { id: 3, name: "Marcus Osei", email: "marcus@bauxite.co", plan: "Business", status: "active", lastActive: "2026-07-23 22:12" },
  { id: 4, name: "Priya Kapoor", email: "priya@aurumtrading.in", plan: "Enterprise", status: "inactive", lastActive: "2026-07-18 15:00" },
  { id: 5, name: "Tomás Reyes", email: "t.reyes@codelco.cl", plan: "Professional", status: "active", lastActive: "2026-07-24 06:55" },
];

const AUDIT_LOG = [
  { id: 1, icon: <TrendingUp size={14} />, text: "User james@dev.com upgraded to Enterprise plan", time: "08:45", color: "var(--success)" },
  { id: 2, icon: <CheckCircle2 size={14} />, text: "Price lock confirmed for Lumina — 12,500 MT @ $9,247/mt", time: "08:22", color: "var(--success)" },
  { id: 3, icon: <AlertTriangle size={14} />, text: "Failed login attempt from IP 203.17.44.8 (3 attempts)", time: "07:55", color: "var(--accent)" },
  { id: 4, icon: <UserCheck size={14} />, text: "New account created: carlos@andesmetals.pe (Professional)", time: "07:40", color: "var(--accent)" },
  { id: 5, icon: <Key size={14} />, text: "API key rotated for Bauxite Corp (key ID: bk_7xQ3p)", time: "07:15", color: "var(--accent)" },
  { id: 6, icon: <CheckCircle2 size={14} />, text: "Scheduled margin recalc completed — 247 positions revalued", time: "06:00", color: "var(--success)" },
];

const MONTHLY_REVENUE = [
  { month: "Feb", revenue: 142500 },
  { month: "Mar", revenue: 168300 },
  { month: "Apr", revenue: 155200 },
  { month: "May", revenue: 189400 },
  { month: "Jun", revenue: 201600 },
  { month: "Jul", revenue: 224800 },
];

const maxRevenue = Math.max(...MONTHLY_REVENUE.map((d) => d.revenue));

/* ────────────────────────────── Sub-components ────────────────────────── */

function KpiCard({ icon, label, value, sub, color }) {
  return (
    <div className="glass-card" style={{ padding: "1.25rem 1.5rem", display: "flex", alignItems: "flex-start", gap: "1rem", flex: 1 }}>
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `${color}14`,
          color,
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--c-muted)", marginBottom: 4 }}>
          {label}
        </div>
        <div style={{ fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.2 }}>{value}</div>
        {sub && (
          <div style={{ fontSize: "0.75rem", color: "var(--c-muted)", marginTop: 2 }}>{sub}</div>
        )}
      </div>
    </div>
  );
}

function ServiceBadge({ label, status }) {
  const colors = {
    operational: { bg: "rgba(22,199,132,0.12)", dot: "#16C784", text: "Operational" },
    degraded: { bg: "rgba(246,174,45,0.12)", dot: "#F6AE2D", text: "Degraded" },
  };
  const c = colors[status] ?? colors.degraded;
  return (
    <div className="glass-card" style={{ padding: "0.8rem 1rem", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.dot, flexShrink: 0 }} />
        <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>{label}</span>
      </div>
      <span style={{ fontSize: "0.75rem", color: c.dot }}>{c.text}</span>
    </div>
  );
}

/* ────────────────────────────── Main Page ──────────────────────────────── */

export default function DashboardStaff() {
  const { user } = useAuth();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="animate-fade-in" style={{ maxWidth: 1280, margin: "0 auto", padding: "2rem 1.5rem" }}>
      {/* ─── Header ─── */}
      <div
        style={{
          background: "rgba(239,68,68,0.07)",
          border: "1px solid rgba(239,68,68,0.18)",
          borderRadius: 12,
          padding: "1.5rem 2rem",
          marginBottom: "1.75rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: "rgba(239,68,68,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "rgba(239,68,68,0.85)",
            }}
          >
            <ShieldAlert size={22} />
          </div>
          <div>
            <div style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--c-muted)", marginBottom: 2 }}>
              Staff Operations
            </div>
            <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 700 }}>Internal Dashboard</h1>
          </div>
        </div>
        <span
          style={{
            background: "rgba(239,68,68,0.14)",
            color: "rgba(239,68,68,0.9)",
            fontSize: "0.68rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            padding: "0.3rem 0.8rem",
            borderRadius: 6,
            whiteSpace: "nowrap",
          }}
        >
          STAFF ONLY — Confidential
        </span>
      </div>

      {/* ─── KPI Row ─── */}
      <div className="grid" style={{ gap: "1rem", marginBottom: "1.75rem" }}>
        <KpiCard icon={<Users size={20} />} label="Total Users" value="1,284" sub="+42 this month" color="var(--accent)" />
        <KpiCard icon={<Activity size={20} />} label="Active Projects" value="37" sub="12 hedging live" color="var(--success)" />
        <KpiCard icon={<BarChart3 size={20} />} label="Total Copper Locked" value="248,500 MT" sub="~$2.31B notional" color="#f59e0b" />
        <KpiCard icon={<DollarSign size={20} />} label="Monthly Revenue" value="$224,800" sub="+11.5% vs last month" color="#8b5cf6" />
      </div>

      {/* ─── Two-column Layout ─── */}
      <div className="grid" style={{ gap: "1.75rem" }}>
        {/* Left: User Management + Revenue */}
        <div className="span-2" style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
          {/* ─── User Management ─── */}
          <section className="glass-card" style={{ padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Users size={18} /> User Management
              </h2>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button className="btn btn-ghost" style={{ padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}>
                  <Filter size={14} /> Filter
                </button>
                <button className="btn btn-ghost" style={{ padding: "0.3rem 0.7rem", fontSize: "0.75rem" }}>
                  <Search size={14} /> Search
                </button>
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--c-border)" }}>
                    {["Name", "Email", "Plan", "Status", "Last Active", "Actions"].map((h) => (
                      <th
                        key={h}
                        style={{
                          textAlign: "left",
                          padding: "0.5rem 0.6rem",
                          fontSize: "0.68rem",
                          textTransform: "uppercase",
                          letterSpacing: "0.04em",
                          color: "var(--c-muted)",
                          fontWeight: 600,
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_USERS.map((u) => (
                    <tr
                      key={u.id}
                      style={{ borderBottom: "1px solid var(--c-border)", transition: "background 0.15s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--c-surface-hover)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                    >
                      <td style={{ padding: "0.6rem", fontWeight: 600 }}>{u.name}</td>
                      <td style={{ padding: "0.6rem", color: "var(--c-muted)", fontSize: "0.78rem" }}>{u.email}</td>
                      <td style={{ padding: "0.6rem" }}>
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            padding: "0.15rem 0.5rem",
                            borderRadius: 5,
                            background: u.plan === "Enterprise" ? "rgba(139,92,246,0.12)" : "rgba(96,165,250,0.12)",
                            color: u.plan === "Enterprise" ? "#8b5cf6" : "#60a5fa",
                          }}
                        >
                          {u.plan}
                        </span>
                      </td>
                      <td style={{ padding: "0.6rem" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                          <span
                            style={{
                              width: 7,
                              height: 7,
                              borderRadius: "50%",
                              background: u.status === "active" ? "var(--success)" : "var(--c-error)",
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontSize: "0.78rem" }}>
                            {u.status === "active" ? "Active" : "Inactive"}
                          </span>
                        </span>
                      </td>
                      <td style={{ padding: "0.6rem", color: "var(--c-muted)", fontSize: "0.78rem" }}>{u.lastActive}</td>
                      <td style={{ padding: "0.6rem" }}>
                        <div style={{ display: "flex", gap: "0.35rem" }}>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "0.2rem 0.5rem", fontSize: "0.7rem" }}
                            title="View user"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "0.2rem 0.5rem", fontSize: "0.7rem" }}
                            title="Edit user"
                          >
                            <PenTool size={14} />
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{
                              padding: "0.2rem 0.5rem",
                              fontSize: "0.7rem",
                              color: "var(--c-error)",
                            }}
                            title="Suspend user"
                          >
                            <XCircle size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ─── Revenue Chart ─── */}
          <section className="glass-card" style={{ padding: "1.5rem" }}>
            <h2 style={{ margin: "0 0 1rem", fontSize: "1.1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <TrendingUp size={18} /> Monthly Revenue — Last 6 Months
            </h2>
            <div style={{ display: "flex", alignItems: "flex-end", gap: "1.5rem", height: 200, paddingBottom: "1.5rem" }}>
              {MONTHLY_REVENUE.map((d) => {
                const heightPct = (d.revenue / maxRevenue) * 100;
                return (
                  <div key={d.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem", height: "100%", justifyContent: "flex-end" }}>
                    <div
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        color: "var(--accent)",
                      }}
                    >
                      ${(d.revenue / 1000).toFixed(0)}k
                    </div>
                    <div
                      style={{
                        width: "100%",
                        maxWidth: 60,
                        height: `${heightPct}%`,
                        borderRadius: "6px 6px 0 0",
                        background: "linear-gradient(180deg, rgba(59,130,246,0.7) 0%, rgba(59,130,246,0.2) 100%)",
                        minHeight: 12,
                        transition: "height 0.4s ease",
                      }}
                    />
                    <div style={{ fontSize: "0.7rem", color: "var(--c-muted)", fontWeight: 500 }}>{d.month}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: "0.72rem", color: "var(--c-muted)", textAlign: "center" }}>
              Total 6-month: ${MONTHLY_REVENUE.reduce((s, d) => s + d.revenue, 0).toLocaleString()}
            </div>
          </section>
        </div>

        {/* Right: System Health + Activity + Quick Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
          {/* ─── System Health ─── */}
          <section className="glass-card" style={{ padding: "1.5rem" }}>
            <h2 style={{ margin: "0 0 1rem", fontSize: "1.1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Server size={18} /> System Health
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              <ServiceBadge label="LME Feed" status="operational" />
              <ServiceBadge label="Auth Service" status="operational" />
              <ServiceBadge label="Payment Processor" status="operational" />
              <ServiceBadge label="Email Service" status="degraded" />
            </div>
            <div style={{ marginTop: "0.75rem", fontSize: "0.7rem", color: "var(--c-muted)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <RefreshCw size={12} /> Last checked: {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
          </section>

          {/* ─── Recent Activity ─── */}
          <section className="glass-card" style={{ padding: "1.5rem" }}>
            <h2 style={{ margin: "0 0 1rem", fontSize: "1.1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Clock size={18} /> Recent Activity
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {AUDIT_LOG.map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.6rem",
                    padding: "0.55rem",
                    borderRadius: 8,
                    background: "var(--c-surface-hover)",
                    fontSize: "0.78rem",
                  }}
                >
                  <span style={{ color: entry.color, marginTop: 1, flexShrink: 0 }}>{entry.icon}</span>
                  <span style={{ flex: 1 }}>{entry.text}</span>
                  <span style={{ color: "var(--c-muted)", fontSize: "0.7rem", whiteSpace: "nowrap", flexShrink: 0 }}>{entry.time}</span>
                </div>
              ))}
            </div>
          </section>

          {/* ─── Quick Actions ─── */}
          <section className="glass-card" style={{ padding: "1.5rem" }}>
            <h2 style={{ margin: "0 0 1rem", fontSize: "1.1rem", fontWeight: 700 }}>Quick Actions</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: "flex-start", gap: "0.5rem", width: "100%" }}
              >
                <Download size={16} /> Export User List
              </button>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: "flex-start", gap: "0.5rem", width: "100%" }}
              >
                <Settings size={16} /> System Config
              </button>
              <button
                className="btn btn-secondary"
                style={{ justifyContent: "flex-start", gap: "0.5rem", width: "100%" }}
              >
                <ScrollText size={16} /> View Logs
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* ─── Footer ─── */}
      <div
        style={{
          marginTop: "2rem",
          textAlign: "center",
          fontSize: "0.7rem",
          color: "var(--c-muted)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.4rem",
        }}
      >
        <ShieldAlert size={12} />
        <span>CRUCIBLE Internal Staff Dashboard · Access logged · Session: {user?.email ?? "staff"}</span>
      </div>
    </div>
  );
}

