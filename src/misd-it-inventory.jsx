import React, { useState, useMemo } from "react";
import {
  LayoutDashboard, Package, Wrench, FileBarChart, History, LogOut,
  Search, Plus, ArrowRightLeft, X, AlertTriangle, CheckCircle2,
  Clock, Building2, ShieldCheck, User as UserIcon, ChevronRight,
  Printer, ClipboardList, MapPin, Cpu
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

// ---------- Design tokens ----------
const COLORS = {
  navyDeep: "#081633",
  navy: "#0B1F44",
  navySoft: "#12295C",
  blue: "#2A5CE0",
  blueLight: "#5A85EE",
  blueFaint: "#EAF0FD",
  white: "#FFFFFF",
  surface: "#F4F7FC",
  border: "#DCE4F5",
  text: "#0F1F3D",
  muted: "#5B6B8C",
  ok: "#1E9E64",
  warn: "#D9971F",
  bad: "#D24A4A",
  maint: "#6A5FD0",
};

const STATUS_META = {
  Working: { color: COLORS.ok, bg: "#E7F7EF", icon: CheckCircle2 },
  "For Repair": { color: COLORS.warn, bg: "#FCF1DD", icon: AlertTriangle },
  "Not Working": { color: COLORS.bad, bg: "#FBE9E9", icon: X },
  "Under Maintenance": { color: COLORS.maint, bg: "#ECEAFA", icon: Wrench },
};

// ---------- Mock data ----------
const DEPARTMENTS = ["MISD", "Finance", "HR", "Operations", "Airport Police", "Admin"];

const seedItems = [
  { id: "IT-0001", propertyNum: "PROP-2026-0143", serialNum: "5CD1142XYZ", category: "Laptop", model: "HP ProBook 440 G9", assignedTo: "R. Santos", department: "Finance", location: "Finance Office, 2F", status: "Working", acquiredDate: "2024-03-11",
    custody: [
      { date: "2024-03-11", from: "MISD Storeroom", to: "R. Santos", location: "Finance Office, 2F", note: "Initial issuance" },
    ] },
  { id: "IT-0002", propertyNum: "PROP-2025-0098", serialNum: "PC0X99A2131", category: "Desktop PC", model: "Dell OptiPlex 7010", assignedTo: "J. Dela Cruz", department: "HR", location: "HR Office, 3F", status: "For Repair", acquiredDate: "2023-06-02",
    custody: [
      { date: "2023-06-02", from: "MISD Storeroom", to: "J. Dela Cruz", location: "HR Office, 3F", note: "Initial issuance" },
      { date: "2025-01-14", from: "J. Dela Cruz", to: "J. Dela Cruz", location: "HR Office, 3F", note: "Flagged: intermittent power failure" },
    ] },
  { id: "IT-0003", propertyNum: "PROP-2023-0021", serialNum: "SG44120087", category: "Desktop PC", model: "Lenovo ThinkCentre M70s", assignedTo: "A. Ramos", department: "Operations", location: "Ops Bay 1", status: "Working", acquiredDate: "2022-11-19",
    custody: [
      { date: "2022-11-19", from: "MISD Storeroom", to: "E. Bautista", location: "Admin Office, 1F", note: "Initial issuance" },
      { date: "2024-05-02", from: "E. Bautista", to: "A. Ramos", location: "Ops Bay 1", note: "Reassigned after department transfer" },
    ] },
  { id: "IT-0004", propertyNum: "PROP-2021-0007", serialNum: "PR1180023A", category: "Printer", model: "Epson L3210", assignedTo: "Front Desk", department: "Admin", location: "Lobby, G/F", status: "Not Working", acquiredDate: "2021-02-08",
    custody: [
      { date: "2021-02-08", from: "MISD Storeroom", to: "Front Desk", location: "Lobby, G/F", note: "Initial issuance" },
      { date: "2026-04-30", from: "Front Desk", to: "Front Desk", location: "Lobby, G/F", note: "Reported dead — power supply suspected" },
    ] },
  { id: "IT-0005", propertyNum: "PROP-2026-0155", serialNum: "5CD2091QWE", category: "Laptop", model: "HP ProBook 440 G9", assignedTo: "M. Villanueva", department: "MISD", location: "MISD Office, 4F", status: "Working", acquiredDate: "2026-01-20",
    custody: [
      { date: "2026-01-20", from: "MISD Storeroom", to: "M. Villanueva", location: "MISD Office, 4F", note: "Initial issuance" },
    ] },
  { id: "IT-0006", propertyNum: "PROP-2022-0064", serialNum: "SW20097712", category: "Network Switch", model: "Cisco SG350-28", assignedTo: "Server Room", department: "MISD", location: "Server Room, 4F", status: "Working", acquiredDate: "2022-08-30",
    custody: [
      { date: "2022-08-30", from: "MISD Storeroom", to: "Server Room", location: "Server Room, 4F", note: "Installed in rack B" },
    ] },
  { id: "IT-0007", propertyNum: "PROP-2020-0011", serialNum: "PC0X77B1042", category: "Desktop PC", model: "Dell OptiPlex 5090", assignedTo: "C. Mendoza", department: "Airport Police", location: "Police Desk, G/F", status: "Working", acquiredDate: "2020-09-14",
    custody: [
      { date: "2020-09-14", from: "MISD Storeroom", to: "C. Mendoza", location: "Police Desk, G/F", note: "Initial issuance" },
    ] },
  { id: "IT-0008", propertyNum: "PROP-2024-0112", serialNum: "5CD1990LMN", category: "Laptop", model: "Lenovo ThinkPad E14", assignedTo: "L. Torres", department: "Finance", location: "Finance Office, 2F", status: "Under Maintenance", acquiredDate: "2024-07-01",
    custody: [
      { date: "2024-07-01", from: "MISD Storeroom", to: "L. Torres", location: "Finance Office, 2F", note: "Initial issuance" },
      { date: "2026-06-10", from: "L. Torres", to: "MISD Bench", location: "MISD Office, 4F", note: "Pulled in for scheduled PM" },
    ] },
];

const seedMaintenance = [
  { id: "PM-0001", itemId: "IT-0001", type: "Preventive", scheduledDate: "2026-08-15", completedDate: null, technician: "J. Reyes", notes: "Quarterly cleaning + driver update", status: "Scheduled" },
  { id: "PM-0002", itemId: "IT-0008", type: "Preventive", scheduledDate: "2026-06-10", completedDate: null, technician: "J. Reyes", notes: "Thermal paste replacement, fan cleaning", status: "In Progress" },
  { id: "PM-0003", itemId: "IT-0002", type: "Corrective", scheduledDate: "2025-01-16", completedDate: "2025-01-20", technician: "M. Villanueva", notes: "Replaced PSU, tested stable for 48 hrs", status: "Completed" },
  { id: "PM-0004", itemId: "IT-0006", type: "Preventive", scheduledDate: "2026-03-01", completedDate: "2026-03-02", technician: "J. Reyes", notes: "Firmware update, port diagnostics", status: "Completed" },
  { id: "PM-0005", itemId: "IT-0004", type: "Corrective", scheduledDate: "2026-05-05", completedDate: null, technician: "Unassigned", notes: "Awaiting replacement PSU part", status: "Overdue" },
];

const seedAudit = [
  { id: 1, ts: "2026-07-28 08:02", user: "admin.villanueva", action: "Item transferred", details: "IT-0008 moved from L. Torres to MISD Bench" },
  { id: 2, ts: "2026-07-27 16:40", user: "admin.reyes", action: "PM logged", details: "PM-0004 marked Completed for IT-0006" },
  { id: 3, ts: "2026-07-25 11:15", user: "admin.villanueva", action: "Status changed", details: "IT-0004 set to Not Working" },
  { id: 4, ts: "2026-07-20 09:30", user: "user.mendoza", action: "Maintenance request", details: "Requested check-up for IT-0007" },
  { id: 5, ts: "2026-07-14 14:05", user: "admin.villanueva", action: "Item added", details: "IT-0005 registered under MISD" },
];

// ---------- Small UI atoms ----------
function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Working;
  const Icon = meta.icon;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      background: meta.bg, color: meta.color, fontSize: 12.5, fontWeight: 600,
      padding: "4px 10px", borderRadius: 999, whiteSpace: "nowrap",
    }}>
      <Icon size={13} /> {status}
    </span>
  );
}

function NavItem({ icon: Icon, label, active, onClick, disabled }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      style={{
        display: "flex", alignItems: "center", gap: 12, width: "100%",
        padding: "11px 16px", background: active ? "rgba(255,255,255,0.08)" : "transparent",
        border: "none", borderLeft: active ? `3px solid ${COLORS.blueLight}` : "3px solid transparent",
        color: disabled ? "rgba(255,255,255,0.35)" : active ? COLORS.white : "rgba(255,255,255,0.75)",
        fontSize: 14.5, fontWeight: active ? 600 : 500, textAlign: "left",
        cursor: disabled ? "not-allowed" : "pointer", transition: "background 0.15s, color 0.15s",
        fontFamily: "'IBM Plex Sans', sans-serif",
      }}
      onMouseEnter={(e) => { if (!disabled && !active) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
      onMouseLeave={(e) => { if (!disabled && !active) e.currentTarget.style.background = "transparent"; }}
    >
      <Icon size={17} />
      {label}
    </button>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12,
      padding: "18px 20px", flex: 1, minWidth: 160, position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: 4, height: "100%", background: accent }} />
      <div style={{ fontSize: 12.5, color: COLORS.muted, fontWeight: 600, letterSpacing: 0.3, textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 700, color: COLORS.text, marginTop: 6, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
      {sub && <div style={{ fontSize: 12.5, color: COLORS.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function Modal({ title, onClose, children, width = 520 }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(8,22,51,0.55)", zIndex: 50,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }} onClick={onClose}>
      <div
        style={{
          background: COLORS.white, borderRadius: 14, width, maxWidth: "100%",
          maxHeight: "88vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(8,22,51,0.35)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "16px 22px", borderBottom: `1px solid ${COLORS.border}`, position: "sticky", top: 0, background: COLORS.white, borderRadius: "14px 14px 0 0",
        }}>
          <h3 style={{ margin: 0, fontSize: 16.5, color: COLORS.text, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{ border: "none", background: "none", cursor: "pointer", color: COLORS.muted, padding: 4 }}>
            <X size={19} />
          </button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12.5, fontWeight: 600, color: COLORS.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.3 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", padding: "9px 11px", borderRadius: 8, border: `1px solid ${COLORS.border}`,
  fontSize: 14, color: COLORS.text, fontFamily: "'IBM Plex Sans', sans-serif", boxSizing: "border-box",
  outline: "none",
};

function PrimaryButton({ children, onClick, style, ...rest }) {
  return (
    <button onClick={onClick} {...rest} style={{
      background: COLORS.blue, color: COLORS.white, border: "none", borderRadius: 8,
      padding: "9px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer",
      display: "inline-flex", alignItems: "center", gap: 7,
      fontFamily: "'IBM Plex Sans', sans-serif", ...style,
    }}>
      {children}
    </button>
  );
}

function GhostButton({ children, onClick, style, ...rest }) {
  return (
    <button onClick={onClick} {...rest} style={{
      background: COLORS.white, color: COLORS.blue, border: `1px solid ${COLORS.blue}`, borderRadius: 8,
      padding: "9px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer",
      display: "inline-flex", alignItems: "center", gap: 7,
      fontFamily: "'IBM Plex Sans', sans-serif", ...style,
    }}>
      {children}
    </button>
  );
}

// ---------- Main App ----------
export default function MISDInventorySystem() {
  const [session, setSession] = useState(null); // {role, name}
  const [loginRole, setLoginRole] = useState("Admin");
  const [loginName, setLoginName] = useState("");

  const [view, setView] = useState("dashboard");
  const [items, setItems] = useState(seedItems);
  const [maintenance, setMaintenance] = useState(seedMaintenance);
  const [audit, setAudit] = useState(seedAudit);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");

  const [selectedItem, setSelectedItem] = useState(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showTransfer, setShowTransfer] = useState(null);
  const [showAddPM, setShowAddPM] = useState(false);
  const [reportDept, setReportDept] = useState("All");

  const isAdmin = session?.role === "Admin";

  function logAudit(action, details) {
    setAudit((prev) => [{ id: prev.length + 1, ts: "2026-07-28 " + new Date().toTimeString().slice(0, 5), user: (isAdmin ? "admin." : "user.") + (session?.name || "guest").toLowerCase().replace(/\s+/g, "."), action, details }, ...prev]);
  }

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      const matchSearch = (it.propertyNum + it.serialNum + it.model + it.assignedTo).toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "All" || it.status === statusFilter;
      const matchDept = deptFilter === "All" || it.department === deptFilter;
      return matchSearch && matchStatus && matchDept;
    });
  }, [items, search, statusFilter, deptFilter]);

  const stats = useMemo(() => {
    const total = items.length;
    const working = items.filter((i) => i.status === "Working").length;
    const repair = items.filter((i) => i.status === "For Repair").length;
    const down = items.filter((i) => i.status === "Not Working").length;
    const upcomingPM = maintenance.filter((m) => m.status === "Scheduled" || m.status === "In Progress").length;
    return { total, working, repair, down, upcomingPM };
  }, [items, maintenance]);

  const statusChartData = useMemo(() => {
    const counts = {};
    items.forEach((i) => { counts[i.status] = (counts[i.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [items]);

  const deptChartData = useMemo(() => {
    const counts = {};
    items.forEach((i) => { counts[i.department] = (counts[i.department] || 0) + 1; });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [items]);

  // ---------- Login screen ----------
  if (!session) {
    return (
      <div style={{
        minHeight: 640, display: "flex", alignItems: "center", justifyContent: "center",
        background: `linear-gradient(160deg, ${COLORS.navyDeep}, ${COLORS.navy} 55%, ${COLORS.navySoft})`,
        fontFamily: "'IBM Plex Sans', sans-serif", padding: 24,
      }}>
        <style>{FONT_IMPORT}</style>
        <div style={{
          background: COLORS.white, borderRadius: 16, width: 400, maxWidth: "100%",
          padding: "36px 32px", boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 9, background: COLORS.navy,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Cpu color={COLORS.white} size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16.5, color: COLORS.text, lineHeight: 1.1 }}>MISD Inventory</div>
              <div style={{ fontSize: 11.5, color: COLORS.muted, fontWeight: 600, letterSpacing: 0.4 }}>IT ASSET TRACKING SYSTEM</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: COLORS.muted, marginTop: 14, marginBottom: 24, lineHeight: 1.5 }}>
            Restricted to Management Information Systems Division personnel and endorsed department users.
          </p>

          <Field label="Full name">
            <input style={inputStyle} placeholder="e.g. M. Villanueva" value={loginName} onChange={(e) => setLoginName(e.target.value)} />
          </Field>

          <Field label="Sign in as">
            <div style={{ display: "flex", gap: 10 }}>
              {["Admin", "User"].map((r) => (
                <button key={r} onClick={() => setLoginRole(r)} style={{
                  flex: 1, padding: "10px 0", borderRadius: 8, cursor: "pointer",
                  border: `1.5px solid ${loginRole === r ? COLORS.blue : COLORS.border}`,
                  background: loginRole === r ? COLORS.blueFaint : COLORS.white,
                  color: loginRole === r ? COLORS.blue : COLORS.muted, fontWeight: 600, fontSize: 13.5,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                }}>
                  {r === "Admin" ? <ShieldCheck size={15} /> : <UserIcon size={15} />} {r}
                </button>
              ))}
            </div>
          </Field>

          <PrimaryButton
            style={{ width: "100%", justifyContent: "center", padding: "11px 0", marginTop: 8 }}
            onClick={() => setSession({ role: loginRole, name: loginName.trim() || (loginRole === "Admin" ? "Villanueva" : "Mendoza") })}
          >
            Enter system <ChevronRight size={15} />
          </PrimaryButton>

          <div style={{ marginTop: 18, fontSize: 11.5, color: COLORS.muted, textAlign: "center" }}>
            Admins can register, transfer, and log maintenance on units. Users can view assigned units and file maintenance requests.
          </div>
        </div>
      </div>
    );
  }

  // ---------- Layout shell ----------
  return (
    <div style={{ display: "flex", minHeight: 640, fontFamily: "'IBM Plex Sans', sans-serif", background: COLORS.surface, borderRadius: 12, overflow: "hidden", border: `1px solid ${COLORS.border}` }}>
      <style>{FONT_IMPORT}</style>

      {/* Sidebar */}
      <div style={{ width: 216, background: `linear-gradient(180deg, ${COLORS.navy}, ${COLORS.navyDeep})`, display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <div style={{ padding: "20px 16px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Cpu color={COLORS.white} size={17} />
          </div>
          <div style={{ color: COLORS.white, fontWeight: 700, fontSize: 14.5, lineHeight: 1.15 }}>
            MISD<br /><span style={{ fontWeight: 500, fontSize: 11, opacity: 0.65 }}>Inventory System</span>
          </div>
        </div>

        <div style={{ padding: "14px 0", flex: 1 }}>
          <NavItem icon={LayoutDashboard} label="Dashboard" active={view === "dashboard"} onClick={() => setView("dashboard")} />
          <NavItem icon={Package} label="Inventory" active={view === "inventory"} onClick={() => setView("inventory")} />
          <NavItem icon={Wrench} label="Maintenance" active={view === "maintenance"} onClick={() => setView("maintenance")} />
          <NavItem icon={FileBarChart} label="Reports" active={view === "reports"} onClick={() => setView("reports")} />
          <NavItem icon={History} label="Audit Log" active={view === "audit"} onClick={() => setView("audit")} disabled={!isAdmin} />
        </div>

        <div style={{ padding: 14, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10 }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: COLORS.blue, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.white, fontWeight: 700, fontSize: 12.5 }}>
              {(session.name || "?").slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div style={{ color: COLORS.white, fontSize: 13, fontWeight: 600 }}>{session.name}</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11 }}>{session.role}</div>
            </div>
          </div>
          <NavItem icon={LogOut} label="Sign out" onClick={() => setSession(null)} />
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "26px 30px" }}>
        {view === "dashboard" && (
          <DashboardView stats={stats} items={items} maintenance={maintenance} onOpenItem={(it) => { setSelectedItem(it); setView("inventory"); }} />
        )}

        {view === "inventory" && (
          <InventoryView
            isAdmin={isAdmin}
            items={filteredItems}
            search={search} setSearch={setSearch}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            deptFilter={deptFilter} setDeptFilter={setDeptFilter}
            onAdd={() => setShowAddItem(true)}
            onSelect={setSelectedItem}
          />
        )}

        {view === "maintenance" && (
          <MaintenanceView
            isAdmin={isAdmin}
            maintenance={maintenance}
            items={items}
            onAdd={() => setShowAddPM(true)}
            onComplete={(id) => {
              setMaintenance((prev) => prev.map((m) => m.id === id ? { ...m, status: "Completed", completedDate: "2026-07-28" } : m));
              logAudit("PM completed", `${id} marked Completed`);
            }}
          />
        )}

        {view === "reports" && (
          <ReportsView
            items={items} maintenance={maintenance}
            statusChartData={statusChartData} deptChartData={deptChartData}
            reportDept={reportDept} setReportDept={setReportDept}
          />
        )}

        {view === "audit" && isAdmin && <AuditView audit={audit} />}
      </div>

      {/* Item detail modal */}
      {selectedItem && (
        <Modal title={`Unit detail — ${selectedItem.propertyNum}`} onClose={() => setSelectedItem(null)} width={560}>
          <ItemDetail
            item={selectedItem}
            isAdmin={isAdmin}
            onTransfer={() => { setShowTransfer(selectedItem); }}
            onStatusChange={(status) => {
              setItems((prev) => prev.map((it) => it.id === selectedItem.id ? { ...it, status } : it));
              setSelectedItem((prev) => ({ ...prev, status }));
              logAudit("Status changed", `${selectedItem.id} set to ${status}`);
            }}
          />
        </Modal>
      )}

      {/* Transfer modal */}
      {showTransfer && (
        <TransferModal
          item={showTransfer}
          onClose={() => setShowTransfer(null)}
          onSubmit={(entry) => {
            setItems((prev) => prev.map((it) => {
              if (it.id !== showTransfer.id) return it;
              const updated = { ...it, assignedTo: entry.to, department: entry.department, location: entry.location, custody: [...it.custody, entry] };
              setSelectedItem(updated);
              return updated;
            }));
            logAudit("Item transferred", `${showTransfer.id} moved from ${entry.from} to ${entry.to}`);
            setShowTransfer(null);
          }}
        />
      )}

      {/* Add item modal */}
      {showAddItem && (
        <AddItemModal
          onClose={() => setShowAddItem(false)}
          onSubmit={(newItem) => {
            setItems((prev) => [...prev, newItem]);
            logAudit("Item added", `${newItem.id} registered under ${newItem.department}`);
            setShowAddItem(false);
          }}
        />
      )}

      {/* Add PM modal */}
      {showAddPM && (
        <AddPMModal
          items={items}
          isAdmin={isAdmin}
          onClose={() => setShowAddPM(false)}
          onSubmit={(pm) => {
            setMaintenance((prev) => [pm, ...prev]);
            logAudit(isAdmin ? "PM scheduled" : "Maintenance request", `${pm.id} for ${pm.itemId}`);
            setShowAddPM(false);
          }}
        />
      )}
    </div>
  );
}

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

// ---------- Dashboard ----------
function DashboardView({ stats, items, maintenance, onOpenItem }) {
  const attention = items.filter((i) => i.status === "For Repair" || i.status === "Not Working");
  const dueSoon = maintenance.filter((m) => m.status !== "Completed").slice(0, 4);
  return (
    <div>
      <SectionHeader title="Dashboard" subtitle="Snapshot of the MISD-managed IT fleet" />
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        <StatCard label="Total units" value={stats.total} sub="Across all departments" accent={COLORS.blue} />
        <StatCard label="Working" value={stats.working} sub="In active service" accent={COLORS.ok} />
        <StatCard label="For repair" value={stats.repair} sub="Needs attention" accent={COLORS.warn} />
        <StatCard label="Not working" value={stats.down} sub="Out of service" accent={COLORS.bad} />
        <StatCard label="Open PM tickets" value={stats.upcomingPM} sub="Scheduled or in progress" accent={COLORS.maint} />
      </div>

      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        <Panel title="Units needing attention" style={{ flex: 1, minWidth: 340 }}>
          {attention.length === 0 && <EmptyNote text="Nothing flagged — the fleet is in good shape." />}
          {attention.map((it) => (
            <div key={it.id} onClick={() => onOpenItem(it)} style={rowClickable}>
              <div>
                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, fontWeight: 600, color: COLORS.text }}>{it.propertyNum}</div>
                <div style={{ fontSize: 12.5, color: COLORS.muted }}>{it.model} · {it.assignedTo}</div>
              </div>
              <StatusPill status={it.status} />
            </div>
          ))}
        </Panel>

        <Panel title="Maintenance pipeline" style={{ flex: 1, minWidth: 300 }}>
          {dueSoon.map((m) => (
            <div key={m.id} style={{ ...rowClickable, cursor: "default" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{m.itemId} · {m.type}</div>
                <div style={{ fontSize: 12.5, color: COLORS.muted }}>Scheduled {m.scheduledDate} · {m.technician}</div>
              </div>
              <PMStatusPill status={m.status} />
            </div>
          ))}
        </Panel>
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 21, color: COLORS.text, fontWeight: 700 }}>{title}</h2>
        {subtitle && <div style={{ fontSize: 13, color: COLORS.muted, marginTop: 3 }}>{subtitle}</div>}
      </div>
      {action}
    </div>
  );
}

function Panel({ title, children, style }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 18, ...style }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.text, marginBottom: 12 }}>{title}</div>
      {children}
    </div>
  );
}

const rowClickable = {
  display: "flex", justifyContent: "space-between", alignItems: "center",
  padding: "10px 8px", borderBottom: `1px solid ${COLORS.border}`, cursor: "pointer",
};

function EmptyNote({ text }) {
  return <div style={{ fontSize: 13, color: COLORS.muted, padding: "14px 4px" }}>{text}</div>;
}

function PMStatusPill({ status }) {
  const map = {
    Scheduled: { c: COLORS.blue, bg: COLORS.blueFaint },
    "In Progress": { c: COLORS.maint, bg: "#ECEAFA" },
    Completed: { c: COLORS.ok, bg: "#E7F7EF" },
    Overdue: { c: COLORS.bad, bg: "#FBE9E9" },
  };
  const m = map[status] || map.Scheduled;
  return <span style={{ fontSize: 12, fontWeight: 700, color: m.c, background: m.bg, padding: "3px 9px", borderRadius: 999 }}>{status}</span>;
}

// ---------- Inventory ----------
function InventoryView({ isAdmin, items, search, setSearch, statusFilter, setStatusFilter, deptFilter, setDeptFilter, onAdd, onSelect }) {
  return (
    <div>
      <SectionHeader
        title="Inventory"
        subtitle="Every registered unit — property number, serial, custodian, and current status"
        action={isAdmin && <PrimaryButton onClick={onAdd}><Plus size={15} /> Register unit</PrimaryButton>}
      />

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
          <Search size={15} style={{ position: "absolute", left: 10, top: 10, color: COLORS.muted }} />
          <input
            placeholder="Search property no., serial no., model, custodian..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ ...inputStyle, paddingLeft: 32 }}
          />
        </div>
        <select style={{ ...inputStyle, width: 160 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All</option>
          {Object.keys(STATUS_META).map((s) => <option key={s}>{s}</option>)}
        </select>
        <select style={{ ...inputStyle, width: 160 }} value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
          <option>All</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: COLORS.blueFaint, textAlign: "left" }}>
              {["Property No.", "Serial No.", "Model", "Custodian", "Department", "Location", "Status", ""].map((h) => (
                <th key={h} style={{ padding: "10px 14px", color: COLORS.navy, fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.3 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => (
              <tr key={it.id} style={{ borderTop: `1px solid ${COLORS.border}`, background: idx % 2 ? COLORS.surface : COLORS.white }}>
                <td style={{ padding: "11px 14px", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, color: COLORS.text }}>{it.propertyNum}</td>
                <td style={{ padding: "11px 14px", fontFamily: "'IBM Plex Mono', monospace", color: COLORS.muted }}>{it.serialNum}</td>
                <td style={{ padding: "11px 14px", color: COLORS.text }}>{it.model}</td>
                <td style={{ padding: "11px 14px", color: COLORS.text }}>{it.assignedTo}</td>
                <td style={{ padding: "11px 14px", color: COLORS.muted }}>{it.department}</td>
                <td style={{ padding: "11px 14px", color: COLORS.muted }}>{it.location}</td>
                <td style={{ padding: "11px 14px" }}><StatusPill status={it.status} /></td>
                <td style={{ padding: "11px 14px" }}>
                  <button onClick={() => onSelect(it)} style={{ border: "none", background: "none", color: COLORS.blue, fontWeight: 600, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 3 }}>
                    View <ChevronRight size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={8} style={{ padding: 24, textAlign: "center", color: COLORS.muted }}>No units match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- Item detail w/ custody trail (signature element) ----------
function ItemDetail({ item, isAdmin, onTransfer, onStatusChange }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 700, color: COLORS.text }}>{item.model}</div>
          <div style={{ fontSize: 13, color: COLORS.muted }}>{item.category} · Acquired {item.acquiredDate}</div>
        </div>
        <StatusPill status={item.status} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
        <InfoField label="Property number" value={item.propertyNum} mono />
        <InfoField label="Serial number" value={item.serialNum} mono />
        <InfoField label="Current custodian" value={item.assignedTo} />
        <InfoField label="Department" value={item.department} />
        <InfoField label="Location" value={item.location} />
        <InfoField label="Item ID" value={item.id} mono />
      </div>

      {isAdmin && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          <GhostButton onClick={onTransfer}><ArrowRightLeft size={14} /> Transfer custody</GhostButton>
          {Object.keys(STATUS_META).filter((s) => s !== item.status).map((s) => (
            <GhostButton key={s} onClick={() => onStatusChange(s)} style={{ borderColor: STATUS_META[s].color, color: STATUS_META[s].color }}>
              Mark {s}
            </GhostButton>
          ))}
        </div>
      )}

      <div style={{ fontSize: 13.5, fontWeight: 700, color: COLORS.text, marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
        <ClipboardList size={15} /> Chain of custody
      </div>
      <div style={{ position: "relative", paddingLeft: 22 }}>
        <div style={{ position: "absolute", left: 6, top: 6, bottom: 6, width: 2, background: COLORS.border }} />
        {item.custody.map((c, idx) => (
          <div key={idx} style={{ position: "relative", paddingBottom: 18 }}>
            <div style={{
              position: "absolute", left: -22, top: 2, width: 13, height: 13, borderRadius: "50%",
              background: idx === item.custody.length - 1 ? COLORS.blue : COLORS.white,
              border: `2.5px solid ${COLORS.blue}`,
            }} />
            <div style={{ fontSize: 12, color: COLORS.muted, fontFamily: "'IBM Plex Mono', monospace" }}>{c.date}</div>
            <div style={{ fontSize: 13.5, color: COLORS.text, fontWeight: 600, marginTop: 2 }}>
              {c.from} <ArrowRightLeft size={11} style={{ display: "inline", margin: "0 4px", verticalAlign: -1 }} /> {c.to}
            </div>
            <div style={{ fontSize: 12.5, color: COLORS.muted, marginTop: 1, display: "flex", alignItems: "center", gap: 4 }}>
              <MapPin size={11} /> {c.location}
            </div>
            {c.note && <div style={{ fontSize: 12.5, color: COLORS.muted, marginTop: 3, fontStyle: "italic" }}>{c.note}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function InfoField({ label, value, mono }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: COLORS.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.3 }}>{label}</div>
      <div style={{ fontSize: 14, color: COLORS.text, fontWeight: 600, marginTop: 2, fontFamily: mono ? "'IBM Plex Mono', monospace" : "inherit" }}>{value}</div>
    </div>
  );
}

// ---------- Transfer modal ----------
function TransferModal({ item, onClose, onSubmit }) {
  const [to, setTo] = useState("");
  const [department, setDepartment] = useState(item.department);
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  return (
    <Modal title={`Transfer custody — ${item.propertyNum}`} onClose={onClose} width={460}>
      <p style={{ fontSize: 13, color: COLORS.muted, marginTop: 0 }}>
        Current custodian: <strong style={{ color: COLORS.text }}>{item.assignedTo}</strong> ({item.location})
      </p>
      <Field label="New custodian"><input style={inputStyle} value={to} onChange={(e) => setTo(e.target.value)} placeholder="e.g. K. Fernandez" /></Field>
      <Field label="Department">
        <select style={inputStyle} value={department} onChange={(e) => setDepartment(e.target.value)}>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </Field>
      <Field label="New location"><input style={inputStyle} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Ops Bay 2" /></Field>
      <Field label="Note (optional)"><input style={inputStyle} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason for transfer" /></Field>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
        <GhostButton onClick={onClose}>Cancel</GhostButton>
        <PrimaryButton
          onClick={() => {
            if (!to || !location) return;
            onSubmit({ date: "2026-07-28", from: item.assignedTo, to, location, note: note || "Custody transfer" });
          }}
        >
          Confirm transfer
        </PrimaryButton>
      </div>
    </Modal>
  );
}

// ---------- Add item modal ----------
function AddItemModal({ onClose, onSubmit }) {
  const [propertyNum, setPropertyNum] = useState("");
  const [serialNum, setSerialNum] = useState("");
  const [category, setCategory] = useState("Laptop");
  const [model, setModel] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [location, setLocation] = useState("");

  return (
    <Modal title="Register new unit" onClose={onClose} width={480}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="Property number"><input style={inputStyle} value={propertyNum} onChange={(e) => setPropertyNum(e.target.value)} placeholder="PROP-2026-0000" /></Field>
        <Field label="Serial number"><input style={inputStyle} value={serialNum} onChange={(e) => setSerialNum(e.target.value)} placeholder="Manufacturer S/N" /></Field>
        <Field label="Category">
          <select style={inputStyle} value={category} onChange={(e) => setCategory(e.target.value)}>
            {["Laptop", "Desktop PC", "Printer", "Network Switch", "Monitor", "UPS", "Other"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Model"><input style={inputStyle} value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. HP ProBook 440 G9" /></Field>
        <Field label="Assigned to"><input style={inputStyle} value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="Custodian name" /></Field>
        <Field label="Department">
          <select style={inputStyle} value={department} onChange={(e) => setDepartment(e.target.value)}>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </Field>
        <Field label="Location"><input style={inputStyle} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Building / floor" /></Field>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 10 }}>
        <GhostButton onClick={onClose}>Cancel</GhostButton>
        <PrimaryButton
          onClick={() => {
            if (!propertyNum || !serialNum || !model || !assignedTo || !location) return;
            const id = "IT-" + String(Math.floor(1000 + Math.random() * 9000));
            onSubmit({
              id, propertyNum, serialNum, category, model, assignedTo, department, location,
              status: "Working", acquiredDate: "2026-07-28",
              custody: [{ date: "2026-07-28", from: "MISD Storeroom", to: assignedTo, location, note: "Initial issuance" }],
            });
          }}
        >
          <Plus size={14} /> Register unit
        </PrimaryButton>
      </div>
    </Modal>
  );
}

// ---------- Maintenance ----------
function MaintenanceView({ isAdmin, maintenance, items, onAdd, onComplete }) {
  const findItem = (id) => items.find((i) => i.id === id);
  return (
    <div>
      <SectionHeader
        title="Preventive maintenance"
        subtitle="Scheduled upkeep and repair tickets for tracked units"
        action={<PrimaryButton onClick={onAdd}><Plus size={15} /> {isAdmin ? "Schedule maintenance" : "Request maintenance"}</PrimaryButton>}
      />
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: COLORS.blueFaint, textAlign: "left" }}>
              {["Ticket", "Unit", "Type", "Scheduled", "Completed", "Technician", "Status", ""].map((h) => (
                <th key={h} style={{ padding: "10px 14px", color: COLORS.navy, fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.3 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {maintenance.map((m, idx) => {
              const it = findItem(m.itemId);
              return (
                <tr key={m.id} style={{ borderTop: `1px solid ${COLORS.border}`, background: idx % 2 ? COLORS.surface : COLORS.white }}>
                  <td style={{ padding: "11px 14px", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>{m.id}</td>
                  <td style={{ padding: "11px 14px" }}>
                    <div style={{ fontWeight: 600, color: COLORS.text }}>{m.itemId}</div>
                    <div style={{ fontSize: 12, color: COLORS.muted }}>{it?.model}</div>
                  </td>
                  <td style={{ padding: "11px 14px", color: COLORS.text }}>{m.type}</td>
                  <td style={{ padding: "11px 14px", color: COLORS.muted, fontFamily: "'IBM Plex Mono', monospace" }}>{m.scheduledDate}</td>
                  <td style={{ padding: "11px 14px", color: COLORS.muted, fontFamily: "'IBM Plex Mono', monospace" }}>{m.completedDate || "—"}</td>
                  <td style={{ padding: "11px 14px", color: COLORS.text }}>{m.technician}</td>
                  <td style={{ padding: "11px 14px" }}><PMStatusPill status={m.status} /></td>
                  <td style={{ padding: "11px 14px" }}>
                    {isAdmin && m.status !== "Completed" && (
                      <button onClick={() => onComplete(m.id)} style={{ border: "none", background: "none", color: COLORS.ok, fontWeight: 600, cursor: "pointer", fontSize: 13 }}>
                        Mark complete
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AddPMModal({ items, isAdmin, onClose, onSubmit }) {
  const [itemId, setItemId] = useState(items[0]?.id || "");
  const [type, setType] = useState("Preventive");
  const [scheduledDate, setScheduledDate] = useState("2026-08-01");
  const [technician, setTechnician] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <Modal title={isAdmin ? "Schedule maintenance" : "Request maintenance"} onClose={onClose} width={460}>
      <Field label="Unit">
        <select style={inputStyle} value={itemId} onChange={(e) => setItemId(e.target.value)}>
          {items.map((it) => <option key={it.id} value={it.id}>{it.propertyNum} — {it.model}</option>)}
        </select>
      </Field>
      <Field label="Type">
        <select style={inputStyle} value={type} onChange={(e) => setType(e.target.value)}>
          <option>Preventive</option>
          <option>Corrective</option>
        </select>
      </Field>
      <Field label="Target date"><input type="date" style={inputStyle} value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} /></Field>
      {isAdmin && <Field label="Technician"><input style={inputStyle} value={technician} onChange={(e) => setTechnician(e.target.value)} placeholder="Assigned technician" /></Field>}
      <Field label="Notes"><input style={inputStyle} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What needs to be done" /></Field>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
        <GhostButton onClick={onClose}>Cancel</GhostButton>
        <PrimaryButton
          onClick={() => {
            if (!itemId || !scheduledDate) return;
            const id = "PM-" + String(Math.floor(1000 + Math.random() * 9000));
            onSubmit({ id, itemId, type, scheduledDate, completedDate: null, technician: isAdmin ? (technician || "Unassigned") : "Pending assignment", notes, status: isAdmin ? "Scheduled" : "Requested" });
          }}
        >
          {isAdmin ? "Schedule" : "Submit request"}
        </PrimaryButton>
      </div>
    </Modal>
  );
}

// ---------- Reports ----------
const PIE_COLORS = [COLORS.ok, COLORS.warn, COLORS.bad, COLORS.maint];

function ReportsView({ items, maintenance, statusChartData, deptChartData, reportDept, setReportDept }) {
  const filtered = reportDept === "All" ? items : items.filter((i) => i.department === reportDept);
  const completedPM = maintenance.filter((m) => m.status === "Completed").length;

  return (
    <div>
      <SectionHeader
        title="Reports"
        subtitle="Generate audit-ready summaries of the fleet and maintenance activity"
        action={<PrimaryButton onClick={() => window.print()}><Printer size={15} /> Print / export report</PrimaryButton>}
      />

      <div style={{ marginBottom: 18, display: "flex", gap: 10, alignItems: "center" }}>
        <span style={{ fontSize: 13, color: COLORS.muted, fontWeight: 600 }}>Department:</span>
        <select style={{ ...inputStyle, width: 200 }} value={reportDept} onChange={(e) => setReportDept(e.target.value)}>
          <option>All</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", marginBottom: 22 }}>
        <Panel title="Status distribution" style={{ flex: 1, minWidth: 300, height: 300 }}>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusChartData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                {statusChartData.map((_, idx) => <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Units by department" style={{ flex: 1, minWidth: 300, height: 300 }}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptChartData}>
              <CartesianGrid stroke={COLORS.border} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.muted }} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.muted }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill={COLORS.blue} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel title={`Audit summary${reportDept !== "All" ? " — " + reportDept : ""}`}>
        <div style={{ display: "flex", gap: 30, flexWrap: "wrap", marginBottom: 14 }}>
          <SummaryStat label="Units in scope" value={filtered.length} />
          <SummaryStat label="Working" value={filtered.filter((i) => i.status === "Working").length} />
          <SummaryStat label="Flagged (repair / down)" value={filtered.filter((i) => i.status === "For Repair" || i.status === "Not Working").length} />
          <SummaryStat label="PM completed to date" value={completedPM} />
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: `2px solid ${COLORS.border}` }}>
              {["Property No.", "Serial No.", "Custodian", "Department", "Status", "Last movement"].map((h) => (
                <th key={h} style={{ padding: "8px 10px", color: COLORS.muted, fontSize: 11.5, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((it) => (
              <tr key={it.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "8px 10px", fontFamily: "'IBM Plex Mono', monospace" }}>{it.propertyNum}</td>
                <td style={{ padding: "8px 10px", fontFamily: "'IBM Plex Mono', monospace", color: COLORS.muted }}>{it.serialNum}</td>
                <td style={{ padding: "8px 10px" }}>{it.assignedTo}</td>
                <td style={{ padding: "8px 10px", color: COLORS.muted }}>{it.department}</td>
                <td style={{ padding: "8px 10px" }}><StatusPill status={it.status} /></td>
                <td style={{ padding: "8px 10px", color: COLORS.muted }}>{it.custody[it.custody.length - 1]?.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

function SummaryStat({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.text, fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
      <div style={{ fontSize: 12, color: COLORS.muted }}>{label}</div>
    </div>
  );
}

// ---------- Audit log ----------
function AuditView({ audit }) {
  return (
    <div>
      <SectionHeader title="Audit log" subtitle="System-wide activity trail — every add, transfer, status change, and PM action" />
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: COLORS.blueFaint, textAlign: "left" }}>
              {["Timestamp", "User", "Action", "Details"].map((h) => (
                <th key={h} style={{ padding: "10px 14px", color: COLORS.navy, fontWeight: 700, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.3 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {audit.map((a, idx) => (
              <tr key={a.id} style={{ borderTop: `1px solid ${COLORS.border}`, background: idx % 2 ? COLORS.surface : COLORS.white }}>
                <td style={{ padding: "11px 14px", fontFamily: "'IBM Plex Mono', monospace", color: COLORS.muted }}>{a.ts}</td>
                <td style={{ padding: "11px 14px", color: COLORS.text, fontWeight: 600 }}>{a.user}</td>
                <td style={{ padding: "11px 14px" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blue, background: COLORS.blueFaint, padding: "3px 9px", borderRadius: 999 }}>{a.action}</span>
                </td>
                <td style={{ padding: "11px 14px", color: COLORS.muted }}>{a.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
