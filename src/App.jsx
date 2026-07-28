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
const DEPARTMENTS = ["MISD", "MD", "HR", "OP", "RMD", "AD"];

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
        display: "flex", alignItems: "center", gap: 13, width: "calc(100% - 24px)", margin: "0 12px 6px",
        padding: "12px 14px", background: active ? "rgba(255,255,255,0.09)" : "transparent",
        borderRadius: 10, border: "none",
        boxShadow: active ? `inset 3px 0 0 0 ${COLORS.blueLight}` : "none",
        color: disabled ? "rgba(255,255,255,0.3)" : active ? COLORS.white : "rgba(255,255,255,0.68)",
        fontSize: 14.5, fontWeight: active ? 700 : 500, textAlign: "left",
        cursor: disabled ? "not-allowed" : "pointer", transition: "background 0.15s, color 0.15s",
        fontFamily: "'IBM Plex Sans', sans-serif",
      }}
      onMouseEnter={(e) => { if (!disabled && !active) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
      onMouseLeave={(e) => { if (!disabled && !active) e.currentTarget.style.background = "transparent"; }}
    >
      <Icon size={18} />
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
        height: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        background: `linear-gradient(160deg, ${COLORS.navyDeep}, ${COLORS.navy} 55%, ${COLORS.navySoft})`,
        fontFamily: "'IBM Plex Sans', sans-serif", padding: 24,
      }}>
        <style>{FONT_IMPORT}</style>
        <div style={{
          background: COLORS.white, borderRadius: 16, width: 400, maxWidth: "100%",
          padding: "36px 32px", boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <div style={{
              width: 46, height: 46, borderRadius: 9, background: COLORS.navy,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 6, boxSizing: "border-box",
            }}>
              <img src={CIAC_LOGO} alt="CIAC" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16.5, color: COLORS.text, lineHeight: 1.1 }}>MISD Inventory</div>
              <div style={{ fontSize: 11.5, color: COLORS.muted, fontWeight: 600, letterSpacing: 0.4 }}>CLARK INTERNATIONAL AIRPORT CORPORATION</div>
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
    <div style={{ display: "flex", height: "100vh", width: "100%", fontFamily: "'IBM Plex Sans', sans-serif", background: COLORS.surface, overflow: "hidden" }}>
      <style>{FONT_IMPORT}</style>

      {/* Sidebar — fixed width and height, never scrolls or resizes with content */}
      <div style={{ width: 216, height: "100%", background: `linear-gradient(180deg, ${COLORS.navy}, ${COLORS.navyDeep})`, display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, overflowY: "hidden" }}>
        <div style={{ padding: "18px 16px 16px", display: "flex", alignItems: "center", gap: 11, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 5, boxSizing: "border-box" }}>
            <img src={CIAC_LOGO} alt="CIAC" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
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

      {/* Main content — scrolls on its own, independent of the sidebar */}
      <div style={{ flex: 1, height: "100%", overflowY: "auto", padding: "26px 30px" }}>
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

const CIAC_LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAlgAAAIUCAYAAADG/FLLAAEAAElEQVR42uydd5xVxdnHn5lz7r27LF1EpCsoirEkGHvDHiMaTRZr1BjLG1sSY2+w1mjUxC7EghXcxS4SRQUEG4odRKX3Xnf33nNm5nneP87MOefeXRQUBOT5+rkCW+49Zc7Mb54KwDAMwzAMwzAMwzAMwzAMwzAMwzDM5oPgS8AwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMwDMMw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fEV5+dJCIcy33qLVcfvstc9+CIjC5k426s9Ejm9nGIZhgbURYJRJ66sGtgMhhFRKFV54Yejt9977wAtrahgrsT9sLJSeputh516ux58Hxf3+RMnvlhSxiL+nAaAAAAFYP9xWW21V5vt+q0WLFjUFAGzdunUQhivM0qX5Jlrr7rlc+V6HHX7oPkccfvgOe+29V9sdeuwgmzZtKgAAJk+ZQo/ddtukxwYNenPWrFnTAWBVeXn5kjLPm//5558v+vPZZxfs59Xbz3RRaLgRXvsfxaBBg6bt3mv3/TIZ37VSamRLEGcRcoschmEYFlgbWGBFeXxxyn+0ZkWRWbadDnmel916644diMg11i1axHzf/6mbQv9QqMHp/wjinniNiLhRo0bJW2+91f/ss89oiy22WPbb3/52wcCBA/X8+fNbA8CORx551FEHH9L76AMPOGC7nj17llVUNAER9XYUM2bMoJqamm8HPvTQE99+/fWLADD3sMMOK4RhGIwePVrnnTqUsqjY51oe508taukH/q4HADhu3Dgl40rvLglRQCMph1xklGEYhgXWhkd+jyySUhIRySBQWSEEEhEIIX5ufpgfJEBKxE2Rheucc84Rw4cP10KIYN68efD5559vvcceexx07LHHnbr3vnvvsdOOPdu0bbslIACaUBkhpLdg4QIx/NXhUx98cODADz547wUAmO55XnD88cd7NTU1Dbr9YEN3GK3mODek4P0xn229k8K8//775DJShRBFhW/T14EojuBnGIZhmA2w6kXWKJjyzZSniYiCIFBGGzSGkEwUY6S1RjKESinqV9XvPACA6upqj69e41q1srLSIyIvXbYhl8t1v+aa624YPnz4VzNmzAhcU+JCoWDq6+sVEdGixYvo6SFPf33sccdeDgDbAYCwhUSd21JsxuPUAwD48MOPjwqDkIIgMFppNIbQGBO/giDQRESjRo16HgBy3OyZYRhm3cMWrLVBlC5oNicLJQghCAEFEQEZYqvAaq6gc6XaQHAAgLKzzz778AMPPPCsX++xxx5du3TZylZsh/r6eu35PuRyOX/VqlXyuReem/LqK6/e9PDDD78GAHM9z4NrrtGyqkrY2HyuSg4AIBAlpBpJu+JtFHfKtj8niGOwGIZhWGBtBAuXbKCw7KLl2r8AGINgjOKFvlhUAQAI3/fRCiHZokWLXf/xj3+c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sLi4ZHohSipbR3WtkiB/ZSuu5/P5+oEDH7rwJ7JarVYw2OufGztm7OBU5fl446SUMgW7EVmwYH5+0KBBD22xxRY7AMRunzWug6VXI7BKX0kMVt3Sxx8fuFEILCesTz/99B3mz58/M5o/QhOGymZaFhdNTSX1pIKprQAPNRYKoTEG6dvJ30775S/3ab+hMgqJSAghoHfv3t0WLVo0IzUvNto8mUxxW7MwUBgGymitzfLly/GBBx5IC0axAZ5PDwDgjDPOOGLW7NnLbVxWUeB7EITa1eGaMmXKsgceeOAOANhmTcY08zMVWFO+mfJ0tGsKVKEQ9S1zD3VcpiFfv1a9CNMxGblci20HPfbYgNmz5yyIC7qFoVbKuj5Sr3gBKW4ua+zOhwqFAr399ttj/vSns38DNjuwkYroP0RgfWeB0XRA/j//+c+LFsxfsNieR9K2JTXhOYE14o3X56YFlrVgZR59+NFhLs4iDHQiaim2RChCJKVU8N577/0XAFrbHbu3GY7TJIuwMYGlGwisJzY1geVczjff/K89ly1dukprhemspTh1PS2utEGVKrwYhkprpemll166ekOKq1JLVkVFxVbffP3NcLsghVpr7e5VIV+gkSNHvnvqqacemXqev9ct3lBgaZUuBtlAXJU2e66tXTpw4xBYsbAeMWLEP61lROvV9HNsrNJ5XEnfbtSCQGO+Pm+UUjjk6SF/S1vINsT68vKLL99oPRU66TqQJD4Uh4SkRFaoTCEITH19PQ0cOLAfAGQ2cMhEbA287urrTq+tq6tzpSJskpUmIpozd6566ZVXHjvggAN+mRJWEjjmavMUWN9M+ubpyGweqvp6wiBIatNonQisyy677HsFVkkF9ub//ve/b5o8efJ0J6yiycNae3RJXzOl0cQBsAZdKwNl23fMmDF99iOPPHIuALRJTRrf1ZB5deJqdXFZjVqxUqKmRU3Ncw/V1dUVUueStEooTpk2RERvvvFGWmDlrMDyH3nokZddzFYssExxvzallFYq2g198803I0877bSdNoaFc6MQWKkgd+dWSNXBenITE1jCinc5/qNPatKNfeOdPZmirMl0LFMYaszno0SPd95991EAqNhYYvfcs3NS5UkHzp0z17a3iuaCzz//fMYDDzxwLtikjrUpUZJyET5k4zdVuvl30rOu2EKiVVIHa+DADS+wXIzSIYccsv2C+QsWumrixRa4dH0ok/ThM+n+eaaod56L/Zk2berknbp37/ZTW7GcVa6ysrLzrFmzp9pNo05b+Y1L2IjPKQkD0dpgUChoYwy9/vqIBwHA8z1/Y3ieYy/G448/+aDdZKO1itJbb40aedZZZx1RslngjMHNXGANjgVWHWF9njAM48nJaK0xn8/ryy677OzvEFhFvv6/Xnxx5fjx48e7OnBFwsokJu4oTiLV/sE22rQmcm3dgXrUqFGPHHHEETsBRNmBduL2vkNcwfeIq1KR1Zi4is/pkEN+s/1HH30y2rVeiGLGVFGPrJLGw4aI6I033ki7CLNWYHmPPvzoS+66qNA0EmeRFHp1ackLFy6YPvT5oX0AADzpbTbm5rTAClMWrNJ6M05gjR49epOyYLkxdtFFFx+2atWqOmNbbRRbKRpk98axKm6sTZs27Ys2nTtvvbG5k935DR48+Oh5c+d+MumbSZ88+eSTl7Ro0aKre57t8Yq1fc/q6qjZs9JKlW7Y0u6zxDJiBdaqVUsHDrx7gwusOKlhxIhbrSVOF80DqRINrq2QSRVoTb+S2LwkVhWJ6Pnnnz1vTT0P6/C8BADA0KHPXY2IsaU/HTuWFlmlrZ5cAdEJEya+syVAU8/3oR9sdPXKKsaNGzdo5syZ6t133/305ptv/iMANHObBS61wwJLAABM/mZy1FC0PlCFeoP19QaDgsYwCI3NLKTa2trgz3/+85GNPKjCtj8AAIC9eu21x4jXRzyxbNmy+khAhFoprRuYtEsb0rp03VBjIV/QhETaGBr3wQcfXHT++b93k+93xFmtK4EV/64LzL/22qrfTJ8+4xtnWSgUouweHVq3pko1IzXFMVgjRoyYBQDdS+pgeYMeHfRS2h2QZAlRcVNcshly1kVaV1e76q233rjcWu42i3oqscB6t9hFWOoucddo9OhRm6LAEu+++969aXdXaXZgY3ErUQCwNnV1dfNuuOGf+22sYyK1GdgCrLv7x1hj3TkOrR76sLtm6cbWRpfMLXbO2ZgElrPynHfeed0XLlw4wxiDYcqNRqlYq7g6v9JFzbtVujq+Lm6AbMvX4OzZs8e3bdt2q58wBkgIIaBru3Zdpnwz2cWU6aQoZ2lsXHH/TJuogcuWL5//l7/85dDVFZvd0CLLzuktfv/73x8CAFs7YcXuQKZo0vv2629rXB0spQzm66OSAURESEhffvll4e677/4vADS3g0q4SS6VHdjxoYEP3TJ92vQ5NvCbgiDUOt0Qs6jGVsOYgjAIjcu+mzNnzuIBAwbcAACd3LH+gKbIaxp7VSSwUvFW/tNPPv2PpUuWLknacVAySaikuJxWqTiqyJrigtxnAMC29rplrFiQjz/++MtOYKWDV+MJMnXdlHbiM7Loaa1pwoQJj/To0aP95iCyvi8GKxFYhU1OYLmF48QTT2w/Z86cb1w2ahKrUhLgXNIoOQyiUiUj3nzzvyVCZuMUkrZ/pKus/WMtP0Nrhj6SCCxKFau0WWqxNcu6CLWKXYQbOsjduXFHjBjxbxej5CzhrtaZScfepZo8J0lI6YbnDRttu7pYjzzyyE9W4NK5hf9zx90XhGGIQaFgA/ZNUixaFZfPKGrPZq1Xr7766vXp538jxIksEEK482ZhxRQLrElfTRpsjDF1dXWB0SYOJv/kk0++ueeeu+7ZeuutjwNbBiFlInWD3r/xxhvP/OKLLz5AEwVX5AsFFYbKhI0Uj6MGFprI7G3b9FBdXR29/fboYUcddVRv5z5oxGq1tuJqTYPbBVXH59V61Fuj7i8UCmiMaWhVKN0dOxGkDOpQYWDrYA0f/upUAOgiozpYGReQP/ipwa+kBVZpyn2yG49KEZhUJqXbhc+cOXPMRRdd9Ov0ZL25CCwVBYE3Wmj07bdHbTIxWO4ZfOKxp08vFAoUhkEc3O6smTq9008tRkopg0i0dMnSr4877rhfbIz9577juVwXVj94bmhaYKWfG130XJKmjUpguQy7o48++tdz58xdrpTCdAhFUeaoSYVQqKSDhevlWJSFl84wJMIwjOrZTJs69cPOLVq0+gnatLh4wrLPP/2ipnHroou11UWWf2Mi6xUR4axZs77qvU/vbpvAmBZr695mNhNcUOkXn3/xggtCr8/n6f33359000033QgAO5X8bJE78G9/+9vBH3/88XP19fXk3IFBEJh0IcEGMQKmQeVhbSjqcTNlypR5DwwY8FcAqEgtrGvbhHlNsgdLvyYAIA7O79OnsvvEiRNHuIDTOBW3qAFpI9k8OhJXqhBiUFcfVXIfPuxbAOjsLGJOYFUPqX7FXbO0RSIJWtVFQaslKdlxAbtly5bNevjh/57qxOjP0e9fXMm9uFVOY2UarMDyNwGBJaQXBbd/9MG4MZEV2dZSI0oVYqSiNiImifNTREjvvvvuLZuDJbNxgfXcIw2yCNNuqHQ8VkpgRXWwNqjAkgAAw18dfrsryVHUrLqoVUz6nFKxV4YaxCEWhV/YDOxQhVjI582jjz50xvoeJ+5aXnHFFdvPnTt3ha0wa4pKSViB5USWSrk683Zj+vLLL/91Y7fIbs74fAm+H621EELQosWLxsydO7f73LlzZz/3wgtv33LTTUMAYCoIAEKSffv2dfFPKIQwANB5+PDXTt91152v3HrrrcujDYoB3/MkCAIiACABIACEkECEQEhAIMBWNAcEJGMMZTIZb9WqVfTOO++8eu2119700Ucfvet5Huy2224Z+1nk5qQfO6fZxZZWs+tCIQTceOONfc44/YybOnTssHMYhiabzQoAEIgIAAAS7dwkARAAJCJAuvGtFABE8YdIKbHxz3Sm5fTX0P6kjP7ufo2in0cAgOg4hJRSKKV0y5YtO/bte+JD23btvmPvQ3rfXlVVtczujunnNl4NGCFWd1cBwF11QWKTEBpEBEII6NWr1zadt+naCQ0CoASSAAIhGld2eCFC9FxB9DMISJlMxl+2bPn8AQMeGbr5LkSY/A0BiDDaLSXzDABI+387L8UDp2xDWi3plFNO6bjbrrsdhYjgSR8Qo+deSgAJEhARpP23S0RDxGhedXOEBMB4MipOV0PE6LMIMFdW5u27/wEXAECNlLLuO+bCH0X//v2hqqoKdt55573atGnTVIUh5crK7Hm7+U6UXhAgAiBAyuaycvqMGQvuvPPON4hI9O/ff70cJ8P8lGTLy8s7AEA2WvSjRrDO9Jne8Vx//fVHTZw4cRwRkSGDYRiqhr7/0gwXQhVGLTF0wWBYUDooRD2lvv322xmXX375PwCgHADAFuLMQBSAvrbuBLGWLwkAruVN60GPPF61bOmyVURE+dpQqcAUBa7HjWRLrVfu65qiNg+hwsBWZP/f6/+bBAAdrQUrbq5b/Uz1y+lWOa5sRRzLZYPnk1ivVOxXKo4hDEIdhiEhIn380ccvukzLn9OCG1uwxo8/xjV7VrZVDqV28UmQ++jBm4IFy8WqPHjff/9UV1tn8vk8hoHCdN9BKnGnO0uFTXmnLyZMeBISt8xmg5uTnh36bBzkTqlyBqSLA96TrNwN3+zZPZsvvjjsMmM01dflTZgnDEMbl1QyrhvUjDIlvQhTYyUeI+lA+FCZIAhMEAThA/c+cPZ6tGLFiUFjxoy1fTQDXXx8Ke9FOrlJaSwUCgYRaeTo0f+ByKOw2bcJ21jh9Mi1eSqECPP5/BzP80LXE8taj0BKSUII7NmzZ8/Xhr92zwUXXPjsjjvu+GtE1KSJMpmMBzLabcVWHhntVNyTgYQAgCAEkQGNmZzv1dfXmxeef/6lww8//A+33nrrHUQUHHjggf65555Lxeab9bt7sZ7R3Gv/+99NJ5964nVNKpo0VUoZPyc9EgQYba0ATLQjRAnxuSLYc7bnjcIAEIEUAoQn3QeU7sDIWluo4dm5CxdZ+8j+F+01o/eOdnsUy0lPelJKiVpr88tevzzm3//+96DevXt3k1LSz9KqIeIxC5GowMTRG99Ts0mcSmVlJQEA7Lxrz+2aVDSRQggEIdxtBoNo7TPSPltYbJ0AgqmTJ/9PCEHGmM1zziNn3wUAifE4QLs0C/unLLp6Gw5bfJV23333bXfZZafzpfRIChkfZ2SBtZY3ez4SAKS0c0/acIeRRT35ugREAOMM4RRPLoIIKJvNZg7ofcDftthii/YAQOtDWNo1oFX79h06QaT8wRCAMWinyciaCBLAk1FYA3gShADyPE+uWrVy8agxY4bYM2TrFQusn8VuEIhIGGOEEALdDqeqqgoRsXzQoEHnDP/f8DcPP/LwC5o1rSgLQ2UIwRPSE9G87x5v+/Bg9HfnIhRAgGQQJMhsLut9/PEn0/pf1/+C444//oRp06Z9OGDAgIwQQo4ePRqTqQPoex6utYnLWt0CJ4QQtOOOO7bbbbdfHp3JZAAAjOdlpO+LSChC5PIzYKKjwdQ0nf6rRAASIAWAlCL2/QkpGzs+QkRKrQ9F4gHAKzqzaAVJ3jOeiO3K4XmekFKKoBBgp06ddt/lV7vsakXYz01grXY84CZ2tkQkpJTYvDm0btq06aH2foriImyRsAdEO6FJQEAgApJSyvnz5+effvrp2UQEzo2/uWGM3dwQQVqDysZX/2QEbaCr1b9/f0BEuPyyy0/v0qVz5yAooOd7wu2tnC4igvh84inWvjRpMERWhNlzRQRjih8QYacNKQT4vicKQYDdu3fvee+9dx0khKD+/fuva4usJCI47LDDDmrWrGk3REOIKKO5qGQXhA0Wa/J9HxYtWrSo6pprvhRRtimLKxZYPxsrFrldjbNaHXPEMT0+/ODDIaeeeuqAzp06twvC0AAIlFJKEABkn/jEPYEgoxCR6MGPLAyEaDCbzXirVq3EJ554rKZXr18dete9dw0goqBnz57Zc88998eKKtHIQkxr8H4AANChQ9fmIESGiKxYiQIahCdARE7ESMyUvLMkCUBWJGHqUFI5JZ7wouxEokYUQfE/iUw8KQoroJL/ku2ccEuxsELWfrCMmkJT04qmuZ/paprelYMzlzqRvykpjP79+wsiguOOO715my3bbAsAID2ZjGSC7xi+SJlMRqxcsfLtZ5555mMpJdTU1ODmOW8hxRZNiJ5HYxAMFT9dCJgolw1ovQIAOuGEYzvtu+++p4CLSZUCQGDqOY/uOxEARgobpJSxxdb3fJd05GbgZBYhBEGYmggFkPBACCE8KSmbzcI+e+/3144dO7a28aHr7LGprKwEAIDeBx7SpVXLlmUqJBToWYu7tchBapNq41mNMfGQnzp12mcAUNjcXN4ssDaDuYqIhLVaVTz99DP/d/9D94/cfY/dj/E8z2ilMZf1ZWKRIRBIQNYsLW2wJcpkG6m1JmOMyGaz3ueffz7zqiuuvPC00844QwgxtbKyMiuE8CdOnGhWs5JQI8IKvkd8rc7K0Whge8+ePQUAwI47dq8oLy/zgaDIhiDBTmpSFh+BdRs6B07Do1+74UcAQM4E41ySqxfCsbCKjq3YEpnL5UTHjh2/T6BumvoKPKDVHv6mtdl11oODDz4y26S83EdMb1QiNzG4ZBEscQ0JSQAAK5YvnwIAK617cDPd7Ut79wmQ0G76yAZYyvhxjXYmiRWY6Kd/Dvr3709CCDr55LPO2br91t2M0ej7ftrgbQWRSDZuqcN0Y+SrrybiggULSEoJYBBIY5FudOebxCBEv5fJZKTW2rTv0GGPfv2uPdV6Ltb5Wtnr17tnPd+3tSg8ECAikWWSc2gwRdpIiEWLFo2Mlg69GY9pFlg/K2xjZhJC0CmnnH7Qe++Ne/XYY45+oEPHDlvbQnXSz/gCQMYmZxcz4HZLiDLOfgEECMMQfd+X9XV1+NQTTzx/wAEHHP/AgAH39+vXTxNRmd1xN2a1Sv97bQXB6h5IIaUkKWXpewMAQNOyphUChG80AurIUOLiydC6Z2RqIo/jo0rioaRIspdKLIOr14N2Mk0fFdlr6mKwJEiQInq5X8NSE5idoX3fh63abLXa67Npx2aZBrc4iU0S6V37JiMkpdQ7ZHO5cq11PMaEFVckkjEAFO9bCI3xlFL49eTJX2/2c5cgm5cm4pgrtwlxz0g0GmTa2gtCACilxE84xwopJe3UrVun3Xbb5VSbQRqJJDuvRjdZFhkwyWYHGmOAiAQi1ldVXX/fmDFjRgCA0EYTGheiSYm6ElHKXmTtTuYzYwz4vg+9Dz70NwDQpMHD8yNPEwCgTdstWwoBgGCE9DHWtS4cIppTE5FFREBAYvny5fDVN18tBACoqanh4PaNGC7TsBZWKxt31fzpp5++8rDDDjuvTZs2zQuFAqlQked7UkoJSbitBIzdg267FLln0AAYNOR5HmWzWW/ixInzH3300f633377kwBQv8suu1RUVVUhAGhINuW0GkvUjxFUDcQVRjnQWQAIS3+vXccOrTzPy0QPfgZIGhAgIG1VSAuaRDOlrF0ySZX+juOMPzcpgE+JaYLcnpVsSnOyUEhrHUwvEklSgYyVKCKCzFCp9c/9uxkiGiFEPRFJF2/381t1NwlxRdE48A4sKyvLhkGI6KGId/PO0pIeqhKADIHv+6Kurm7x3IWz30xbwza3uSsWVlBsvRENfioqFYPxfLVBbCOCiOj62277XYcOHTorpdDzbBE0W4YjuueYPPvueI0HRoWYLct6kyZN+vSZZ565sV27djsefPDBezRr1rwlGSDw7PUQAoorIdgZw04bmUxGGGOo/dZbH3Lnnf/6vZTyCTsX/NgrIjzfQwDIIOpuTsSKkrqmZG8QpuJ2CYn8TEYuW7ZsyuAnB38LADBhwgS2XrEF62dhtcJLL730kM8++/ztE0444Yo2bdo0D8PQeJ4H0pNFj2my64iCRaNATAFoCIwxoLTCTCYj8/mCV1NT87/Kysrf3H777QNGjhwZbLHFFk0///xz+B5xtSaL0prGVgmXsYOI8pZbbu3/9ddfP9ajR9ftAIB69eoVj5EmuVxrAsgAUDQhkNsNQlF2ZHrWliASi5KdMLDIlxNbsLDx65+OWJdRQHM6xEwUX3eUmNTgSg3zSPzadcNaF7dsvaVoRLC2njx58r8///zz4b17995JCIGbdGFKgpJrTelrvsnsfjOZTBcpJdh8VRuDJ2KLpQ32tYIagKKQI9BaByZvFluBtfkuRqL0eYNGIjVT8XmxcP3pcLFXu3XfbcvddtvtL57nSSm9RETFFp3oeRY2q1CIKAmZCEF6UoRhCK+9NuIVIcSiu+66653PP/9yTCbjCwRFce1Be01cCIGUUexTagoTaBDLy8szv/nN0WcTUcbzvHWy0YrGZvNmvvS6u41f0QvseAbrAkWyc6tAIQBatGjx6ZQpU76yoSossFhgbbJWKymEQERs/fzzL9x8xRVXPL/LLjvviohojMGs78t0kGG6LEHpvCZIgjGGCAhzuZw36auvFlZV3XBF3759T584ceKne+21V3nv3r1zS5Ys0dZ6hD9wflub3xHV1dWyqqoKjTEtHnnokbvPP/8vV2/Vtm2fZs2igOJ8Pi8OOuggAADo2KljSyHAT+JBUx+4uqDY1dWylKVCChEA6PvWfBJuYpXR353IcgkDmLoX9r8ktwCtuzKa1EhTHOReWVkp7ELekYiO2HnnnQ8YOPC/w84666xjrcjaZNxpxY2+ktiSaKyK+FYh4sZ+PvHxbbVVu7L0l4qGiYwC36Pgd5mcOAEorWj+/Pm4uU9maYtueiF38xelYxo3XOYgCSHo/MvP/1PHjh13DIIA3SYAbQArSrc5w0gUAQCQBEIJWmv0M76YNm3axH79rn0GEYUQwgwdUj1o2dJleemBJEICSCVJyGhecA70dMy4EEIopXCbbbrufsMNNxxvC5L+qDXThUv06NGtrGXLFq2gaJsYnRdKjO+PG8iEBOTcl2jqgMszsMDaVHEWHSEEnnvuucd+9NFHw/v0OfrKFi1bNAuVMlJK4XmeACnB86zSsDuN2GKAdiLzoh22wRDLyrLSGOO99OKLo39zxFF//Ne//nnHgAEDlm299dZN3n//fQIAZV+4FhaoHyyuiEj07dvXtG3bdpf/DX998B9P++P5zZo1k4V8fpXK5wulv5ArL2/m+74AASQ9ACFFfO4AIpXRlbjtGkzqUkJjiS+2HEOD43cm+cQwjwACQaZr96Tri8mkgrxEGdW/QbsztSEXZEslazJblV43ImqilBJBGGD3bt263HjDjY8OfGjg2UII8nyPNrkWO0JAUn8tvvOb3m5HROEM1iZaVEAOMalZ4izHaCPMCoUCDR8znCe11YFOU0XXkwTFcZP2ulMmk/kpBoz0PI+23LJLuwMOOPC0bDZrawumHk8sdv27B50gqhVFRICIYuzYsYNWrFgxDaLOEuK+Afe99e3kbz/IZnOCyJAUCJ50Vm2ExP4tk5p9BCCkEEIIyuXKyvv06XM+RH1m6cdIUFtxHXzf8xAp02C3UFTdJtoQChJJfCEAhGGBxy0LrE3WauU5i86QIUNuuvnmGx/v1avXHkppAwSYzWRkEm8ESS2rEpnjnhOtNWgTYq48602a9NXKftdee/uxv/vdGdNnTX/zwAMPLDv33HMz8+bN05C4BH+o1WqNfy8tIP/0p7OOe/PNNwcfceRhv9FaGwCgukK+MHv+/NrS32vXrm1z3/fj4PK0UiJomM0TXxeZxGYVLfTFK2jRufu+T99pmbFJiy4uI52eDbLknlBU2iFZNKJ3ad68RTeIqirHKexaa6WVhlw2J2vr6vRW7bZq9cdT/njXsGGv/NNok62qqtroXYZmtYMBk8V0EyMampGBSnqQtEmxgkq6Gli2V06cXEgooJYnttXO/rLYapUUO/kBW7Z1YNm56frrftulc+eeWmv0vIyMg9gpjmYtaokT1bcDINBUVp7zvv7662m33fafl+3mUdTU1EgAWPHSCy8MXblipfIzUrh3ikMV0lOFSUpU2CK9IgxD6t69+6/vv//+PYQQ6yT5paxsdcb6aFMYC98iN4F9vrXhdZsF1iZrtTJ//vOf9/3ww4+ePeGEE65q1WqL5kEQGN/PSCAhMF3VDmzhTAlxHEhUyI+AyEAQBOD7PmWzWe/ll1+aekLliRf+6447rrvwwgvntWrVqqktGKoTm9cPtlytMZWVld71N1yPxhj5n//c3e+WW2585Be/+EXPUCktolAysaq2dtWSJUtWuof7oIMOIgCQzZo1axp9zZpAsOQgBRRnDK5mt7waaduouBSQCsHyosXVWWTSbxkVii8uboqAYCCq5C3IWhkFgfSiebu8vKIDRO2GYOHChc4bsbIQFOoBADIZX2qtje/75UceeeTlkyZOeKrPwQdvZV2G3kY9oKl0Adu0H/e4bSWlpy6MC9Sv7gIQO1CsMBXf/UDGiXVJDFByFde7xUREGovKDz70wNNyZTmBiCQlgAcSpC1hUHrMaO+9QQSNRmitg08//fTGb775chIAiJqaGtO3b18iInHTLbc8NmXKlJG+nxGYmijcHtFVdneHk8TSSiGkwIqKirIDDjjgSgBo+WOtWMWn3ciKTLarB8WZg0Wil0Dwur2JwFmExRmCmUGDnjjviCMOvbZdu3ZbKK2MBClyuZx00gcJwRgCIay5Gm3gj82OEyTAoAEySLmynFywYAHcd9/9n95ww/U3AcBru+66a+6ee+5xs5aBH9eZIo73XYP9pki19mn/1ptv3brvfvuems1mQWutPel5xm7ttFLLAGCFEAImTpzoZrWmYRC2Kf5wtIUY3OMvirK54lg0Z+VLW5YMFEUQCLEaw4tXOgvJpJ2Hu+xFnVtT2Yxke19AJKziwFH7jk2bVjQHgAwihm3btnVbytr6+sIqe4IkQEgkRK2ReuzY8w/3PTqowyHPv3KOEOLLVFbRRrWMS5IUX1tKC08sEr9ytbP8RiqxGjtXmZxNVIgxijFDg4J8gmwmA9tss42YPHnyZj7LrWZ/bec1EnYqoYZTTKFQWM93Npp/H/nvI6d06txpH600ep4ni2qeoUyN5ZKOzRTFtX799dcLzznnnJfTCQ/JD0Pta6+PeKbnTj0Pl9KLrJ7pxtDxEPOSjGRrEZdCyigWa5tD+1/X/wgp5TNUTZ7oK8yPPe+0WCQrqhq1bKVm+Uwm4/+09kWGLVg/cIA7V9nee+/9y3Hjxj15womV/2nXrt0WVnRIz/ciq5VEQM8VHxf2YY8sWJha+rVRAIIgV5YTb73xRnDkkUd+eMMN1/+n+ZbNPy0rK2v52WefiUbEFa3LafO7RGRlZWWvzz77bGjvg3ufKqU0xhj0fd/zPBmXVSCkOgAoCCGgZ8+eYOtitQtCtU38uXE8jwdeylXoeR54ntcgMwZsb0JnpzNQMjeRaFRgCUrNlCmh4LwEmGqxF8dQpAqbUtoOVhKmnsn4TQCgtJp7fV1d/WIAAIECwLjWLEKGYag7de6095/+dMoLz1ZXHyeEQCnlxhmXFWfZU8lAEWn7xSbz/KOJbj41mL4il7PR6f4ntvI3EGQyWfnrnX7twWZOgzAGBECDgHF5OmuxEq5MQ3Ity8rK1ttxuczBrSq2arvv/vv+NZvN+gYRo6zAVGwdoHX5SltoPmqFYbQBRBRaa3rjjTeeqa2tXWaTNxJ7lHXr3XLLTW9/9dWkSZmM7ykVxSpYjzLYjlxJvoyLNjCu6r2hJk2awO//cPwfiMiHyh/XstHzPIyjVjEq3eMOILIkUvLsChFZIO1NIoOtAKCZDW3gOlgssDY+qqurPSklGWP8W2+99ZwnHnvixV//+td9gcCESqEQ0kvc/DJps+ClMjvIJAs7IgQqoFwuB1JKccMNN6w8/MgjP/3000+HN23adOrKRSt1oVBYCQD5lLhaozIKa7ekrl5E3nDDzSfceeedQ3fZZZe9lVZaCik9zxOl7yGkKABAoLWWYRgKIoJevXp1yOayXSKrgUwb6pMsrqJm1umYq+SnDRlAQBscn3gF0XW6bjhCxfcNYDQYv4ocrAJswE5kIkuypqKdo+fJpvvtvntL915aawEA9atWrZztPtq12/E8D7K+7ymlTPPmzbv99phjHn/vnfeuQcRmG2NcVnpyljYQeFOyV5WO6UKQD4u/hMnOHwjSce/SJj4QAPhZvxzLsP0mefbrQ3BHgeDxJoRSGx0RJ6lgHAXgdoPri/79+4MQgm74903Hb9tt21/YuldeHHqEAGRsBXYy4CIMEQnQIGiNmMlk5Jw5c8ZfceMVt0kpdSPBTQQAYuXKlZPHjn33jkKhoNAYGSXmGSuuhO03n2yXkyAEAb7vC2MMbbvttkddf/31R9tCxPIHnC8BAEyYMCMMwnCV3dA2mL0x2SpEz7AvQUghiAiCMNxuu+222xYRoV+/fiywWGBtVAgikn379jVE1Ob1/71+73nnnTdgm27bdMrXhUaCJ4VNjSNj64+4Tu3YyDRtd1FhGFIul5OTJk3CY445ZuZ11133qed548vLy7+sra2dCgCLrLgqDWb/PpH1g83AUb9Ej4wxZc8+++y155//l0EdO3bsGqrQyCiaqThrxe7i8vX5vJ1Xpavi3Lp162YZz29mZ9+GRXLignjFg6q0V5YtKB03vKZkl9nojlAIj75z5Nr2PEWVvIs+D10NxdSBRcVRiaBN557b9ygRs6o8l5sLAIA+AfkEnvSiWl4SwMt40hhjMplM07322euGyZO/faRnz56dU/WyNviEFzfcTt0jsYk/6vX19ctsdpsAiLoIGFu+W0Bp0cjoy0Ybatqkacvu229/4OY+0ccWY7G6qUUWfztVK2o9Kixh+/w1P+CA/c/xfR+klOT7nrVAguuNFRfeTJ8ERSVYhNYaRowY8VLt/NpF39EOiYhI3HjFpS9NmTJ1Tq4sJ4wxYBCgKGZdkM0kjCZHI6LUYyl9YYwxTSoqmvTt2/c0G4O51hYkGzgPdXULVq1YvmIyAACSLc8Vx69KkC47u9jqLowxVFZW1nnfffftDACw0047scBigbVxkG7QfOmll/5q6uTJww474rBzs5kshmGIftaX0pOJ5aJ0WbI1U6QEEMIDITwIdUhICGVlZfL5559ffuihh44YPnz4iIqKJhO01mPy+fx7ALASovILpZar72vYvCb70sbeRxCRjCwrTbYcPXrMwOOOO+765s2blmmtje/5UcIVRYuUszK5+Bwiit11Xbt2BQCAjh07+s1bthBoz1/KhtnF6ARP3Fg4EVnx+9vYICxJmKSkE1ramtRwgCLa3WX0ntZzlGQ/FUWjpdp+FMs3gQYRBLRuVtFiZ4CoAeuoUaOknQSX2eNOUn2ki9qQ4HmeJCJUSmG3bt3/8Prrr798wz9v2EcIgRuL2b5I+wI6OV0y2W86IeDLlq38PCgEBCCEUgaMsbWBCK2fRQC4dHYRBXVL6Rnf9+U2nTt32+xn+lQ5hnQvx3TweNS+yjaDFpSygOv1Mp6JSBAR3H/PgL5du3bZOQyDJKcvnl+Kk2bSfaiREDPZjJgzZ/bX11577eNEJFZXrd+Ve1lQV7dk3PsfDCG0yS8YO0eL35+wQdSf53lSa02dO3c+/Kqrrjr0B7bTImOMAIB8Jpv9BlJGw6SCrt04SBGXoXHiDACwXbt2cq+99m3C8oUF1kaDExyI2OTlYcMuuOSSS9/cplu3PcIw1CCE8P2MKBINti8XknVBYUpA2NgPrUPKZrNy+fJlVNW//wfHH3/8P+fMmVNTUVExsVCoH4aI7wHAKkgKh/4YMbXGmyTnEjyp8qT9Jk36+IUDDtjvj0opBBBR09ToaYXS+GwnJpYuXdJg4W3durWoaNLETnYCUloqKZMAiUswblRa6viz15WIrJCNp/qiz3RlGpBKLpvLILQTpGv6XNrbMOlFmD7FlGOTkJo1bQ5du3Zu6QSWIwwL+fh6yMYfFs/zhOd5whijO3TosMsF514wdOjzQ88wxnhCiI0nLkuUWhGLFquNLkB/dc+G52XeCcKw3pe+QC0o6lGXtBmJugWkeuhBEujcslWrzgDQxFbi3tx2/JTawNh4IywaE3HvO5sYgoSJVYcAMhmf1tN9JQCoOPSIg0/I5XK+lBI92xvLxUG5gHWbvVzUZB4NEhGJse++9+z8+fNnAICwLca+y4Jk7r7j7kfmzZ8/w/d9CcJg0iuCikRVlC8t4tY8NpwCy8vLK47p0+d8K65+yIZKAgCsXLlySXRMMtGQlHJzpwrBpudnKSVks15PABCVlZWbfRFdFlgbeIJ2Ad69ex/Zbfz48U8fcdhh97Rtu2VLrY3xPN/zZJKWDLbcAiVrdxxU6bzyxhhCRMpms/KdsWOXnXjiKf/pX1V1cdOmTceWZ7OLg7q6d42BzwBgKRRXZV/bEgxiDY0URRY6Y0z2ztvv/Ottd9z2bI8e2+0TBqHxPF+k461cs1dR2kQZABYsXKgAAEaNGgXl5eVkBZa014lKQxykq4aM+J1H6+SUBLR/TzxqVmCt8UTuWl6498SSxs+uqTSJxJKVLuxASJTL5WCL1ltk3FvachRQCEMdT2hpF6qL80pZ5jzP84wxumXLllsffujhA98aNepfRNSqqqoKq6urN1hwtWjEghH1YizqDrTRW7CcReKrrz5fkq+vDzJZD0DYFNRUmySQyYLs7o0AkgBA5eVlvbfbbrvdOWYl2UAiYlHtq3gxKO5ABSAErY8kQjsn00MDHjqsffuteweFkARlpDGly1NxS5zoRUBkKJcr86ZOnTr9vnvuGSqE+N5ek65p9Kdfffrt6NGjR9vWSyIKmBeQ2jvGtZOlKK54L6QUWmvq2bPnvpdddtmeP6Yu1pQpU+q11hDFpGAiogQktQOx6Pjj+9K5c+ejAKCcA91ZYG0wUrWt6Nqrrv3toEcHDP/Vr351rBACtdbo+570PGkrkicPcOJmwjgTjSiK+whDRdZ6IZ988slPDj7kkLPfeuuNOzt27LiwtrZW5cNwugaYAQArrLj6voB28QOsWdTYhGUtdG0HDx784Flnn/Xvrdtv3TafD4yUnhSplGRMtcpI/T4IEEIpBcuWL1sJAPDNN9+IZs2aEQBAq1atfOnJBuahxLLndp0yDvpPt6spWuvXoiUHNSIU0ru9uJ1Eql5M3JOO0EoI2zIHk5oOBFHZhg7tt24gghYtWmLidjpkYzJMqq8kJdmQtkeYp5TGslyZf+D++/99woQJg48//vgdbJzfT/6MeeBBaaAvAgBuwnvdJ554on7F8hULoocUUx0Ekhpo6abe0ZATIghC6tSpU0Vl5fFbAmy+MSuUBOMVW2VtL0dYjYmdiMR6yCEU1prYrPfBvf9RUVHhgXC7LixOjJFRSxzXAULazTAigjZKfPLJJ3e/9957nyDi91qvAACuueYaKYSAAQMG/GvunLnTc7mMMBoIjQRCtyMja913JXgwGWhEAhGxWfPmrfv+oe8/AKDJ2lqxampqAADgvffeX1RfX2/8rJQyA+B5wgpgmYzj1F2RKRdL9+7dWrZo0SKXDu1gWGD9dBOKdQkaY5o8/+zzN//jskuqO3fpvF0YhkZKKXzfF27pbayNS1JP09YoRwSjNWazGbl48WK65ZZbnvjjH/94aosWLV5r3bo1zJ49O9+6deu5rVu3XgIAddB4MPuaGh7EGvxc/HK7wT59+uwy5u13hp144ol/ymZzoJTBjO/LKAjcue4gduWlqzhba5aorV1FM2dOnw8AMH78eGjVqhUBAFRUVBT5/DHduCuuzi7jAp9Fvc1SliVnXXKZX/EuWoiiAHEXgyWo2KeFRSasVK0t0UiFctHIhS8Z8c2atRClE9+0adPDVStXOetnEnzqxgNBiXAkkEIIKSVprbFnz55H3HfffS8PHDjwiFQfw58MTAJLShbZ0sl445+Yq6qqiIjEwoULFy1ftnJstNB46KX6KhJhgwK3SakOpKZNm9Fuv+y1uxACNnuXCtkWUiBBUlIo2W1S4h9LGTeVXrcxWBSJFLj33ntP79i5475aa5PJ+LGX3x1Heooq2RxgWVmZnDF9+oqbb775fzb2SqzheEJElKNHj/7yiy+/fBFAChIaSRggklYqRVNrXDEeZbKRjMIRRBiGtG33bY+95JJLdrWlWtb4Gk2YMIEAAN56a8RH+XxhlvSkIIGU9IjEokLKWGKGU0pDq1att7ziikt6WcsdW7BYYP10VnAi8oQQeOihh+74zjvvvHDM7469sqJJRROltMlmszLeGWBRsQGIK0NbFeJcaEREREjZXNab8OWXCy677LKLrr766ouOPvro6fl8vnzp0qVhZWXl0qVLl/pLly79BQA0T4krhNXHX4nV/P37RFm6dx5IKemcc87pds899zy03/777B6GofE8jzK+L5LWFxQHfrvdEEKqR6AnyTZ5qw9CNQUAYOutt6aTTjopEljlFa1KD6mB2JFo4zeogdhJSpFGf3olFhYbwtUwv9oGYsdVYchEqlKIJAhWRJ8X78YpvWPHJK6ukdGezfoNvjpjxozaJUuXGESUTigWxYCUhnvZOjVCCJHNZoVSSrdr167773//+/urq6t7/sBg2HX/YMQ7h+RR2TQkQbQnWLJsyXRnhQUEILvwEa1+TyKjmB6x006/OJKImtmabrwg2UsmU7NTNMalda+uuTn9BwxDat+s/RaHHXbYGdlsVhhjUoHcEAtnIAREWwjHih2DJrJeaU0ff/Txfz/55JNvnBBf0wOwpSHg7rvv/d/cufPqslnfExLJeTA8mSpFg5BYsCjeyAlCwlatWmX+/Oc//YGI4vILa7ppkFLCtGnTZi5btnxRNKbTOx+ZSpJOxbYaBEASRGiaN2/eYr/9DqokoszafDbDAutH7Yyi4FdhLrvssuPvu+++4fvss89hQSE0ZAil8KVJb4VkXMvXKoakIKbzu2s0JCSIbC4r/zd82FtHHHLk7x599NEBlX+vDF555ZVsJpMJKysrV9TU1LQ48MAD/15TU3Pf7ysrDwEArKyspEYWi3X1MFBKUEKnDp1O6tip46+DINCe5wk/44koal+mezDHvQCxpMokIjpBWYsKZwJEMVguLqm8oryNnQggaVNiqyG7uBeUSV138T1n3KDjs2hUYCGmfRvRDFhqg3HiqjF3JEiILZPFtz76/IqKZrlSC9bMmbMWEOFCKaUgcvvpSLy5el+rewEAZDIZr1AomObNm2/bolmLP25QE76T+LLRW7CpWHMIAOCll174avmy5XkhwEPU5JryRgtzEkeZPqlMlIiAXbt02fGGm2843s0Tm5eMWk3/SWmro1O63TGUdtBZ53O0EIJu+vf1+3fp0mU3Yww5b0L0AzKOyYht1KmUZEJCKaVctGjRlH9d/687bWeKtTpUa8USr7768hsTvvhyiBBSIBqQPoBNsLZrgDVgYTTfublGeAIy2QwYY6h9+45nXH311QesbV0sm0kYfPvt1x8REaAxwk1QaDuDYOwuTTbTUZ96KbQ21Klzp76HH957F4C4YCvDAmv94AqHCiFk9eDqq6+4/IrHtt9++y6F+oLxPV9GRdpM0alHz61MFl6ZbpEAEIYhZjMZWcgXzFNPPfnAb446+rQ5C+e8f+CBB/o1/64Rp59+emHZsmUrampquv7rttvufuaZ6r/84Q9/6NaqRYsdAICqq6tXF9jemIVqTQPgG41g2mabbbp70iPf98E11bP6qmhXWFzUrtiK5/s+GK0LKxauWAoAUFtb6z4jU16e28JOcLE2cvFJ8bsRJkGaRQdMsRty9cNuNWseIRVfHru7puL3RIlFb+XS0ZPq7lC0K0xZn5oAgPB9H2t69iQhBEya9OWsXK5slv2B4hLPVvWVmvFicYeJWPV9n7yM3Ce6tP4Gt5ykLRP2hq2PNXTdKwQhyMbNjFqxfMWMTCYjUBhKhJUrBWxFLmISsBwFJWOTJk1yx/72mCOJKAPrrJfcpiNOqcTyjDabEIUEKZLxi7HBfb1cnjhzcM999rkwl8t5QIRR8k3SpSEyFosSQeLiHUlIKcXYsWPfGj9p/DxEFK4Ew9oPK6GfeOyJQQsXLAwyGV94HpCbKdI9CqMWU1DUrUnaNhjNmzdvffKJJ1amMgrX9J4IAKClS5cOyefzWgohIbKuxjGsZJyoSrXQsWZopRR26dS55V8uuKi3EIK+L8CfYYH1Y3ZFXt++fU2TJk3afvrp5w8f94fjbmzeonnTQhCaTCYjpRQAnojEBiSB2a7iQtrvHVdlDwLMZrPewgULVtxzzz2XnnrqHy/2PG9O9+7dc6NHjwYiCh577LHCgQceeNBbb4566pJLL63ccqu2fl1tHWbLsqsAwKyLifH7vub7PgKA17lL5+aNzYpSYhK8b+c46aLPsMiSZCdiDAII6gEA8vm8K23sN2nStLUTVemaOg0qp5dOIU4EUZJ2LEu3yQBAghrty0hFejKq/m5X1tiYngQ1FwuouGREUpI/PbsCAIDniaYAkCMigKoqEEJAPp9fnMtkl8S6Sohkwo13tZhYhtDGtaCMA+Bd6cu2W7VtBgA+/tQR5unL5tq2YXFnpk0oGInsPV325Zdffmrdw0J6LnPQmWMxtZInj0qU6YnUuUvXPv931lkHbywu2zUQI+vpGDGJx6PUSmBTp7F0m5dbt9arf/7zjj5du26zXxiGhkjIJCvXNnMXSVX+pC4VgNYGfT8jlixaNPfhhx8esDaxV42JdkQUTwx+4tNvvv3mLc/zhQrDOMgT0dXuQyBX2L5BWEPUFqJTl859zzjllN3tOa7RmuoE0RMPPTF73rx5izPZLBhjknklLUet5coFXghB4PsegBD0q51/9afdd9+9k+d5uAlYsTY71/ymLrCEbbhrrr/lll9O+uabF3bddefTicggog3wFgCSQBBFhQhdU03EBm1cpJSgtQatNeZyOW/y5Mkzr7j00lOvuuqq/4wcOVIbY7IHH3wwCiEKQojMbf+87bInn3qypvfBB+4ehqFBrcnzPVmWzRRg/VnZ0wPV/dmiRcsWreyniaS4ZtSvS9pq53HyX0kRvXQmSn19Pj9+/OgwJeAIALKe9Fp+19E4B4MTROm6VIkjNsm+a7C6I6jG1vy41GtcyDmyWEQeReneNeXikA3LRVgBhKkMJWfly2ZzrQCgwp2/M91L36uLF3eRitmzCivdXxEpecXGNTsZd+rYyd9qq628n9JNqLUuPn03zkvcsptS8pHWWgIAfDL+k/uWLl1WL6UnQRBJD+JG66uby33fB0SDLVo0rzjjzDMvIiLYmK1YLvvZ8zxXT209HmdieQXhATWaKJJbV3MWAUCTo4464pzy8rJsNDEL+1y6jLlUhrMVWlFB2ag0AwCID8aPH/Haa699DBC5+37EFkQAQO1Lz7/0QF1dXZ4EyKQSFhaVPiYhbYhq0hLCts/BZs2atz37vP87Z20saba9lnhz7JuzZs+e/ZoQAoxtpYGUfjaTWAuiZHOYyXhSKYUdO3fqeestt56FiBt1sDsRSc/ziIjk5uSi32QFVroqe/Xg6hP+fsGFz3Zs335vpZT2PE9mMhnhedK2DhRFeXe25YZN7XemZwlaawIAymaz3rhx497ve3LfEx994olXLrzwwlzv3r0F9SM9cOBA5ZO/a/Uz1U/95fy/3Nqxfcc2YaiM73tSCCl83wffz/wk17VffOzQChBsjJSIzP/xHU7t6m1mJKWKfKXLDwAAFArBqvnza5UQAsrLy8m+f65JkybN3cONjYgrN1UX1aWyE1SDYqGNDD2Ksi4buE5dCJlwmYcCbfsMTIkrSHd8bvAxCFb8GGjghPU9vw0ANCMi6NevX7wQrFy5Iig+1KjQknTv50QLJS0uXKkISNVjymSy2W233bYitv79ZAashp8VZ3qmqndvMjspW8Po2qprP1y0aNEbvu9Dka82ZbW0SRtx3B0igJCRW2WX3XY76MH77jvhx9QvWs8LkbDZz54xBqqqqjAltNbZtC+sq93NhWDLmYAo3hGKdaTtnPXqtlvu+O2223Q5IAgCAhHdNHKfDakOENJZoqMYB0KkTCbrLVi4cOFjjz76yLrInnNj4I7/3PHGxx9/8lE2kxWERIhoN+Jp8zwCiKSLBSRxUUIbTb/YaZfDzz//7ztLKdfGkiQAQA0d+vwz+Xy+XgBIo4mQEBApmubidSvyPCRFVyUIIQQR0u6/7vV/F1103n5SSrOx9URN3Xs0xoAQAu113yjairHAaoTq6mrPBio2G/HaiGv6/K7PI02bVmyjtdaZTMZzrVncxOsCYONaoi7bngQARjsDpRSJCPnCCy88v+eee576yYefvNerV68m99xzDxGRFlXCP+6Y4057/6P3n6nsW3l8JpPFfEGjE1SueGcm4/8kK9fEykpBRPCrX/1qy2ZNm20ZWVNc6SeMfaDpys0iJTYpLuWdqI4gUMsAIHACgYigDMrKysrKmkCidCJbkS3Ch4RxFegid2HJK4mHahiMToT4fdY+EQe4E8jiXjDxSpqOoWsw2J2P2Fr6IgGUabXzzjs3K/3ZlStXhnbBFunPiTPYiOKddVJtOjpGLxpvLsdxywMOOOAXP7WJPF0HK16oGoiqTerxJ2OMBwDBu+++9yERgZBSuGBkG06ZVPqPzy9y8wgSAhGhvLy8yW+OPvqWX/6yZ/eNza3iRMjJJ5/e68svv3zqrbfeeuToo4/uY4zxUw3FxTqZ9EXUUlSk2uWsR/nvrFctf3P0ERdWNG3qCRAoBYnGwk7Tud3SPreGkKSU4qtJEwdVV1e/vaZ1r9bEiiWEyL/44gv/qqutWyWEkEZH6z8lk3ojsRdxrKVAg9i8RfPOv/vdUdcSUfmNN964RkFsbtNw7713jZk8efKUTCYjjEFCLN5nxmtXKskGAMH3fYGI2LxFi7bnnnt+FRE1tyEjYmMb08OGDT9r9uzZjz/2xGOXAkBXJ7RsMeafrdDa5ARWdXW117dvX9Ojx65dP3j/w/sPPfzQG7LZbBNtjPF930vvYl2ckZSpfk6QdqVbt5DWmMlk5MqVK829995753HHHXeWlHJKx44dy8ePH2/69euHUkq6+oqrD7jn/nvv/VWvX/XI5wuaSArfj8p9J8aJKItxLR/yHzRpVULU3mWPX+3RplmLZi2VUqnidA0nLSeK0g5GqwLiRamuftVSACjqSN9tp24VubKycmcsB5FyiZWESKWtJw0y7OTqz1qs5jqkJ/8orl3G/VFil2BJgnNsxShxHbn6XGlLkvBk0w4dOlSUfu6SJUvqGlicYmEORQtTg4EVLYMCEU2T8iatd/3lrnv+lM+ID37i2iCCJNsOG6x6mxgohIA777x96OzZs2d50pNKqSSgDNOCsqSzgBDg+xmhQmU6d+68zcCBj92BiC3tYrjB50HnFuzcuXPP666+8qmddtrphN69e//p4YcfHvriiy8+fcRvj9jfNkT/0YsSljyDsvQRFqnFfR3oLrfI3njjLb/bbvvt9jFGGz+TlVKWFMRFsEVFXai9nTMEkp/xvfnz5+cfffjRYUQk+vbtu07umYvFuuOOO4ZP/GrSGM/zBBqDlJ7brCldpjL74i+TAAlRdfdf/vKXR5566qnd1qJjgOtLWDvyjZF3F/KFUEqSpaZu6eZumWSAY7J5kkop02OHHXoPGzbsNmNMxlpmN3w/1Ch8hwY9Mujcgw8+6P4OHTr88aQTTrpt0teTXr733rsvJaIuffv2NZ7n/eyF1ibhJXAm/b/+9ZK9p0+Z/h4RURiEOgyVMcYgESGRwfjvxiCZ6N+Goq8ZY1Brg1oZVKHCfD6viYjmzJ6z7PLLrzwfAKTth5UDgAwAZJzZ9bNPPrufiChfn1dGE4ahRqV09H5aG2MIwzDEq6666gI3wL5nV+despFXIzagot+VrhVL//79z161ahXV19djGEbHk1wPQmPP2/1ba41aazTaoNEGtdIYhqEmIho3btydblLs1atXBgDgyCOP3GvJ0qVz7fU27ne0su+RusbuPclQdM0NRS+K/m2MQdKEpKNjCoPoc9988803AKC5FcLxvR5a89xzRERBGOrkvtpzovQ5mujep79mj0sbHf09db5KKYOItHzF8vyV117Z290vd89eeOGlq4MgoEKhYJLrRvG1Tb+X1rro+ibjTCt7bv9eg/GwLiY0DwBg3LhxfVSoKAgCo5WOrlfqPhUKgSYiGjnyzSEAkLHjfZOY3Nw1HDFixBWIGN8fY8eZuw/xmNQGtTFoDNmXwUJQ0EREb49++z8A4G8E7gphj8Ef9dbop4mIgkIQhEGoEZGIiObMmb3q5ZdfvG3rrbduAwDgeR6syXG761XzTM1/iYjsmIyfI62TsRxdM43aaNRKGSKiutrapQ8//PC2TgT+iHk7N3HixLeJiAqFgiYiNPZ5cnNRNE+Yomc7Gq8FQ8bgyJGjH7bz8ToVEFYIwF//evEZy5cvV0qFplAIMQyidSK6Nqk5zM0zJlpjtNLoxuHHH39821o+6/H1mfzt5NeJiAr5ggoDFa8t6bXNrWnuOtljMkEQYF1dHT3y30fOSn2+2NDP6fn/d/7Ry5ctX2WMoUI+CMIgVGSZOGni508++eTJTuN7ngfrP+aQLViNHqdreXPvXfcee8UVlwztsm2XvYJCqAmFFCAFoUyqDsgi6V8U3Bv1j4uCsbXRWFZW5n01ceLMv134tzNvvfWW+0aOHCmNMVloGBMkc7lcWwAg6UmbweRMNhRvwQiRhCD1U1wUV5W6SZPmvygrK4/T2QWU1PdaC/L5/Er34B999NEEANCuXbsty3K5JogIrraWEF4DN5QLTHUB7rJ0eFnDGgICeMXfF6LxeBgp1tzagqv5hwdekUVHCFs3CxEyfsZv37Z9AwtWGBZm6ShaXCbjAOPNfVLdfTUDViYb0UzG2xoAMj+p+V6UXAqRHNemPHv17dtXEJEYOHDg87NmzlqQy+WE1ipqgGTvknGTACVWaxc7I6UE38tIrbXZZ999/vrM4Gf6partb4hLE/dKfeqJwdfvu/++J6lQGSCZESIjERG11rp9+/ZNjz76mEvHfTTu9QED7v+jMaaVEAJt4PAauaO+034uiq2zzhpLAJDJZH6wFctZrx544L+HdO/evRciUiaTEVgSyEkQN7SKSm4kMU7kSU8uXrp0RXX1kNuFEMrGXq0zj6azYt11152Dp06e+qzvZyRhVPozfs4p1ROsaF6LWq1lMhkwxkDXrl3Puuyyy/aSUuIaiiwXUBE8/9zzw5XSID0ZN7AoSlxEWbyeudZQIIXneZTL5ej4yuP/fc8991RuyDFdXV3tCSHw4P0O7vn3f/z93hYtWzQlIp3JZD0BUqhQaWOM3rHHjjufcMIJT3377bdD//3vfx9hjCl3MYc/l0D4jV5g2WB2NMbkHnvsiQtP/uPJQ9q126p9oRAYKaQnXLaacFE9Mo7JcDWuZKr8AgCAMQaM0VRWVuaNHTv2w2N/97tTa56vef70008v6927N0BxmxuyDTU9rXSRGdPF3FDcsoOERkNa659EYNkMP2+bbbr08H0PpGvELDBKxMakYJ6LSzPGfOdiHIZhXem3m1c07wAATRGRYk+fwOJmuylhkZ6DUGJUo6rEa1ma6UerWQDShQVidxckLcLQJKUY4lIJWBzjhY0ITSuwCAR4QogWjUy6i4QQYfHxUkP7I6TinbDxVLZMNrcTALTDDdQMsLSgbOzKJbEuC9/+JNTU1Bj759fvvvfufcYYobUBBIyafqLLOrNByY2027Ytz4UQAo/53TGXDBlS/Q8nVn7KmKx+/fpJ3/dJCIGPP/7kRcf9/ti/EyERgIiEMIIQnvB93zMG0RijO7bv+MszTj/z8TFjxrx4zjnn/M4Yk7Pi6TsXpMYya5MFPKnlK4RYbQzjD5T5BABN9953z4szmUwTgwallMJ2OoriY9PHZJyOcWUSiPyMD198+eWYBx54YIqNvVrn9U9ramqkECJ45eVXnl6xfIXyfCFAGBsVIIrq9RZFM8aFjKN6a61atWp1bJ9jT16bulhuY3zp5Zc++e03X3+YyWQ8AkIpPUjCJ5P1rdh6YMd0VFCXWrRo0fSkE0+8//rrrz/eiqyftLCuK5m08847b3vfwPse7da9W5cwDNHzPAmAIkoCl5KIpNbaCCGwe/fux5155pmvjh079snzzjvvEGNM8zUZ08w6MjMCQJuRb468N1+fN4hIQSHUYaBRBYQqJFTKWLeXM586cyrFripnZlVKGaWUJiJ6+eVXXgOAHQEA9tprr3KIXIKyxHXnObfVhC8nDnXuqsQVFH2+UtoYY6iuri68/PJLTlsDM/GPdhHa4yp77733PiAiCq0bLf0qdVsZXfwia6aPXHVIQ4YMOc8d+8iRI30AgNv+edvVSmvSEY2byilx0RR9vin+7NiNY0pchCMbdxE+O/TZZ925Fbni3HtYE3ra5Rm779JfKz13YzCfz6NSigYPHvxXd87unr300kt719XVrQzDkIjIRL9vP88eR4PzTLuiiTAMldFa08SvJixv2balrbi8/jY1RS5CZV2E7n6ljjUIIhfhW2+9ORgA/E3JReisInactP3iiy/GExEFQWhUaIrc9qt7BlyIQBiGxmhN9fX1avhrw6sgatzrruN6vR52lw8AkB02bNi1tbW1oVKKtNYmckcbew7JsUcuPR1NNES0aNEi/eLLLw7dc889d7EtvcTq5tDqIdUDiYi0UsrELtPGn1U3TxIR1dbWLh04cOA2P8RFaFuWwWWXXfOHlStXmTAMjVI6cbeZ2JVuQw4Sl1wyV2usq6tb+pe/XNjbnuP6en7cmGr56aefvhXN84FubDwVjSkXAqHtNTOEixctWvSb3/xmXyISa3rN3Hn986Z/nrhixUoT3SZjkrnWza8uPIKK7pe7hkHkqqTly5cvePTRh//sVNhPMKaFm38OO6zPNtOmTXvdhfDYYzTGGKO1+58x9loaO6aRiGjRwoVq2PBhr/3lootWO6bZgrWOxJUQAo//7fHbfv75p0MOOvig86NibIiel5FCeLZSuQGZMsMgpVN9nZkjClAMw5CiqqPgDR48+Kk+fY7+o5Tyqy5dupS9//77GpJE/rT51gUiUsbzdamlInE9pJLN8Efn49P3iLLY3QUAmebNW5QVWVIglabvynemitfFjVzdu9nyAkQEixYtylsLQfxmzVo0K/M9r8HASTXXiCxJjbSpKd09GzIABGAAG7oQG5/2Eju66wOIJa6vRrp4OfccicSNJ70oCwc86yoTgnzfh3w+36X0utcura3TWqPneXEZj6TMh2i85L6MLGjp642I0KJ5i+x+++7nW7vF+n949OpHULF1gjbJHmZCCDLGCCHEwsGDB5+7ZMmSeZ4nhTEmzjYRQjYw2KTHIQGBlJ4gIsxkMt6Rhx953RdffPbkKadU9hBCmFTrk3U5wYt+/fpJG6RtqFmz1uPHjx9w1FFHXZ/L5XwBwlY1hygT1T7AxiAY+3wJISQRCKWUadGihTjm6GN+f/udd9xNRC2+s88iFZmsrKmveFzE3RDWjaFVAAASkehbedyZzZo1lQBEotjnFe1ghRdVjbUR9UjRGCZE8n1PTJgw4Z0HHrhn1I+o2r5Gc66d55e/9957D9bW1iEZkp4U4PuevWwy1XYr8ga4jGgjEHzpi1Ar3KJNmzbXXHXN8WtTYd2VjLji6ite/uSTj5/1fV9GhU9T98StNZBUADTGgNYmvu1SeiIMlWnRokXbE0486cF333337p133rnj+hrTtj2dtFY4c++99+43aNCDw7p27XpYqEIjfVlkfxPRfC2IQBCSc29Ku4k2LVu1kkcdedThl/z1r7cQUZONoQPGz05gOXF10kmn73Dbf257eeeddz1EaWWEAPD9yCsoPQASbtKwxQZszSVCAEMS0EhAjB4IpRRms1lZV1dvHnjggftOPvnkc4ho0bbbbpubMWOGgoYxVw0eZOElD3fkmjJJc+iUyCPC9T4g+vXrB0QEXXfcsXWrVq2apAWWBBlXWUdAMGjAoInPSkgRi4z0CFBKwZIli8LSz2rbpo2fNmW7Bx4RAE3iciu9aoTUqHuOIFV3B6iBm/G7NGdc6sE2g4VU8b10hqRwKeiUlJUoFWFusm7WrGl79z03IS5euTgEAJPcWwTXyAJE0i+t+NiL2424S5XNlcn99tzL32APFDb61026yrCNm5E333zzRy+99MpjRCDI1nEqbclkjIl6rSS93MD3BQgPQPi+kFKS1gZ/8Ytdjrvzznvfev75oecgYi5Vs0ekFqa1ebaFs8a6QotVVVUohKCHBzx84NTPP3/zV7/61RkqVBoAyPM9UXRzhIT0Bt71ovM8CZlMRiqlEAAwLAQhlGT+NhgCIhq9sUVApMZx/ENynQ0MF3t16023Htxzpx33U1qRlF7c5SrO9LZzkJTF8UaGDHmeJ5ctW7b8mWeeuSPlMqL1OKYEEYnrr7/+rZkzZkzIleWEa0WadKCw18k1GHdzKrnuIAIQkXbZbdc+f/zjn3e0sVhrlFFoj6Hummuu6T9z5szFubIyTyNSFHuFqY1CNJyLtkhE4LpVS+lJrTVm/ay39957n//qsGFvDx069PeI6Akh0AmtVED5Wo9pt1FwtSiJqMXIkaOvPO20015t3779jkork81khSc9QkSyhx89D8KLr58mKxAJhC99EQQBGmNo0qRJ8wFAaa3X6z3f7ASWE1eXXXzZPrfddvML3bp366m1Np70pJRSRHWO0D6QtsFrycTi1l60VduVUpjJZLwlS5YGt9zyz5suuuiivxFRKITITJ48OV1BvLGegfG/bSxWpOiE7YonGz6kiN5Pdl333GWX7mVluZY2eNuZuRNLTqqWSlpglAoaIhJhEMCyZUvjMuAHHXQQAABs16OHjK1CNhgh9bg3ePxkqvp68YKRlDcQ6S9+tzqg9AKDqSyGxkRZFH1GQIIafL+0/pazcrXcYovmxfcXYNbkWcYWnm2spEQy9mQjCxSkSmIAQJPycvnrvfcuSwu49Yr/HU95kdgSm7T53U7s8swzz/jnZ599PqSsLOcBEAohG4zNdHk2mXoKIKqbJqQUQmtt2rZt2/43R/52wIQJE94cOHDgSUTUwm4sUAhBLgCXiGR1dbXnFir3Sn+diMAl59hCi/LPf/7zjmPHjn38Dyf8Yfg2XbrsFgSBESA8IaQwjXSXiKY3iseb50XHbIyhJk2ayDlz5tAtt9w6CADqjDFytYsRGdufVFBsjYUkiaTh+Ei+YRe5tbVeEQA0P+qYo/5RXl7ejJDQE646nEnVS4eiumUuJEwZjdLzxIwZ05694447RiOitGUqSjea0rn218ELAEDOnTt36aSJk+42xoRIKIwx5Kx+iKkZiahkwUDwfV8iIjZtWrHdKadU/mNtXFxu0zB27NiJr7zyytlBobAcAIQxmmS6CKubzTCZ2+PSg7atl5RSCCnIGGM6duq0zVFHHTVkwlcThg8YMOBQRCwTQmBVVRVKKYvGdGPjOfUSnueRkCLeKBBRxbPPPnvc9OnT3zjooANubtasWTOllMn4GZF4L2TK+iej1lYiWQ+AosQUpRVUVFT4n0+YMPfE0067LZXQsMnib0zzpWt7c+dtdx77xzNOu6fNllt00toYGVFUPDT+w7ZAARDgNjmUqvljtMZsLuvNmT17xa233XblPff8P3vXHSdFkf3fq+oJm/PCBvKSlihIECSKmDDfYvY8A+Z4550B3V1zwhwxngF11wCKeKJIVARFkJwzC5vz7sx0V73fH93V0zM7S1Dwd3i2nxHYnZmurq6u+tb3vff9Pvc6mdsrHhYSPCBKdi7AQOYkFTQDJWAMgTEETWO/ZVAcDFrHgoICKCwshG7duvUEgCRd18ntdjtgSSs8P4eIjBJjDCsqq2jjxi1+K0QIeXl5BACQkpLCnFOnDMGjaJ7LacVjgRxsUcoGTqHPg+uMkHCrY3lEZl+jAjJBGhpDwJ7S7GKt7NDjY2Jd4eddu2WtMAxDqu9VzJmtHYTMYdHSEvQ5gZzH4+bR7ui03/dpglbMYCT8kY6CggJgjNX+/e+3Fr71xlvHdOzcsbvf7xcuzcWoRYeEjlFmaeQ5dNOYruuSMQ65ubnDO3bsOHjkyJFr16xZM3veonlfPPfUcz8LIeotNiXiCC4sLIy0iU14/MnHTxjQb+Clffr0HpSWltbWZIwN4XK5GIVaRJrmyyFJ6RjiciQlkJSSAgGdf1BU9MA338z+RFUi7mf1tj5LgChApVjYI1YthCwcXh06e2AxG/Kuf901okOHDuN1QydN01hIfB+CmRbOa0MTIhInzquqqo3XXnvjm9YSngkIsRBlhD4/HMenGzdsuLFrt259rXkAbWsAe3OGVkRAAXV1PQykFDTgmGNOOu200zoxxrbm5+ezgxFGVdV/iDg9OztzxBlnnHWbYRjCMAzOGAOSFEYooF0ZbWkw2m1QmEsIIVwul5bbI/fEju07Hjdy1Kjl69av/fyD4g/mFL1XtB4Amlob0630rfv2u+7qPXL48Av69el7Qlpaag+v1xtlGIYAQOTMrBIN0Te27JBscX6HFjASgpRIjHOsrq6teWvq6/+or6zccMAx/SfAOiRwhYgo3nz9zSvyJuY9EhMbk+r3B4Tm0lhIaEfZwjFpOZgwAGmiYnuzYM1YkkxwtXbN2sq77r7r+hkzZhRZ59EOFVyFzNJohihlyMNmU/gHC64oAtw4ZGDWqVOXdnFxcVwIKQCAhVcLKeV2W57AKvWVjhwoRCRkjAVEoK60srQuHOwxxjTnekEkgx2BLSZXk6Gy3FoZsSDYaJGm71j3WvGRoZA8IQreWwheUziYZMgi3bUWbJY6srIyuPM+AgD8tGiR9Pl8LRis4GQWJtiIDpClCDxhThCca8zv9/cDgI9/d7pbichGWKIsgeqjeoeoFM4Rcf2rr7908/U33PJRmzZtYoW1MXPsiMw8SbUYOjyWTAFHa1NgxpZB13Xh8Xhc3bt379e9e/d+Y8aOvfaWG2/ZvHPHrj07du38ubqycl1dXV1NVVVVc2VlZYCIJAC44uPjPe3bt4/xeFzZmZmZQ7p07d4xOzszMTY6pkdsbJwLzLiHcGkauqy5zR6L1IKzDQIja/6zKqCl2+3RZs2aNfsft932COfch3iobKQMKXplNnhogbCQ6/qhhpCIiCBv4rl/jYuL436/X3DGmaqCM+dqM7qgcpvABrsAQhjgdrtx8+YtH7zwwguftbbQIiDdfPPNx3Xs2HGIlNLFOZeccwMYSI7c1OOUUgohSAhh1hYb0iyg4eZuUzNZSckYYy6XSwJAFGPMVVpenrxt+/Y2Xbt1s6ISQfFiS8HdNIHG4Lzo2GwzIQxKSUnJuumWG6794osv7igoKDhoIKiS+REx/8cff4w99thjJ+m6YZAkbmZXOKMSzpxD6biX1j1mDLhFe+qGQVFRUbE9uncf0aN79xEjjh9Z/mDhg9u3bd1Wsrtk9/LqmroNTfX1FTv27GlgMmBomsZdrqiozMx28W43b5OcnNwtJycnt12HdimJ8Ymd4uLi0gEADF2HQMAQLJhPYVciqOdMqiXDDg07wsEgzNEgJX744YfPPfvCsx+oEPPRvgH8fwdYRIRWqTJ98cWXt51wwpiH3G6PR/cHBGeckSQzZ0jtBWVQDiS4AzInC5XYikxCQA8Ir9errVy5aud1k6698rsl3309d+5czZqIjFZCgq0BIWtfBTLSgh2SXE4EAIId5ET0a9gr88aZmkqsY8f2GZqmgRD+EDAQziAdYP4lzhg0N/pKVq9YvRsRITc31+4bv98fHxJYcnA18kCMiMMiB0gxPxFlGkREeoVULju2QKXhPei04mHAbHkIBcxDhDxksE/CvSMREUpra0nXddGSAHEseCpcYMsemAuGtPLypLkmEABAenpaPwDAEBb093m+bLDbKq1xlB8qVIiIX6WktLn68ssvfzUxMTFaD+jCNIW2rtQxbzjDx1IyG7grDShFmgshSEoJ8fFxsUmJif07d+rcHwBO8/v94PP5wMoZ0c01WGqaxl2xMbHgjfICc2hE6LoBuq4LxjhyxpjTvkotiBLNzWHQ1NeRYyMkSJPZEm63R1u2bNkvt99+++Wc88bJkycfkB3haOY/oRWWIUedCyCE2Gm1OLyHzl7945Z/jO/cNeckIQRxrqGZOxbs7xZ4iTmnAsSKigrjP//5+nlEbIIQLTozLFhQUECjh43ufuMNN7zXJSenU2vtVzpWkizpjghPn6mkaCaBocMWR5mCc85RSb8wcIAs1soMbuX5SSLs27vPNZdccsk0xtjyg2WxAIAKCgqQMdYwduzYu75btCijT9++p/t8fuGywiPkeILJ3tSxFhtIFgTS6NI0BLDGtBCYkpKSlpqSkpbTJQcA4Ey/3weNjU0kpGgGAmEWVJA3OjqaR0VFhfQvEYE/EBAMERAZcuRWfFdCyP+ZGfNwIPlQ0t/c2Ai3x+Wa882cd6699uoHVdL8H2Fu+n8FWJY9hJRSuv4za/aDY08cczuaiFgwrjHbJY9CF2Q7Hm2XqYWw2+D368Lr9Wq/rFy5/m+XXXbr8uXLv37llVdclsaV+LXUdwumxDGorfYRAALn/PcIAAEApCNgjpqXQIaGzsipb2PJj0omQ0JZzsPjcu0OBAIl6kGywEC8r9nXtgWDBy3BDUQAXNJ8yAAOKLEZOaYpKQgZzTCwYzHElkYe6u02Q+cUrQmbgBXA8nq9HMLjFwBSAawgs+WwGVJXikHkrwypkRCkkGaoxzpHcmpKCgB4iMgHRzhZ91B44z9KqNARWpmWkpIUfe65eU/ExsYmSCEMVXKs8n3sdAMZRieT8um0Bw1yztF6nm2wZQJoDtExMRgdHY2MMU8QrJnSQ0JIEpIsbTpEF9dQkGTK/5MhOsaRlehtulIHgRYE/UCtvCTh9Xq0TZs2r7v66hsu37Rp056DDaOoTSpBS86cLKJMMTDmc0KOz3kPZV4iItLOzjv3wvi4+Hi/P2BoqgTZsSEOmUFslkOCJUTKtu/cviA//671kZiMgoICRET5zr/fO71Tp86dGpuadBfXGO43MwOd01foZk0CCBCRxhRzggrmSDZXP5cW+G1JDTM0dF20bZsVe+nFF1/4zjvvLC8oKKCDZbEKCwtlfn4+u++++ypPmzDhmi++mJXQp0/vkc3NPqFxt6NZ4T6JVtU8BLUg7UCPlMAYIOdmEEcIIaWpOGGuDsgxNiYWGbJoVSxirSX22FdjAgFR45rKW7MBs4kvJQIBoDTZ4aCvj7Q3M0QAnDEKGAa53W7XkiVL55/7l3PzOef+/5r58TAc/29J7tbgkVLKtAXzF7w2/uRxtwORlIIkZ5wBkr2jAAtk2YmRNl0bTINR9Lnf75cej0dbvnzFzxdccv5ly5cv/8/JJ5/sufrqqykCuDqkm8gwUlJ1+GNMKMRh7aqILJupVg1pXq+3o0URh8yg6DByxaAiaNC/z5FMaz8kDGoAoNEOgUkJCZ6EVM55ljOUYHtyhYt5UijIcXaSvfNjrRoyR1Y+CO5rAZBCB6zjfCa9KO2kyRbf1DLvOcjqEbgAwB2cLBAAQG9sbKxXIVT1FYzJYD/aVHcwkTN0ugtKRkhDZvTs2bNLuBfikTi4I9Eu2J6WYxfl0Sc0ejChlcsuu/y1jz788Kq6urpSxrlmCClCBXfBMaeo+0FANl6Xdn6nGttSSkRAhsgZY5wxhowzhi6Xi6zQlETk0nKKQMY4c2ka45xzxoCZ/JP1XBJam0aTzWEggdnowxpjaJnUAwOGCMICV9u3b990xx13X7Ns2Q8/W1padChzV5AJtsRGSBlsKvbMapgNRhAYO7icUuW/d8EFlw7o3Sv3DFOY2FyO7X5UIYjwTZiFzKSULBAINM6dt+B5AKiNsNgyAJDJydlZxx474FLgjDTu4lzTGOcu5nI5X9x6uaw6BsYQkSFafwcM/psxxtXnuPnSNC2kYEeSCRCkDHL3zAnSyVFIgQiaS0MpJfXq3eeS8ePHD2SMHZKQbWFhobz33nvZrl27Sk48cdxlK3/5ZWlUlJcLUysNOHfKRoBNOrSU3JYOYsJ8WXMQMs6YJXvEEBkyxgkApVXUIV0ul+Sco8vlYpqmMU3TGGecMWBmjY+1RquJxJ5DnbeLMZCMBTN3zb6kQCBAbreb//jjsqXjx0+4ora2dtvkyZP/MOzV/xvAys8ndt9990kveTOXLlny5oiRIy412QLTkNWuNnMo/aJVCqtuoFIpB3vSlGQYBnk8Hr5kyY9zRo484ZJ1K9ctmTRpkus///mPiLCQ/PabaI3dUFNZJ447LOCqxZGXlwdABMcee2xcWnp6gt0HJEGiBKaMkJEF/86cIREHVe4IlQmd6gGAnFVD6e3T4zTOk6Wpx7B/tWiHujuQmX+lXhJkGD/UYnGkA++NIZhQ72CsEIM5XzZbh6Eg0Nq9hSbUWn8aZER36tQ7IQx4NTXUN5Q42EmVSwChQlwtiLEgm2fu1NDQDckY63j88aOGAAAUFxcf0edOgMBI7Wk5fP8w85gzvCSJiP3tyiuLp02bdklZWdl6zaVpUkohpSRTHTwYhiNnuCysINnWhQJma8UhEjAGwLlSPJe2ELApz4JBpjVkoDMrPMeUFpBJxJJVmebML5XBzSOhAEMI4fF6tA3rN67+5z/vvuCTT4oWKNP7X0t/o9lZdiKeApqRHKtcLnlQA6WgoIAQkW6+8brL4hPik4hIcs6trR/ZTJwyTLY3eUEMQ263G7ds2bLln3//+9fWc01hIT9CRLrv3jvOz+mW09vf7CMiZb0TrkdiZVRbcxxaeoWIaO7XHBLOGKxYChVJZ609P46fqu9Aa/o3dzmgaRrqui4zMjPa3HnnnacQ0SFXEascw9LS0m2nnnbaxb/8sny2N9qtCTKkXeXsXIzUhMSCtjqKsTU3web4N02qrRcD4BoA49yEnNyOlSJIiRFDxxYLSU4VSrI2wsRCAwIW+jPXIXMkCGkA55wvXfrjrFNPPeOSurryLYcQQv0TYO2PuSosRJmWltZm8fLFbw0aPPg0v98vuMYZ5xqaFizMtrhgjgRpwiCTRSSBIGj/EtAD5PF42OLFi2cNHTr44sbGqrUDBw50TZ06lcLYkd++qtglxqExaXPwIBCxI5Hb0qLdgwYNik1KTnKTJGsXQS1DcyxC8AuCWlQWBYwAAGVVZdVh2AN69+4dFR0TE2+K2TkZqSAbFj4BKbAjUdqvFpMUOzgqsQXtbwmjql15WNWMOSFa4EpZ5yitMuekzhwMlou74087bXTbsFM3SJJb9t88FdtgIeBNYsi2FoWUMi0tjQ0Y0C/VBshHPIYcZCrkH6xy8GDDhddee+3Xzz33yl/27NmzQNM0TUqJQkgpJYGUasEPFmUodlY9MEzNPorRURJSjrU4rNgvZAeigJMJniyAz2XIQ2kz89IKnzjGkRBCkiTpdru0Fct/WfC3iy/MKy6etoyI2CGDKxbWTotXsuUrMAg8yLIbsoe+/yAmJyLGGKO/3/T33rl9ep0uhGFK2VjMhWLSnayhArYq+sAQUdd1sWjRoqkA0CClDGevVA5jyugTRl2gaRoxxomhBIXDgpshhyZdOEjCoM1ZCMNvpaLY/6n5IqRIxwQyLX6nfq8Kd2ysY6ZM9e7V64rjjjuu9yHoYoWM5/z8fLZnz55N/fsPuGTx4u/ecWkujojMrNwLMlkmkJGhmMtBHakxbzIWLMSj1Nw4mCK3HFXEgTn6I9LGWEJo6IQ5JAIttpgFN/iGMCSRBI272JIlP/57yJDBl1VUlGz8I4Kr3x1g5eXl8cLCQnn88cenLViw4J1+/fud6Pf5hMvlYgjc1rdSFS7qBisByeAOk0ydKyFBCAIhhPB6vPyHJUtmDhs27HLG2L4BAya5li1b1pquFf22xQsc5fnSFvZUdnWEh0Xen1r7WVFREQEApKWlpWhM40Hl+GBOkp04K2UIDa9+p0CQFV5DIQWVl1eWhp+wffvOXm9UVJSqnLGpfjITvJ1J5U4NrnAdLjs0CGF+gTalHJnBUpNRaNgxyFA5GMwQzGMzeiRbsmdgS5yqsE1ibGJslrULB8MwVAyg1BlCbRFvDCmVgVCg5wwpEwFjDDp27Mh/j+csJERoe8s52ZhwDu8PCbKIiNgDD9y7pmfPnues+mXVi4ZhGC6XxqUwJElhifxjSB5dCzMCx6KCNnB1gDAW+nSSHRY2mQJQoUlHeIZxpfPJ7PtBVm6KtbCTFFJwU6CIL1qwoPiYAf0nLl62bL3SCfxNkz4LPp0IEYogMCTsRUITBzVfEpH7nInn/CMuNjabCARnnNnnUy4KLSpU7BxWwRhj+/bt++Huu+/+d6SiHCJiUkqYMmXKKR06djzGMAzSNI7McnoKppAEZyH7IQ16Btqm34yrtcXxIgqCEouFD2muiqhSaNqKE6Q4RUk552gYhkxNS+t4ww03XP9r0wNUThZjrGzYsOMv+3zGjPy6utomTdM0ZSEWROfMAvfSngOBmB3OM4EumuPTOWdJcGQ7BAGVvY12+CKClV/F7PXZYghRBoPBIrhOSilJCCE0rnFd19k3X389Zfjw465hjJVbuID+iPPQ7wawivKKeHFxsRg1alTOW2+8VdS9e/cT/YGA8LjdzHzgrWRPe4JyzHUsmHdp0utmyjYAgZRCut1u7ftF3886bujQ6xljpT169HAvWzY1nLX6zcAqmDyOLXI0Qyelg1fu/RW/s3+f0SajY1SUF629IAKaApt2WCwMVIUyOEGJBoYMDV33637/NgfdDwAAiYmxsYyhCy12Xsrg7iS8pS0MZQmCIQcZimyATCFQDHF6jZCD5cgd4cDtJIdwViY4ebYMR5pVRNKeLBkFVeelBHK5tNiunbqmhi8vutCbwwGWGquKuVJNlzK0fsY5LhQLl5AQF3XYWNT9hgj3N3CcYdw/5JzWYudfX19f2bd/3+vfe++9K3bv3r3C4/FwxhkTJKRpmKeSgJmtwg+OPBu1K1ehIJutlKEstgnYVPidIMwVxrbuMlkV6zwqDYIASBAIv5BSSmScaXtL9pa98dobd4wYNeqvDLE0Pz+fHTZdIAbAOALj3M5NU1iTrHCo+UwLaGw06CDYK3nJJZcMzsnJmajrOiGGr9rm39GhtE9EQCpMiMACgQB8OfPLmeXl5Q2WsCiFwT4JAIljRo+5IjY2lkkpiXMrF8jCbqbRtwimjzjmJlWgAJLZKSZSMYtMMT9oMXjO2SBUmjY4vsw8OVuy1grvmpvH4JNuEgGCRow4fkxubm77Q83FcoKse+65hzHG5FnnnHPfI488dMmGDRsWM0TOOeeGYUghBUmQQCSABFlgUPUJ2VE8DOcGpSM04ZDwYM6+C0b7QIZJADKH6BU6cmVJCtADQloipdqePbtLX33llX+dcuopd3LOfOeeey4vLi6WAPAnwPrVVAwRO++j88Tw4cN7vfD8i+906dpltK7rhkvTmFO8zd5nM4uidIYIAUDtVMzdhgQiQR6Pm8+bN++z4SOGX4OIO4855hjX2rVrRRioOuzJvIqtAqeFggWu2G/r1gO20/Jngg6dOnXQXBpIKciZ0O4s/w6Pn6vJU4AwpwUyJzxB5K+vr98dfq6E2IQUl8uFyGyjGIdQQTBJXiWu29U1TDoYnGAoIPh3boEteycrwMyhCVskyfElVn4ZOUQ9WTgz5ZgZIuRkAZl+iFY+CBIJ6fVG8dTU1IQId9lv95mtIm9N0Paa2TIAZ++OmZNBAoiOjm0LYSXnR4bCEkARJCwYMODOsPb/QLjQymFBImJXXnnlO0OHDj194aKFz9fV1VW63W6OHJkgElJKYo4xLMFy15HCXKwcoCNU8MNccaRw5gZSsNgCWMtQkrXIMwaAHABQgkRDSpTS5XHxhoZGfc6cb2dcceUV51xz3TWPMsabhZT4W0IosgWD29Kr0XYfoGABABCQy+WiA0/xBJOunHRpepv0KGmGYVEIGUy8VqxSyHzEgYiBYQjp0lxs585dC66+7uo3IlUOqp/d/vfbT+/evfsoAJCqxA8xOK+h4sKdz6uD6WYsaGVl16dYuyPVB4jBp0O9l4LfAuSY10iBZevLbAYLmF1diAyZruuQkZHZ/e6777yGiHhBQQH92vEspUQiYo89NuWTHj16nPbhB0X37927d5umaRwBmTCklILIvocYEtwIRhYQACgICCWzWFYn98fCB5G0d3EkHYwWWJsOzgA5BwQgKXVpkEEut4s3NTUZc+bMmTXxwvPybrnttscYY7oQkhUXF4s/8lR0xAGWorTbtm3b/pVXpr7Zq3fuUF3XDZfLxe3QjhUKbFHmJSQIwUAIcNCVAJxLS2zPzebPX7hgzJgx1zDGdg0YMMC1bNkyCS1zrg7LDQz6pZLDlyo8rEBwBNWy0cGo8NTU5Cwzd8I0Mg4WAIRJJagFwMksOXJ0zIGARkJCQk040PPGeLNcLnfo0oIQTKB35EGF5CWonQ0PTtp2uA5lSy0xhq08aNy+dGtdctjxBBPYVc6EvZ8MU8eWDuYmWDwYVO3zeDzR4f1cXl5tWKFRVAkW9u5UbXPJ4VUoZcRHSolAxsZG9wKApP2a8h6mEGGkLw+HgvjHjRC2CBeq5Pc9e/bsHjly5I0vvvjiWRs2bvjY7/fVc841AGCCSEoppRSSQEhLbdph6mSD5eAmQkoAQUGFUFN3rOU0yywjcCaDFj1SAknDkEJK0jSNI0O+fPnylY888ugV48adcM6XX375nRkWE79ddJGEvRkSQtpZZtJeGR1DF4NxMAIJ+wNYyo/uggsuOL5nbs9zAUBqLg2dfpBSSpsVkaBSFKxtqAAQhkSfzwffLfj+dQAoi7AJUXxL1JlnnnlJdEw06rouNU2zgZPpkY0g0Uzel4TWtQozVMVY6L2waMigHyKzWTybdUY7TxxQVeuhM1roYLIlC1aoymC02RwPHBA1YozB8OHHX9GzZ89syw/w1z6B9nhmjFVfePGF91599dXj58+f93p1dXWZS9O45tKYACElSYkSSWnhm5fH7HQbghCqKixOGBIqNr1lFYNFwipYAAcNIomEIGkYUpJgbo+LG4bBlv28bMW9906+Ydy4cWd/v+D7hVaolwH88ZNDjyjAUuBq2DHDMr+ePaeoV6/cQXpANxjjXDrylyCElg8KWAoLKhNIIGIgyXwQfL6AdHvcfOWqVd+dc/GFFzLG9p577rl82bJl4nCHBSOu9Y78AUbhvXhIz8yhVjaSA0ClJiQktFXhM/Wn2kHZFToygi+ho2xabXCASLriXFY6a4HNkrld7kzGgvtxYI7S9f09HxReXRnsQ6nCrQwAmbVwIEWkiZ3KGOTYjdqjR4XpBLSISDBgoVamztwju7zY/GFMTEyL8F1NTYXf7/OBDWJZ6MTKwBITtUaZAAAhRctQqdUCzePukJ2dnUREdkn7EQsRkiM86mBQ1D3/XzxU8jsR4T333LOoR/cef3nvvWmnrFy5clZjY2ONKanAOAEwgwwppJAoiDgiAUNw4nbm2MWTNA2lpcLc5AgnWrtCq3KXhCHIELoUUhAyZJqmcT0QYMuXL9/26muv3zFgwICRjz768Lucc+kICf7mOyaFQACQhhDmIiisTH8pSUhBIAQJKUiQUKonJIlICCLGmNwfm05E2iUXXXpDSmpKst/vJ865FSAkkBaLZduXOStvGQAxQ3q8brZ127adDz36wNL9sVeTJl07LrdX7khDGBJamH4xQA6O3DJpmzATEJAQISkS0kIKztAXSBlBxy/4OycAUQAFITQpHuy1S1gskQnKNY1hIBCQ2dnt0v7xj39e+RvAVch4ttgs/PzzzzePHj3myieeeGLEN7Nnv19Wuq/a43Zzl9vFiRGTZlWYBABi3E4/tTcDNvy0pL4kC1XTQHTOv7YuIJGQJMwxJQ1DIuecaZrGG5uajCU/LFn1+JQpNx478NgRTz/97FTGWMAa038oeZj/F4Cl4vIdO3bv/tKbL83q1bvnkObmZkEAnCwlAymZg552xHQdN9XUjTGTRoUUEAgEhNfr5Rs2bPjpqiuvnFS9e/eesDju4a0YDFklWSucUotN3REbPGphHj58yIDo6JguJgWMoQp6snXQowRHg2FMcxKQJKWvpkYAABQUBL8yOSm5jROctfbldriOQesezlYWRWi4xd6TRV5IsOWAtd8YvsdloXpcwdwA870sLF/G+d3Nzc3JqiXFxcUAALBnz97KpuZmH0PGoLXU8LASikj1DaovozzRscePHp1yxJ9qIchpp6FYF2Zrdf3vHhabRcq89qqrrvquX79+pxUWFg7/z6xZT6zfuH5TQ2N9k9vt5i6PizMXYwKIERGRJAlW/MsUFCXzTymJJJEkoWrjyFQlIBJEUhrmZwQIxt2caS4Xl4LY7t27q7+c/dXihx566LoBAwYce9011zzKGKs1rVYEHs6qKmnuV5lLc7k0t8uU8rIOboohMc4445wzzaUxt8fNOefodru43opVTn5+PhNCwLnnnnfisYMHnWrO6mja0pgdJM3oqyGl9TMpDWkYhjSEkFIaIqD7SUoB3y9e/ObGjRvXR5hkkHMuASDllJNP/kdScpJbCikQmRRCSCvBWxiGIckS4iAJgoCEiQ+tdgCIYJvMl0GqSYbZLsfvIr0O9HtzOBhSGEJKoc4lJZGQAFJyzgUA0KBBA68ZOHDgMb82FysCm0WWMTM+8sgjG0886aQLr7jyyiHvvPfeg7+s+mVDbV1dk+bSONc4Z4wxIQQzh6+NGMnULGMEwAiYmaVqZ6oyIJJEYOIoMhVPpJTSQERknHPGOec+nx937NhRNuOzz+bfddddFww9buigwvz85xliQ1FREZdSqkrB/xmAdUSU3JVdgsfj6fDpRx+80rdf336+Zr+hcRcHFmp54rTJDWYKmlDaZi2tnQKRlG63W1u/fv0vf7v4b1cvXbZ0raUHIw+RCfp1aJSFn0RaubCWDQxXq+8hVVAfUlt79eqFAAC9e/fvFhcXl0REQnUhc7BLIaExGxhgSIK4MkIGAPD5fLR06crwtmBcfFx8SCtlWNWenewbqg0FDlHYEIsckIASD74XHGJNiCZrRRbZRQAgCUPAm80qAQTZLevdSi7CNoXmCGSQqiTMAoAoTdOaJ0+eTAAAy5cv32EIUc5dvB2FI0JHkiih0g9iji4JKSQAIQR4PZ7onI4duwLAEmXWfaQPZ+6Ynelo+z8e/V6Ev2X3rzaCnHM5ZcqUtVOmTLkdAB65O//uPoMHDD49vU2bMe2ys9vFJ8RHx8XGRbfAsSQBmcP015TuBGDYIvdRCAG1tbWNZeXldevXrdu4fPkvX3/xxeefLVu2bCtY4r4qsftwGtyqYpVtO7YVr1q5ZghyzGCmMCSTJtsqJJFEIiHNalcmSXIiQo48qqG5cf2yDRuarO8KUSIvKCjAwsJCOP/880ekpaXEAQB4PO5DW4A0DdauXbvvqSlT3iUiLCgoCEm/JiBAiZDbtWuXAQMH9AcAdLvdrkMIN/zXHNwq7+3Tp0/qLTfdNPSSv/7150NRd9/fUVhYKAsLC20bIUTc9MUXX0wGgKdvvPHGPkOHDTujXbvscR3atc9KSEiISkhI8IbPE4ZhRNwYEhBwxgE1DAEM9fX1srGpqXbPnj31mzZuXrtixc+fv/fee1/t3r27BACaGGPwwQcf8IkTJ5K1Rv/PceeHHWDl5+czTdNkVFRUxsIFC1/tP7D/KH8gYLjcGkdAkOQQulOmwU45f0c9odIw4cBAN6R0uVx829atu2688cZrfrCUjH8vcGWzNBDKsNk+rUiWSx/BYVZyDzny8vIIAKBbTreEuLg4IKBgYriMvMA6QUG4sYL6fbPPTxs3bpRhP8eY6CivAm/OXCsbzDktjKRDOsFKKlfmz/bnnJY6ZpKCuvcRF3ty2LkoLIsYyiMpoKiS982FjoIgx1G5pPwJVR6XsHJToqKisgEgjoia1fcuX758h1tzlTJk7aQpDBQquqdy8sgKNapwoQpdBhk09Pv9MiYmxtWmTdogAHj395psENEGlSYUkCFbX/gfPxSYUQsTY6zywcIH5wHAPABIOeussxJHjBnTvlf37oM9Hk/f6JiYXlFR3ky3S/N4vVGMMWaaByvnbDTJrrr6esPna66vrqrZ5ff7Nu/cuXPdxo0bF771wQe7a/btqwKAenPR5WAYxmEHVs6FFwDgzjvv/ObOO+88MS0tLd5i8NDv94Pf75d+v9+5+Jk7BY+Hx2iat7GxsRoAKhX7F6nvNm9eP3X27Nn7hBCJiBilCz2WBLlIEgqzkoRMZXAQRCAJzYfV0A2OAP75CxbMXrt27VZnex2bQkJEWLtp08q5C+ZckZGeMdAwDA6MeUmIKETUhJnTQwBmBNgupUEAksQYY0BEDBhDNENzCADMLkq3wnXS1C6w/m4uSmTt4ISZixksyTG/075hUkpEIrOOmwhJSmbKyaAkACGEkEIK0gO6p6am1rNw4YINR2I8K6ClrokxVvHcc8/Nfe655+YCQPqYMWOSRo8b1z63W7dBKSkp/WJjY3vHx8e38Xg8Hs3pc2jmjhARAGNIfn9ANDY1+xubmyqaGup31NbUbl2/fv2yFSvW/lxU9K4aI42OMY2ICL9WDPdPgNUKc6VpmhRCsDnfzHlpwMABJwYCfsPj9nC1wAbTYZgdJ1f5OIodUYmRyutP13Xpcrl4WVl5xVNPP33JN99884MDXP3uqDgokKeoOOZgipDoyHqhEABAj9weSYwhCOHUp7L+T0EhUbXIhkgNOLRhFDFTX1enL/hpgQgDWCwmPl6zdzP7ESxFKxsBMJQ5UyFJ+7xOWQeU5qRmfj8HaCmG5dTHkmTprDjBncM4OsTc2pFnZjNoThBqRw7tOTMNAKKtSco0fC4treQar3cC0VBPTAjNw7LbaRUCSEeVIxFxziE9vW327/6UKymfFss3MfjzCFmYrAcYwTRAr5w+fXrl9OnTtwDAXOutKe3bt09o376Nltsll0UlRqOUmj3woqIYNTUJmjNnjli3bp0PAGoUmAoyGeYCZDFARwRYRQLaRFReXl5eflAf8Puh0e8/kCkcWeBtOwA8ezja2BoLCwC+yy657CMA+Oj3xuCH+L7WWGEVFuPWyxcJtB7G+20D5vz8fCwoKCDOeNncuXPL5s6duwEAvrbamZZ7zDHxvXJy3O3bt2duAAgEWVeyxitt2LBBrly5MrBz585Ga0z7I4xpNnHiRCwuLpZ/JLub/wqApZgrIYR76dKlzwwaNOgMwzAMt+axJ3FnaImcO2ll4gQYYn8DAGDoOjHGeX19fcMbb7z+r+eee26+Q2zv972JMlTjiEUKjx3ZDGK0ks89sbGxWZGaRkQteDyzkgUd1XcA4dX6tbU1TU0VTSLI0Jg3JDY6hoUAs7BiTyeoUUbH4bNySF6U9TtVxRRsP2ngVAsMAqVgp3MWUlIdUrCJQVHA0ETVAxTsWadLSU6OBQC3HU6TEhFRAKKuJixVam4zrxhhcXAaPmPQeJWZsSTIze3l+X03A2Qzhy2rCJEBAP45DYaRpi0XJ3Oy1DQppazcuXNn5c6dO2HRoh8PjG0ZA2EmmNvfY4Gq3zUPRTHSkYorCs1GqYkc8kOB5wHbSUFW6FcdVrhcHsQ1sNaf4F+x+FmFPAezoT2M75MAoJuWTb/L7afCwkIVhow0nsvWLl9etnb58oNnxBkDy04NVaqDEOJ32Sj8rwIstGLJ7lmzZj08aNCgawKBADHGuJ2jFAayMAL2V/YJqmZNoiRkjHQ9EHj//ffvv/POO9+wwNX/T5Jci/BQkNKxQUwoeDlSE2UKQ95RTW6I3Ow3ZwgQIzz6ERkoBXBEDQAEgmFAc/MSFx/H1IOlQoNBwMRCwI3NYDErXKh8A8lRwUhgpuERt3WizO8PcQBzrHYkQ1GkYsOkpbwMQYsKGWSPKILYYwtxUmA2u+f2eLTY2Fje0NAA+fnBJaa+rl7Gx8WFMJcQEpENUUQCIGmHKIFUlRHY5TqZbTPcAMCsxN0jcxgtnw67Xw68YP15RF6cwAm6DoEZo/+iqik6oGJ2YSEcakbQ73V9R3gB/703GvRfMJ7RIkdaXPvatWsj9kdxcTEJIeD/heD4HwVYaIEeMe3dabeMHTP2lkBAF4wx1DTNdpVx8gjhxsNK140UsCIGgiQBGuR2u/lnn8186uqrr376/xVcORZoVbJviguaK3sQKOARw1f5+flYWFhIbdq0SU5NS800lZAJCSUgMIdprSNbjMy7rCQbJAv1BVT3pN40Nm52ni8tLU1zaS7mZGiCITKLPlImzBjckXHJg8DLyoFSOVK2npQ1MOxdHLLWAGXwXpMpMGsnazMJICA0r8vB0gkQNvAMAZiK+XJImHo8btavX0/23XehrETp3lIjKyvTaqf5IQyfIjE0tz/4+xALEgQACBiB1JSUlLZVVVUlAAeKwPzG5cJRNSpAQIsMPPYneXVEQMqfx1F5X/9Xr/nP8XwEOZnDwKgwRBTPPffC384464xCrjHg3ARXtjZImCaPkwQywRaaPkksCLoMIUjT3HzBgkXF55xz1qOc88ChOpEf8YOzcGbpd3lK+/btm5CQEB9nGMKBHqQpJqiAgGoaD73bEY2ZAcDnD+wCK66uVIaHDRumcY1rIV9AQRQRvj5z5MElnAVBqQI+dj6WxWI5GSyrNFBGwu/Bs8tgFJaUdmJopaCyxVHtUXSWnfAeFhRDyzNC01ysU6dOLRCHrgeUmnswKqhy8LglpMqCZs/cARSd7JmZX0vANd7l9NNP73OktbAi7csxbISi/HMH+ufx5/Hn8efxXwmwFLh6+fmXR15x2d/uj4mJ8SIy4qasLgRlQyFEoUo6RNuCyewmQ2HiLV1GR7v46tWrVpxyyjk3McYqJk+e7NTQ+P/H/UEFuvA+QaIjW52V2Sazo8vljiIrjhcSgnOe2eEor+wbbJE9tcgyJc0H5QCgjI4BACAlJSWaiNxqqBA5nG2sitCgUql6lxkaFEK00J4Kmr1KZwI+We02IEJhG3MkSyrSiTtjnZbshFOpXkky2GwjclvdnUkWUd7V5XZBVsdOLSxvq+pqyh03N+RjsrUnCh0mwhhEckQkkhKT4vse07eDBWSPyPgwwAhRgpMgHcUGQXFVpSrw5/Hn8efx5/Hn8V8EsPLzTSHRk8ee3Pfk005+Pyo2KisQ0AXnJq0TUm2F5qLIWZBOkSwIwUzzSAacA0gppcfj4SUle0vuvbfw+ubmin333HMPO5yie7++s1gE2cvfL41FLcidcjr1jo2NdVkZazYC4QzDEVYoEnCouoOlPq3eXVNb1eA4DwIAJCUlJRJQlJTmmThKp4a9yd5wxz213NvNtTtURkElWSs2SyLYMg4m/uB6JMzCnCAAwbRVsjwJuRWeVVWCCAicc+AWoLLVyynM/FrlUEkrX4oIOOesbUrbFuI59bW1W0x+TTJkSM48JiahhTq0YsqCzJb5d5XDpmkapCSmJDug+pHZAzgSxoIgN+zeSPoTYP15/Hn8efx5/DcBrPz8fPbAA5r0er2ZU555/IUOHTtkBgIB4Xa7VP288w+wxKyCSdDEAITFKFhGmUwCSCEIELChvqF26tRX7pkx4+Pv5W80OT0ivWVrSkpbqiFoVxMMJx2po1u3bller8fWiFG6UNIKkUVst3TgQUsaw1RUBzQMA5rqmxoBAIqLi+0qk8TEtGQpKIZIAqJoeU0yKKgZog/lYG6cljpK+FOyILtpeyKagqkthQQiJrYqs2VphyslyRb2PMzhL+a0igkVgTRDiG6XC9tnZLjCmaWo2NhdQkgj6OnTCvRmQb856fRIdFTFqnvjdbv7AYDbqmI67GNFyqCSKypLkpC6XRvd/c8oKv95/Hn8efx5HA0ACwsKCkAIoc2a9eW9ub17H28YhqFpms1c2TrbZKodSwA7FGilXAGhBCLTp0qxDbphkKZp7D9f/eelwsLCN4iI/1fpachIP5J2af7vcBAAQHZ2dgwAAOOMHJp6JjeB2EJxvrX2IyAxRDR03ahvqq8HCAqZAgBkZqalIWKsWebPwVk12OIQwYT2EL0rFRZ2ntyZaK7agmi0stjLkKtXchSWcGZLy52gQG3oj1t+NWPMKkREYIxzyXlMi8tqClQYuq4jYqgNFxBIckYNZctWO9XsHUebjIwBABB/pMq0OYSqMLf+JP8Jrv48/jz+PP48/msAltKg+vTjT689/vjhVxqmZCsPsU8BZ4jIuZKyIJ1CwT20MCQIIcjj8fCfli37OC8v7wnL4PO/WleDEfs9I4TAOScA0Nqkt42xCQrFYGE4wyPtnCPFqkgKNX+2QAYKIet3bd9VGUrrAHTo0DmFazxKmggrKNoJDCSTZkWiJcdg53qFdQhDFsJmKabHBkEYCh4jjDdpN0gxh7bBcjD/iznBn6NYIpIIqVNRXp1a45y73e608PP7hb9RF0aw1NXOyQ8FL1KFC519gC2eMgQASE9PjwEATUp5hBLdeQjQU5W6wUcuTG/i6D4QAJjl6XYgXS88iPfAYfo87ud1MJ89UtcQ3r5D/d2B3oMH+fo1nzuU9/+W/jvU+8wOob9+bZ8csB35+fkH+xwcal8cyncd7Ir4P6HBd0jwQCW1F95zz2ljxo65n4g4ADB7dx+2Y27V85g5NJskgGEqtbPNmzfvuOLaa+9CxMpwT6r/RgpLIkRSNkc4MrALpZTg9Xoz4hLi0hUDA8ha+J4pwOHweQ+yKRTiGE8AAEKKmi1b1pcChIbH0tq2iYuJjkaLMAoxlHYCN3XfTV+Flo9lCJhRdQEYyvK0pqsSDrJtXVHbCBwjM2QO4dVILI4CoGZRAhHTNE3X9Y7h7ysvrw1ISykSLDF7+9wOvfjw71Z5X8yyzbEFdokgLj6Ojz9zvOuIDlVs5UchyhF0NE9waBnKEwBIK41AMsbI0vfCCGPJsmz5Vaw4MsYIEdU59tt3iEiMsYgvznmrGmSWkGMkFyO0Nif0mzWIrHNEOg86fteagKijjdTaZ/f3+jWfi/AZavFiqPq31fujxoD1vbC/9xxonFieuwccE4fQLxHH0AHagaodlhuBBABp9cF+QYyzL1of9EgH87yofrBeBxh+CL/hOTyqjoPWwVI2OPHx8ckXXnLpgwmJCQn+QEC4VFK7tYiraiWptKHCd/HKx84W5RakuTRWV1vX+OKLL9668scfNzqU2v+74BUF2YtQjCqdCAsEicO+cCkNrNNPOb0HSdnRMAxgjGHQETvYjvCQFLT0nwEGDAyyzT3r1qzZWGEBLDsvKNbjibImIbIBXUQGKExhydElMgL4aAG6IoAUu+lSSYYSBr/XYQyOEKpSHkbOOB/2EL0scoxZ02MME5MSbRsbBTQ37VhjGE4XVAZB70w7Ud+qVnS2A61EcweRi4BAkiAuIV47ZfwpsbNnzD5CVGfYvbbY5Uhq7kfjQUTIOVcTf6zX601JSEhntbVlwufzVSNivXXNocbBRDEAkAEAdWBWzR7KBE9SygQASCGiWkSsPEAb3UQUC6bzu8sxA+oAUK0WovAwMRFp1ufqIegaj6aTgAQASAcAT05OTu3mzZvrfmUHoiRqC6YkbUVYHzEiSgUAiYgVrbSRk/l5AaYHne74ebxji+MKG5XcOpcfABqs8wMRuYgoyfqd7hjBCkgKMK1l7DxNIvIAQLKjjxgQGAQkAaABEQPhURV1XwCgDRHpALDPipRQ2Hu8ANDWurb6/QEUAEgCgGQiqkDE2taICSJKtK7FcFyfE8AKa1yq+ZeIyGP1Zx2EWdOEATwAgNSUlJTU9u3bu5cvX+4TQuxDxLpIz4EDmGWA6b+6GxEbI6QsMJKUZo3d0tYmaauAx2M9WwQAJRBR7jikfztbY2AX/IHzQA8WYJmGl0K4P/981uM5XXP66QFduKy8qxbvtPUknctoMHyi0o1NyX0JDJE+n/n5m0899dSMSAP+qNhO2zkvZur54f5+ZUnQb+CADrExsUlCCMkYQzt/3Q6LQUQZAlO3ioUkeZNpNQW6rjfs3Lmz1tpZ2OKegkSMfW0O0ORcqAkILJP4IFsmw5TtQxm+oG9hCOPZ6i5KqEsgQaZ/JYaRr0rfy2LGQhLrGQtVAY28oSdzhkpLCe0xAL1a14nIsIxjHfO+6gMGai8QwYom9GdWrp7X5fF6UGsPAOvUff09iFfp9BWCo3Nac8wP8VOmPJ3Xr1/vC7t27dqFMeYCgMCmzZu3/rB08Wt3/euuT6xFCa2xiB999MlNOTmd/75rz54NF55//uX19fUb4ABir9b5YPyI8dkPTHlgqsulDdA0187XX3/9gaeeeuozx0Jrjzcppfbll1/ekJ6WPtEQRr2u68lA4EIEYpw11FbXrJ0zd+4Hjz/++Dwiksp8GRHp008/PbdL5843NjT6nh02bEix8kVExLjZs/9za2pq+sT6hgZ6Y+rUezZv3jz9UObL/Px8VlhYKK+//vpxZ5999nNuj7v2g/c/uP3FF19cYOW7ijvu+Me4CRPOehwYEzt27froovPOe4GI6h1tlO/9+9/jcnr0eL6pqakuPz//HwsWLJgLAO6bbrr+ggvOv3iSoQeaOGfCkBTHGEhEzqWUUWYU3i3LysvLbrvx1kfWb17/DQBgwd13X3rKhAm3AGMBkrKBAKIYMkJAoQtder1e/+Ili+fdcN0NL3DOq4QQ/IXnXrhmxIhh10qCRonEkMBDBD5EDFRVV5WsXL3y3VtvunVGeP8+9vCDVx8/YvRt0bExzStXrnkEEd9WG3r1nvfff//q7t27315XV1c0evToOxAxEKJ3bL3/73//+8C/nHvuc5xp3QTIH19/7bWbX3vttY3qe9SfU6ZMue64IUMuDRh6wO32NBBJDwISIHICcnPGhcvtor2le9+dcMqEt4nIh4jez6ZP/2fbjMxz9uzb8/7ZZ579uNXG8Ocg9dlnn72kV26vCzt36dze7XZrDQ0N+tZt21bP+eab55544omZjDGhCl+sjbq88cYbO1900YX/9nqje+7cvevjMyZM+DtjrF5KqZ4Xys/PHzphwoQndF3Ht15767apb0xdHD7erPXCNXfOnHsTkpMv1TQNdmzffuvpp5/+UThRov795ptvntytW7fXDcPYds8991yyYMGCdWps/k8CLPVgvf7qq1cMGXLs5bquS8aQ2cKN1iTuZAZszSVweNiFkFkMAn6/dHs8fPWq1Qsuvvjie6wR+V879ZMjPBUpHAdw5KsIe/XJTY9PiAefzydZKFcR5sDn8AUMpXJbrr9SBgDAr3armqZJAHA11DVkqPsfGoELZYucZscqJ8sGnGFAC1thrBEpYkVbENS0aLSz/Q5WVIZAJLuKD1hLspzAYasD4PG4o8NP8/X8rwP3BO5pRmBAIExrbxbe6Y4yTdUGSzpCMum8MWY4krEYrzdmAAB89bsMWuemJ3QzdFRBLLVjHzt2bN8HHnjg+d69eh8fFx8XclXZ2dkdBw8ePGr4ccePGzVy5L8QscLlcgEAaG3btu3ar1+/lJjo6G5xcXHR9fX1NjN8oFOfe/65Nw8aNOhkQzd8mks79sILL7wGEWdwU6YEw3pa696jx3GdOnYcIqUMMGCaLnTgjDNmEv7DBhw74PzBgwffjIhvWKEcAgDo2qXLgF59+gzftWuXGhuEiPTJRx89eMLYcTcyzuHrr+c89/msWd8q8HfQc0evXggA0CYtre/o0aO7CyHoq6+/6gcAC9ToSEpKO2b48OF9hRAwoF+/Y+67774yRHytqKjInmuSU1N7DB48OKequqoyO9smfSmzbVba0OOGdpFSgBASXS4eaxjSpWlaSDh8544dzZ4YT7raN+V079578NChvVtpdjMAGBWVFXsBQFjejtS+fXa3Pv36d4cQT4bgMejYQSf37tn7fkR82BHqpI5dug46bviwjgAAHTp2fOLmm2/WEfF95z3Ibp997DHHHJNVUVE+GAA8YPofhwNx7fTTTr9i6HHHHWexNSeXlZbe8dprr12raZofgr6x2L59+9zjhg/PFVI2c8aihBBRUkrijHPrGdQZY+6lP/5IADDb5XJtA4CoHrm5I7t27dovZm3UGovFtOzkTJBz/fXXD7j2mmtf6NS509Do6GhwMIDubt26tRl23HHHjR49+vkJEybcwxgLSCl5r7VrzXuYnJzRr1//vl6vN657927nv/vuu/MuvvjiaUSExcXFCAAiPT09p3///gOkEMasdrM6AMBiZz8owHTDtdee3qdfvxsTExM8nGvutOTUGyEGFjDGyiJtYHr06Jo2dOiw5NraWk/btm3bAsC6/1kGy8pzkFdffUO/M886q9Dj8ZBhGMQ1DaU0k5ydw1sxErYPnYNsYI6/SymJcc4qq6rKX3jxhYcQsQaOpHXIkaQGIOiJh0dGYxQt0OMBKfurn0lnn4abPTuICpuIZi3urUkRCUN3hiOsbVKqkKKvGQpz8JAkW4YGw+6YYsrsHY59+iDro4J1wv6iyAwWoeVSqyokLSFTAAKGvEXulQ0sremGIIxJc0Z0EQApKLwZHxfnBcsnUO34Nm/e3CSEqEKEjuS02LGAlRrnTuBKCoSz4OZCCht0Sk3TeKcunXJ+l93Ab33PfxFJDAAwYMCAhKefevqZPn37jAgEArBp06Y9GzZs+KSiuvrn9LSUHr165v4lMyOr88gRIy6fOXNmzIQJE65ExAYA0KM8nkphCAroerOU0ncw57QKS5JGjxsziogg4PdVI4tK69kzt8e4ceO6fjNnziYnSBNCICL6OLBSKYTctXv3ihUrVjyYnJxcWV9fn6Zp2rE9e/a8uF27dh3Gjhnz0OWXX76ZMbZASskBQLg4r/f5/dLv98cCAEdE4+2335t04kknX42MwcrVq98cP37c3YhYj8qG4KCPPDNW53LJ5qZmiRwlAnrDNmCGz+eTfn+gISEhPubqSVf/c968RSvPP//8pXl5eZq56cFAc3OzDPgDjQkJCSpUalRWV7+ycOHChdHR0S6/3++PjY09v3v37tdVVVYFvv7m6+nt2rX7WkrAkpLdvrKysu8VUNA0t09KKRsbGhq/X7z4vfT09Dl1dXXxREaAMVcJ57z5p5U/VQNAo7Vhkoi8Rggha2pqyr6dN+/V1LS07wy/nycnJ8RmZLQ/LzU15Zwhg4dMeuGFF6Yj4jqV84bEmgzDkAF/oDo+Li7thhtuvLeoqOhrTdMqDMPgACA8Lk+9EIKEIMMxL9osICLKHj165HTu0ukvQghh6HoV17TY/v37ndamTZuM0tLS7QCAQggCAKqqqrp34cKF73HOqbS0NHvQsYMK0tu0yamorJi7ZePGZ7nbreu67LR69S/bAKDMmpd9Qsi6Zp9PSgl1asbJz89njHF50kkndbz5ppvf79qtaze/3wfrNmz4vqKs8rnm5pqytJQ2g9Patj23bZs2x447Ydztc2bP2XzC+BNeJSIqLi5GKC6G5ub6GMMwyNfcLLjLBSefcsp9kyZN2omIi6zcagCABr/f3ySEMFwuV20rMwj/y3kXjE9OTolrbm6q1TQpklKShuf/M//CwvzCpyMzrLxZCEG6HgC3+3/brwst9J+8dtXqr4mIdF03hBCSSEgikoKEFCL4MoQhDd2Qwgj+jIgk2e8hKYQhA4GAQVLSzJkzJ6v4/X/xzpkBAGzfvuM9IqJAIKATkRSGeS1CCCkMIYQQsqmxkW688fobnZ87HPfBWsDT/vPlf34hIvL5fIbqW0FCkiCzz8NehmHeCxIUvF/WvfP5fAYR0datW7+EIPOm2pyz4udfdlvXK4hIXad5TwXZL/s+O/7e4hXWLvVeqy9p8eLFr1kLmnPcwScfffKs2Qa/MAzDGj9CCud1RWiLEMFrD2kvOf60/m4YhkFEtGvnzoUAkGABIWb1edS2bdunExHpAV23+1Go++8Y49Ty+sN/rs61evXqTwFAczAgh2OccgCAxYsXn6EHdPL7/ULXdev6g8+n3+83iIjmfP11MQC4DmcbjiR7BQDw2fTPbg0EAuTz+eWPP/44f8iQIX1DmItBg3qtX7/+k6VLl2775+3/fBYAMtRnV65c+QgR0caNG/fl5OTkqgWrtXMq1uaWG285s6amJuDz+UqnT5/+Vl1d3U4ionfeeeduCGOs1TO/a9euKUREq1at+gIA3M7vff6p54c0NDSsk1LSyy+/+LLz3m3evPleIqJNmza9gYhwyy23XLRv3756IqINGzZsOOecczozxvbb7gONj0cffvTvTY1N1OxrpnsL7r3H+p0GADBlypRbDF2nQCDQREQ6EdGPS36cBwAx6vPfzP7mhoAeoNLS0tJ//OMffVvrx3lz5uQJIWj7zp2rAaBja/PqtPemPU5EVFdbu7VrdnbWQaxH8Nn0z54iIiovL18MACHVv6NGjUqtqamepeu6nDdv3uMA4Faf+7j40+esdaxOCNFERPKz6dPfAgCvas+yZcuetr57EQBEITpcssx8KnztldcuDwQC1NTUVFpcXHx/U1PTEr/fbzzxxBMXWExTa/cndvXqNfOIiHbt2vHofuZ699q166YLYdCGDeteU+NMXceKFSueJCKqr6sXs2bNfBXMnDH7OGnUSR23bt3+pRCC9pbsLbnhhhtGAADMnTtXAwC48847T2hqaqojIiEMUWeNr9nJyclZ6hwvvPDCWU1NTdX19XW1Dz/8wOlhaxpDREhOTs7asWPHJiISCxYsmLNjx441RESLlyye1tqzsXz58omSJFVWVTZffvnlYw70HB7NBzuYfIdp06bd3KN3r3F+v99g5mGZ9cpQbSCnT1145RgLSjQIIcnlcvFNmzb9/M+b/vk2EaHyvzs6QhWOCBUp7U6TayFAYKQd1sUqPz8frZ2bp1PnLsnW6o82a6IEP5GFsE2KQbLzkmR4grmVg+X3k+NcAADQtWtXV3JaSrT6jvDPhlQoqtAjs1ixcIscB4vGrD9VLpgjlBix4kU5A6hfBbXUMFTMlBwq6hZrhIh2f9itlcE/FRtlVX6CIUV62/btsyyfQLCKB5t1PVCm2FnpNIy2r86s2JAyqExv95Nlp2SLngaP7gDQyerXwwtuRCuPOmOhIVpEhKOjVFoxSdHde3TLc7lc1NTUuOmGG264bcmSJSutRY8REf74449rRo4cee3gwYNPeezxx+4CgLJ58+Zxa4wKa0xJr9d7wHyPvLw8CQDs3L+ce0JCQoKrurb6l/PPP//ehvr6bwCAevXp85f27dsnWVVYIf1oGFIzz6klT5gwId5K5PYSEd5w6w2rm5qa6hBRZrTNTHTS4VLKWAAAYY6l9rfeetvlbdq0ia2sqNz28ssvT/rkk0+2CiF+k/iyyrG0XAwwFMGgQMYgEAg0rVu3bq1u6M3HDDxm+HvvvHMzIgrrOjmauWYU44oxwgAQsxL1WVxcogcRgTPEkSNHuqwkeC0cfEhhP02i1uUyDmqICxFt3VPtorMv0qzzeohImz9/foOvqble0zR0e73dACDe7XZbYS3TU6uxsbF806ZNWwEAx44b99dHHnzkJitfCAGgyfpuHpFUR6QRI0ec5HK5wO/XP8zLy3vI5/PNcrvdfOzYsadZYJUcoAyta2c5OTlM08zAkaa5ubO/wu4FkQQNAIFzlz/4xCLl5V04sG1GxkQAoD0le7489dQJkxnivrlz56rv4V/N/2r7V198+WhtbV1lSmpqxgUXnDccAGD06NEAABAXF9eAyAzDMGDXnt01Pp+vqVvXrie+NnXqPWjmayAnXg8AAUSOjLkwPPohpcTCewtHpKeld9Z1fefDDz/8r61bt76j6zp17th54DkXntPZyuVy1paDO8odIKJW00X+JwCWVakjL7/88u4nnnjiZSQlaZpmL+rM1uJmIeEGVbwuUYZapEhTWFQISQCAtbW1gfc/+KBg7da1OwEAj4oEtxb5QBIAESQxW2SIMwao4RFh40YOGRKVkBjnMbc52LJaMDw0CKZWVwjYkS1veWl5aYsvSk1N5dFeryu4DjvymKiV0SMdHnytjjgLaFiq6wqQSJIcIpeE22aJNtCTYRWBkSCKSuxmwZwsZt2nkDCqBAAycxsCgUBGu/aZ7QEA1q5da4MPxrR61Q8MHI4EtvyFMqFWSV3WUCF1nSGVnUzXdfJGRXU76aSTuhER5BUVHdaZRghhz13osMoJ8Qb9r+esWm4wTj759JyExMRMIsJt27auXLJkyTIrD8QuqyciLCsrKwWA9YyxBgCQo0ePJrU6qTXyYBgzRKTc3Nz0zjldTgUA2L199xqfz7dz/boNW0ACdunUqcv1V1/d38qLAWeKAzNFXCAQ8MXOnDnTg4g6IvoQUfvmm2/uS0hI6C2lZJu3bKl23g2/X48GAGhsaEh7680372vfvt3wurq6qukzpt/+1FNPzVfXe1gCruYzGPIUc8ZVnk/T008/fXtVecW3nHNtwhmn3/7wAw+fCQAUFeUBBghCSmoymkQY+JBmCA9lU3NDIiICSRnT2NgYh4iioKBAhleIc25eD9e0lHdefvn2b7/99oqZMz+7b/r06ZOnT59+1cyZM898442Xujo/o3FmmEDWSFi4bGFP6/77EdGYNu3Dv0THxI4WQui11ZUrAKA2EAgwAABDGG4AAN0w1k2aNOn22tr6xTExMTTxgol3TDx74iBrLPlMsCtCNn2q7/952z+HpaanjvH7/bRz5/Y5jLHm0tLSNcIQ0KZN+imXXnrpMDUWrXFHqk82b96MUpLKSeNWX4gIsgWEwSEbUht97lln9IqOisqqq6uTGzdufAcRS4WUfMyYMYaSSiAifOaFZ1ZVVVRucLk0ysxs3xsAotX2C9EdICmYJFlbWFBQuGnTls8kAYw76aSJ+fn5ExCAMjPS6gDAQLQjCy2A5vGjjv+LN8rLtm/duvPLL7/86ZdffvnY7/evT0tL63b6iWdcDwCaszIdAMDN3aYOuZQgZeAPjbLY/vIdpJSeSVdd/Xhqamr7QECXQJyB03+NZDDXCkNZCiVGGTKfownLXS4XLl++4tP8/PyvDtuE8f/VceFMMB7+JHclGTB85MhMj9sTZfKzpjG2lGAD3RD7GIAQixhbYiEkh8psZm19XYtdY5/u3dHtcYcl0UsHuICQ6jxbZBODoNrOx3Owm1LIiMCQtbKdUQDLOUYkgZ3fFF5A4WTVbDaHIASMBdWrJEgCQAKUkkR0dHRc98456RZ7YXeQ7vf7nW2wmShktugpWYlXiOpSVaU6AyJmsZ5SgUSZlZHBhw0bFg2gMmMO4+FpCbYlmYbYkoTzeTyqJreMjNR0khQnpYSVK1fpqsLOySeqhS0/P585LIPIms+sPJxgqOkAEAT+dfudV6Snp3VobGxq+m7xd4vy8/O1D4o++L6qqrY6Pj4+btTYsVcAgMtKaHZuJDwAAFlZWe1+Xrbs3ZKS3e+VlZW9XVJS8p8RI0be5na7o8srKrZPnz79TcciigDSBQDQo0ePYeedf34eEXl2796z9corr1Rz5W/uR8MIcMXIQtizyLi9AdH++c/CFW+9/cZLDfUNvvj4hMS88/KeAYD01PSMWgAAkpKsPKMWiy8AgK6rKmTWLIRoNefN5XKRxSzGjB8//tYxY8a8dtppE+6ZMOG0glNOOWXKaaed9nZur373AUCMYqI0l9sPABAdE5312Wefvbp+/fqvS0tLPyjZU/L5WWed8XRcfFx6RUXlqg8+KHoTLBkJkxkUzIpvxS9YsOCb779fVFBVUQWdOnVKevixh68joujYqKgyq93hDC8BABs7buzEpKTktJqamtqioqLKe+65R3vnzXfqy8rLAhkZGcl5eXljQ0IEYX3D0ZyEW4yZsC0iY2beqWEYISHm+KT4GM3lIsMQekVFRbnjOXAy/7R+/frmysrKHQCALhdvn5qamqA0r6KiNCGJUArpz8rKWvDee1P/1VBfvywuNjbpr5f+9eHc3OzkmMTEJiKpIwLTHKQB5Ztr9m033jasU8dOwwEAVqxcWZWfn+++5ZZbttbW1q5BRBg6dOiZANCC4dV1nSMiSJIUCMg/tBYW29/ubfLkySf1zO15mmEYkjMNiSQI5WFHoXfU9mJjpnGzYg6kDP6OSEq32401NTVlr7449RFEDFjg4ajqZHTo3zJ0hMBs1ujIVBG275zTx+Vyx+i6TmaYlpkLOanF3AI1CuhaRsMQZr3nSIhHAABfU3N5+LnS22RHZMiZ8z8KRu8ogg9iaDgKQlVfrPbZWK2V54wsgKXAmjJSDhm9srWIGAsqyaOjnVZbycpaJwAQhgGJiYnQoWNnT4TnQYQzY3aoMmQ5juAFiWFSyBaD5vF6oGPHjuZO9jAjLM3QgvIXGNZGPHo3jLquS0QUnHNISkmKcwgktqiPLCgoUCr5NgAjQYp31IUQYn+PuFVUEtevf58TNU3Tdu3aueyWW275rLCw0Jg6dercsoq9T/gDAcrIyBg/+vjjBwghMC8vzxkX1wAAEhMSoo8ZMGB0RkbWhWlpaZdkZGSMBaDG8vLyH2bMnHnZwoULl0opmbXYktp9MMbiETHaMAzo2rVrn6+++irfIaHy625isQWwpLSsCMgygw3j6YlAStA49yXfccfkL5b9tOxpv98PnTp37vDJR59Mnj794wFWW7h7f0wqmkwNY8wvGht91mYxwoMuFfPKSkpKllRXVz+yb1/pM+WlZU/VVFU9WFdX93RNbd13AOAwhzcXfI7c1adPn85du3Ydl56efl5GZsYEzpmrqqrq448//ujGf//739tDwLR1tQE9kDZw4MDUU089dcG69Rs+lAKgXYf2lz7xxBPPLvjuu0yLHdOdLCpjjDwJng5dcrqcjQiwc+fO7x588MGfCwsLjYcee+jr8vLKdxEZ9OzZcwIAtLHC2i24dWlpWkm5X3BBnHFhhW1D1mmUKKUQCEDM4/GISJZbRATx8fFel4unm/9Gf3Nzsz3m/X6/Zna5iElMTOz86KPP7pw7b+4r9fV1/g4dO/R67pl/P3b//fe3jY6O2Q2ApOsyENzxAwGAe/TY0VckJCa0ra6trX6/6P1phYWFAQAQS5YsmdbY2FjVvn279AcLH+ztYHitAWg+j0hgGIYh/sgAS2uNPI6Li0s5/7wL74qPj2M+n1+4NA8zd+sUsnAodWunqa2tfQmhi5CuG8i5hj/88MPMacXTVhxtmlcUJjEKSsCRMwBhMxwI/LBHCBEAoGPnjh2jo6NQ9weEtGI9ijFRYlEqROfUf2oh9kkSGDBCRPT5fHL37t2rnGxZYWEhdOzakdm3WJ0EWwlFMgCUGKKYbofwSEau5BMsVGoBIhvzIYaBVftj0g6BhmqcBm2CnKKmzqrGlicxQZfGOXjcbnQwWGoykk6GzBlmZcBAogQkx0Nhbz4YMCVoigzA2pyYeXEMYqOi4kx8lUdHYLAG/2wl00oeJaozBQUFVFhYCJs2bdoqpKgFgNSe3Xq2tQQ5G0eNGsXnz58v1MLSmkixg9Gq3bdvnz/CSCbnBnPSpEn9srOz+wshaMf2HVF33XXX3zp16uSvqqqqLdld4s7KyvJnZGSk3fbPfx47f9GiJUVFRU7BTh0AoLq2Zu/aNWvfjI2NberWvft5sTExfVeu/KXipJNOvrmqqmppXl4eR0SpQjDIeMCaRxsWf7f4OUHUd+zY0WcOHTr01scee2w7Ir7wa1n/YgthIRFJScA4Ajfzqpz4QwohQAiDb926lSMinHPaKS/M/WHJ2L59+ww+fuTxVyelJTUEArrhdrl5dGJiq2BPU3p7iEaTlHqrjJoFNAL+QMXECyf+87v53y1y8LABJxlg60BJ4TVDffq+xQsWv6j79fUD+g8Yn5SScum+vXtr+h9zzJTq6urFRUVF3KkfhaqaENETCATiEXHv1ddc9c9Zs2Z1a9++/YALL7jgwpKSvRXWuerVmCgoKMDC++6DO/9+9znt2rfLllKKvXv3Jk+ePPnqnJyc8qqq2kBdXZ0HAAJZWVl97r///pMnT578dnFxMZs4caKwRbfN3Z1+EAALCM2NnWSh71u7dm3VwEEDRWxcrDs+Mb4PIs63ChAIACg/P58XFBSIsWPHxqWmp3cHAGpqqt/c2NhYba+5us4sMB3V3NCQav38/TVr1vTPzc29bsCggRfdddfkWCFEDGNYL3y+agCA4uJinHjeebJNmzZZ3Xp0O0kIQVXl5bXdc7p3fuWVV07xGYavrKwyGRHLo6Oju4+fcPK5d+ff/Z3FIqKNOhCAEKXKR3OmZOyH/Tv6AZYSGftg2geX5Ob2GGIIIV2aiyHaK6lj7rZEIymMHWGhZetWrg253W5WVl6+/rlXXnnCsdAdNR0ZnkCuVqgIasF4JJbLtKQUM6fBMbkSWCyQkgtQXJZTbT3MN0/pQyEiGoYRSEpL2RTOBCQkJLgJAYlCVepDQoSqZRJagBdJ0maPlJQDQ2Y3UNoiE8IBRSJeOTpZ0v0pkSuwFVGxnKCFnIJzzBMBeTxe6Nm9e4s3VFZXWnkLiE7CjLU2PoLOUbYshROfohWbS0xJ6WyFCg4/1HFyN62NRjo6Hj1EBM45LFmyZNfateu2ZmZm5mRlZ/V9asqUWxDxAQAwTIbcBK/PPPnC6d4Yreff//73xQMHDlysBpmwFlcGUFJTU1PHGIP77rsvxNqDlHEAAJx33nnnp6SmJBiGYZx08knHnnTySceq590SbxSMMerRs+c5BPAeANSqnhd+M5m6bG/ZnjFjxjwFALWzPp8VGDtu7FM5OV3b3H///Zk33HADFBUVOa1ImN/viwYA2LRpU+nosaOfBQBWUlISk5GRMe7CCy98eMOGDdsQcVZRURGfOHHir939SzUfWCyLk30nsx+BrAOqfb7dL7304s33FRbOSklNTRo9cnRMIBAgTdMg2rTSijy8hBWOIzICgUCrbZUBk8VwuVy1fznrL6sXzVvEACDgDKERkXAAZNB1wwsA4A/4S04Yc8IbAFD22mtvb/7LX848Ny09Pfv9998fcvLJJy9OS0sLAc+MMw0AgDPOvIxpRIRr1qzZ9cWMGbf87Yqr3muT2Ta7TZs2GdZnfOBMiCByTzjl1FEej4cZhuE/44wzjjvjjDOOCw2/6o1erzfmgvMuGISI/yYHdYNgbkKFIQ9mfSDGmd+cp20GnQAApjw95ZfTzzpjY1p6Wo/eub1vHjRo0DJEXGxZMEFhYaFRWFgIX3zx5UUpKanpuq7jhg3rN1kgRwMAQ3JOptgpMM2juSxbnoZnnnnmyYL8goFpaakDTzhh9BjDENFSyhJh5jNCXl4e4MSJUFBQMLBz504phmFQl5yc7IcffvgRIgJJZHBzjtWFEEa7rKyzLrnkkhcsqQy0Q4SAwDgTcXFxPsYYfPzxx39IJouFAwPOOXXt2rXzccOH3aJUM7nGgHEAZiWuc7WoO8M9yIILsIM9UInMwhDEGIN1a9d+Pmv69HVSSna0exGZbB1rkTgs4LCOFeScSwBIjI6O7hjkXKQjVVc6EphZRGCoQA5S0EHPWlj0GE9MVYRFLYWk1ISQLUJ8yt/PDkeSAwCxYC5WSOhYVfMJM29PvfeAA4CCF2RX/jmjg9aYBGb+XZlI28UYCpS1Aq7smK+lYRYfH9/iTaWl5YpVsMPjIZFJlT2jCgqZBGa/zLA5d6TLqgU9Pj62DwB4WwlzHT6gxaAFs6i280cLeWx6yqOYPfurxyorq6pjYmLcf7viin989dVXk8eNGzdUShlPRCnPPPPcvRPPP/ftSZMmPVpcXPz6999/38PO8UEURAQCKQoA4qy5ye142ezVwIED+3Tu3PkvACANwxB7S0tX19TULKqoqPi5srJy1a5du3bV1tYiAFDbNumjbr755sttBtux6UIN4zIzM+OJiN1+x+0fV1VXLU5MTPSecMIJD3bo0KE751zm5eUpytvt8/lSAACampp8Xq83BgDKiqZNK6yurqrOysqKu+OOO57t06fPyPPOO0/8WhkYl8sVkEKSJewcMgYkomEYBnHOWazbrZ47/vLLL/8wb/78QgBo9jX7QEiJjDMeFRXVOsBC1NW+rLm5mVob5oIoIKUkSRLef/P9JJXwbTJpAoQQaOXPORLOpZ1dOWHCBC8RsSuvvHTTnj27Z0VFRbHBgwZfN3HixJEnnHCCEbLhDf5Nc8XERJkrHPHrbrpp4dKflhYhIfp13W/NcdEA4LEcLuj6Sdf37dix43FSSmpoaMR9Jft+rK2t/qa8ovz7ioqKH/bs2bOuudmHACDTM9LHX3jhhQMZYzK8OtCQJqCUUnoPsLGo0g2dpJBacIkmVlJSsnHFsuVvS0mYlZWV88Ybb0y97fbb84QQSVJK77hx47p+++239w0bNvSe6Ogo9+7duzc/9uAT3yAiFBcXB+0okAgRhcvl9VshWj516tQtn8/4fLIQssHvD2gWxuack9exLcPhw4dPcLndXkTEkpKS7bW1tTNramrm1tfVfV9ZXrmovLyi1B/wU3x8fOb5558/1hmgra6oiAcAYsigpKQk3crpTgCAVDDtj6L/kAALAJiUEu6dfO/Edu2yOxiGIewqLimD/tdW7lHLHFlzhVERHKVoTRIIEVllZXn91KlTZ1uyDH+IDgwmVR+ZtUpVUPXo0bsf0/ix5q4TkSMDbiKtIInkADp22xwpFrbljcVscMZBSiHI728KP2+UJ6qry+3mwhAtOBB0/GeDJwoFQM6YQ0StZasSEIMzBzsQUHDG8RVrqsCVXSlHLMTsuYU0hYyMQRTo8Xq9djuKi82QysaNG2saGhoIQDLlO2gvDo4wJAt7DiKmODqAXmxsfCYARMnDHKsLyEAwf51CrzmkCIKOnoQsy4sPH3/88TkzZkx/sKmpKZCQkJAwfvz4+994/Y2vt2zZPG/nzp2LrrrqisK2GW0SGxoaAsuWLZ+n6/peXdcRABghaYZhyPTU9N4le0s+KS+vWFBWVr5g796986uqKhfOmDHjTkR0AQA/9ZRTbk5PT08DAPafL/+zoHdu7slJSUknp6WljevXr9/YQSMGjXnyyScfra2rFXFxsWzUqJHnAkCyx+MRABBX39iYAqYqQGxJSQnTNE2uWbNm148//Ph0fV2d7Nq1a+79hfffLKV0O0KLXr8vkAKmWW+U0j265R//WLRw4aL8+rp6ysnJ6fLEY489S0S9rY3XQd/DvLw8KwSKJE0gKaSUIQUuQhfM2jbxmqYml3oOiAgnTpz47IoVK+Z5o7weklJKKbXKuspWQYIQQhIQSCEcFXWRNqrgMgwBXNNcn83+7PmG+tqPqisrZ1RWVn5SVVVZ1FBX+8H3P3x/HQC4bVkXNENOUpDbMAyXqiKcOXPmQzXV1RuSkpO6Xv63y5+QUmY6+0kIM5QmpfQiYpLz+q677rpndu/ePdutuWKEECQM0TY2NraNdU4+/pTx41NSU1IZY/jBBx++n5GVcXJiYvIp6WnpJ6alpZ3QtWvXcV999dWHAMDiYuO6jhgxYjIRcaXobl0uR0QvAEhdF3FgChtTeJgaAEAaMgAESBJjFNuo7MwmXjDx9e++W/S1pmnQu3fv3nf9858fbNuyee62rVu/fvvfb88dM2bMPYmJid6ysrKS6dOnX79oyaKVUkpUY8Dn88UAIENE0E0fQbsfrr7u6sWLf1g8OyoqilvAN1nXje7W2iLHjRt3dlxc3OkAAOvWbVg9aNCgvyYmJp6enJx8SlJS0vjU9NQTbrrtxmsb6huqoqKisG2btjcBQG+XyyUBQNu9d28vAMC42Fjvy1OnPlZfX7+gsrJyfknJ3jnl5RVzFi9e/AwApDv1x/4IAAsBQObm5iaPHD1qglqo7fJMS8dKMRQqucoOPYWpGCnjE3NXKMjlduGGDZs+nTZt2gLOOf0RfIekaC2Yd/gOZW8xsP+AtISEhARQ2hAqxYo7Jq1IQ1GagNdZD0NoTqGMMxBCGnsr9woAu1pRpQ918bjdICN51Thyr1T1oB2KVLIL6j+SIECAkCKkytBsf0i4ObLzu6NSUSm5g3XdIW2QMvS8LbwOQ98vpAgJ7SqoFx8f6wpfkEpLyzcahlFpDnoiM1oggMjKvXLYtZqhWWuDoZovQ0GOAj+xsbEJvXr1Sm6RBHrYgsr7edIBAIGOKnE/VSF4xRVXTHnxxecmbVi/fllTU2N1u/btYjt37nJMu3btekiSxqaNm9ZPmTLljsmT77reYcrMDMNgLpeLud3uhDbp6QMTExNGJCYmDElNih+alJQ8GBBOBABXYmJi9rhxJ46Ojo5m1dU1W4qKi6ZUVVXt4Zw3AkD13r17K0p3lG5/4IEHHi3dt+9bAIa5uT2P6969+8QzzzyTA0Bqc0OjZkeFzAUdiAjPPOfMObt27p4JwIwTxp1w7aWXXnqtMn4GAMldvAYAmKZp1X6/v5kxRkSEZ5555tQNGze82NTUVD/+5JP7Pfvcs89KKRMc8hAHD8CNQDUANSHD2oAwtoYMG0nlQKRLKaL27NnjVc9BQUEBMsbogYIHnti1e/e66OhotzD02J1btqa3dh5d12sN3QCuac2VlZWB/TRpNxGs5oilKSnJ2ZrLPSwqJqpvdHR0t6gob+eYGO9QjjAGAFzWXIdAtCsQCOhM4zWNjY0BxbT961//2rR505apPl9z3YnjTxyUn3/vVCllutvtlgDADWk0WNH+6prGxjIAgDVr1hAA4Jo1a3a9+uqr91VWVW7XNA0bGuqTo6Ojs8x5wpuVkZlxrjkf7Pv+4YcfLETEKiISiNiEiE3Nzc0lr7zySkFFRcVsAIBhw4Yel9Upq5eUEvLz89VcJCxdK0YkApH2ekFmT1QKQ0gppXCS9hbLWj5y5MjzP/vss4dL9u1bGxMTo3fs3KVfx06djs/IzMhqaKivW7ly5ex777rrottuu222pUBvF3zU19cDIvqIyGisq2Nh97nxmmuu+dfOnTsXu93ueJKUVFFV3duKIMeddsppF3Ts2DG5saGxecmSxVNKSkqUKr8fEf2apskP3v1gdklJycdCStm7T+9uV155ZZ5hGCoKrUspdUnkadu2bWeP13tcXFxcTkpKUnpqckqH2NjYHhBaC33UHpoz9wAR6aWXXrmwTZv04/x+P7ndbubIOTBDUWHWOCYLEsw4sRN80UwLkpKIAFlVZZU+a9bsdxAxIIRgrSWiHk18H4FwsHjOOe7wy2ANGXJsbGpKsmkxxGxhKtsqJ5j4zVo0ljnzyRkAlxwMMoABA5/P558/f3GLBNTk5GQlaEoMGCp5hxB/PSU76MhvUiHiiIs9hiaeM2DBcCpFXiQMCM0BM8/jIMesXDPVptY8GCG8e8gEmuHsUSBgeBxnI3OXtmoj53wfAKSiE1JZ186UVZIldKrYXtOP0wwZI5mip2buGaBhGBATG9Nm5Lgxx65Zs2YLHCGbKAIKeoMyAOa83qPQpcLKFYHbb7/j37fffsdnt956a//Bg4/rnJ6ekr5nz1731q2bdxYUFHwLADss42V1kca0adOmf/HFF9Eej6c0KsqzRQgSAgRDaXAhWMKOHTtWA4CfxTLjs88/m7vo++/mRkdFvfb+++8vUb5/zpQaxljD22+/c72Lu65raGrIdLt5RXFxsQsAyr+c/eUDP/+yYsH2XTsaAKDCcQmVL7z0wtXHHHPM2NLyitHEzIRnXdcREeu++uqrh3/4Yena+qaG5QBQpZhnRPQPGjTo76+//sr0TZt2nKULP4uKiopDxNqDBVgqHLho0aKvPB7P7Zqm6Uu+XzIvuD0AWL5y+ewpj025ua65ocumDRt2q2FUWFiozIu/jU5LOrtTdvaVNTU1GcuX/7TD2pxRuGn5nDlzvliy5McCAbgWAKrDob9aAxZ9/31Rk8+3nHNOfr8/4HK5XH6/Hw3DkIbRZKDLE1+xr6IeABqtojP68quv3t2waVMFulxbFy5cuE99n9XGF1977bVfKiqqTtxbui8ZADzW4i5nz5799q5duxs1jS9fs2LFegCAwsJC5/V95xPi3My0tNF7S/dW1tfXryciSE6Orvn6m68fnfPt3E6NjfWzd+7cuc0BWmxBUUTc+dhjj93g9Ub/zRdoivMyr4uIoKCggO677z4goKbPPpt+/8yZM5cJoc8Gs6ggpNhL/fvVV199Ny0lrb60vHSjBawcyzUhIladddZZdyUlJb183Y03jujds2cPRPTW1lbXLF/5yy8vv/DyAgCoU17CzvSEH3744Zcnn3zmXt3vS128ePE8x+/QMl7efsNtN/yjf27/NdW1tenzF8z9EQBcAGBUVlS+d99995f7/b61L730kjIct8Hh3XffDQUFBfTXv/71oe5du+9t8jefUVNT02gtjPqyZd9PLa+q2iUCATd3u3eBEDox0nVD15lkiRXV1TUAUPZH0m9Aq/Tdu2b12qWWPYrhtEAJsRqx7UaCViCmDYv5sm10hLBtOVauXPkNACRa4ZGjamZX4asd23a8G2KVQ6Zli20PJITw+310yy03/uOgwl6HcO6Piz/+R9CqKNjnRsg9EvZLCKc9i7JuMYKfU/Ywu3ZtyM3NbW+FI2014ZUrVhYTEVn3z/x+I9SSxrbhMUItYkLeIwzbTsm0ugm1kdF1XScimr9gwXvgsG1R7Zjx6Yw3nOMxoh2N6g+DQqyBnPY9to2OEWbfY/3d7/frREQrVqy839HvapxGNzU1/WC2w+x/IUgalj2RfV3U0pLH7oMw66jm5mZD13V65plnHrXOxw/DWOEAAAsWfHeWsspRbVM2QyQoaJUzZ850APAcDVY5Ea4VW82pA7vQBCPwrgd78LDvaiVw/XtiS/yv6Hf4Ax+HcH14CJ8/Un22Xz03K2f0UK6HWeM+/Hs1COY87O9ZCH+pIxYAoqzvZvA/dDAAgKKiIiaFhJuuv2lEVnZmD103iCG3UmBNVkKAAEEOuxGSVlavRQ5I6cg6CdIEjHMmhDBWrVpVDAA1wqwsOarBaVDI3Bpv5DS5JjCMwxbvUXo8wDTMtEOvoMJitoGMyeYQM1Xlrf5XUjfBRnOTeHIoqBuGsXft2rX1iAjKsBYAwBttq7iT8xFSljQtHikKvpzvQYahoTE62JiWTZNjyGiVoaM3pGIQg9ZAwfsDLcRIIUw9yZZOAACPx5Xs7HcV7WDIDXtMW19n6QXaaum2a4H1jAgQ5nc7w4jB5HvSNA26du16ZKjwiNOgDBGaxaN4sVQ5WUVFRdyyIeFOyxxnOESN0ry8PPt9RUVF3PkiIm4lmzMrjCGtHCi2n1wQsjYlzKrgsp8I9fNIC5z6XsWKqQXN8ZlInyPn5xwb1f0tbK0uhA5fuxav/YFXZX1iFUS1+HV+fj6zrFHscxyMqGv4PXH2Q6T+cPZVK9fAwq4DAYCPGjVKU98Z6XOO62Ph9l3qc8r6xXmtEJS0UfcpvA8jjQ22v3vWSv+FzLqO8zHH+1lRURG/5557nGPX+VJjXLWBh4EnRERw3GdDWagBgJaTk+MhIj537lzN8cy0uFbreWNE1Dhq1ChdnTcvL0/d45D7PmnSJFdeXp7bUfTxh0Lt2tw5c18gImpubjYMw9yhG9YO3XyFmfYqpsRmrUQIq6WbJsFUVVVVMWzYsC5qcB2F/WMyWDt2vUtE5LcYLCezp/qoubmJbrjhhr8fJgZLTWLu/3z55SeKyTGNpp0slWEyWQZZbJLJbBlOY2Xr5+bvDJs52rp167sAwMOZo9LS8pkhBseKlTL2b+ZMRuh7IpkwR2Sw5s+PyGB98sknb6rrjmTe7GSwWjtfi5+FmU4bhmU+bpowTweAKNUOZfxcWVkzP6T/w0ymWzW+djwrpJ4TIaTf51P9/9JhZDstBmvBWboeZLDIYUxtGEFW+Ztvvp5xtDJYjjCdlSt6wN06Q0Tnrj4iqFDAIfhi4FiQI7IEjDMI/Yz5UqDpQMBC07QQiZMwsLbf6w5/WVY3kUANqmtzLtyqrUExaDoUf0oM/24HEFPXsT/WA5ztCN4o5vxsa0AvYp+rvOFWzsta3t8W92y/z2F+fj7jnIfcL8YYcI3vz7CYBcepamewzw/mvKqv7GtsnZ1i6jvDx4Xz346xySyGyu0APS3AmPVy5eTkeObOnas5waM6XxjYdH7elZ+fb7fLAcqc7+OqbX8o42d1MWeffHZ2yZ6SnUQkA4GAIGsxFk6ApVsvtdAZwfBTi8WGSPp8PoOIaPHiJd8CQOzRGB50Ln67wgCWcxFX/XK4AZb1ICesXLHyJxUiVAu8WjDV/bGBTQjACQVY6v4oYLNt27bnnSEVteOpra37yjqfHg4U9veKBDRC/u0IJ5sgfP8Aa/qn09+yQ4RGaOjTDstRMEQYHh5sAXRauQ6rX2n79u2LASBZ7eDURLpjx465NsASwb480HWHgEI71CqkFWambVu3FgGAix0GkBMRYOlGC2Ds95vP5ddfH/UAS/GasXBwSbFJANDR8V4nmHABgNuxG3cuLvZCEuGIsl6a9R2aI6Sy37CRA1QwAEjt2bNn15iYmDbW58HK+WrtvrjAlPjQpjpjzwAAU3JJREFUws59oPMe9vXDATY8CW0SOuX0yukCADFh7cADhNM8AJARHR2d4byXBwB8mmOhZo4Q1/7ul/M+o/V+DgcREg6bz9v06tVrWN++fY8BgMSDCBHGWS/N0QZ1z/bX3vAjBkw5g/2Nd279nkUAO9w6pwdsyU/7d4kAkBL2DNivoqIiHtaO9gCQHXavWQQ2lQNAZwDoE+HZcyYxZwNAX+f3He2HppS7Tz/39MFp6WltpJTIXab4nMpldjjHtqjKUi5aLUx3pbla+/0BqKws/wAAGsKT+Y7a8IQj1kQQVE+3jEKRHSb8rUJXMRDjSUhKiAtdVqSpHg/M1MMiSyqClCGxkmpQjbaq7KwwmwoRNjc3Nzt2oYSI0K1btxQASrJ3yw5vwZDyf0eH2JWBYUnjzqR2VTloNj80bKdECSNEDplz2mDSlGggJDs0p+RA1O43JBSIwTsVUoXoiGSHtJlBHAC4HJYcQETQ1NjUpO6JrfEWfp1hIUxJMkTKxBZ/RSVlD2AI0bdzVueOW/ds3ZSfn4/OMO3hOyRErAOnoxNUERAiICQnJ2cWFRU9lJCQ0Isx3rx06ZJ3r7nmmqlhoW1kjJGUMuX5559/fPDgwcfXNzTMufL88wu2lZWVWvc3+ssvv/xXVna7fgG/rDHFzaWbMaZx7pL79pVUvPHvN2Z/8N4HnzlADwFA0rfffvtKYmJiO13oDSDAxRmXlgJ38969e1dNmTLlfURcHe5aoXSeJk+efOnw4cMv6NKlS6bH444WQjbtKdlTs3bN2gVXX331U4hYZSUdqwRuGjdsXObDTz/8WHRMdBfDMOqZuThz5FwXUjRt3rxlT2FBwWuI+Iv6bI8ePVJeffXVK2NjYru5PdoWRGgyApRmgJHGkXNLKyyOiOYWFBS8UVxcHIADFF6o7waAjMcfn3LV4MHHnpyVnZ3GOQPd0MtL9+7b8OmnH72LiHOsgoNwYCY9noTOL7ww5ebcHrnHpmWkxbs0twz4/XW7du3a8fmsWW8g4rfOz6rn8Zknn5k4YsyIyxGwRpAAJIy1wu68srq6au3q1Z9ed911nxORrj6DiPTqK6/e2rdfnzMkUYUVYotBBINzDWtqasrnzZtXhIgzwwoaVAK77Nev3+Cbb7757/369esVmxCfrjEM1NbUVG7euHX9S6+89Awifs85Nw3Xg49b52+//fbZ1NTUtn6/vxoIXMiQcc4kIpP79u3bN2fevPcff+SRWVZVIoUDUUSke+6558zTJpx2JwLGCaIdb737xm1Tn5+6XoWarXBhyjv/fuf23N65g4mowe126wAgSBIBgUYMGCDVIJHcs2fv9FNPPfULAJBnn31226uvvvax6JiYDhvWr73zqquu+s6aj1R4GhBRHD/0+OG33HbT5R07d+4VFx+XAAiyob6+YevWbSsffeTRZxBxtaO4RI2f7Pffe/+17HbZXRHxpyefevKfn3zyySZLrgkLCwvphBNO6HTbbbe9GRMT02XVqlV333jjjf8+2pxeIiMsS6p+yZIlxVJKO4HbDvWFsQDOHbmTyXIyAxajYkgpqay8bOcV117b18mWHbUM1jaTwQr4gwxWaBKxEL5mH910002HhcFS/XXiiSf23rd37x4pJem6Lmz2zKAQFjGUSXEyPaEMkjOp+6dlPz2s2qrOd+6ZZ44oLy8vIyIyDEMEQ5KRw18h4TcKZYZaJLYLZ8K8kLrF5MydN/cDAHBHYLDeaZHkrhghIzTs5/x3pLBdOOPlZNRU0v+e3bs3Z2VlZTvyPBAA4PtF378uiajZ5xMtWEOjFSbPoIjPC5l9JIhIVldX6ddff/3owzFeQhisQGQGyzAMO0T49TdfzwQA79HGYKl+evTRRwssljVARLR506alAKCF5Uwppihz1hezfjBZ262VAwYMGOhgDdpu2LB+jclOU4NhGPW6rjfouu4TJPxERKWl++ruuOOOv4bdp/alpWVVtJ9j27ZtW2+88cZjMPg8q7Gd8OUX/3mtpqZGV++1SGUiIpJS0k8//bTkxBNP7K/Gono+Tz/99KFVlZX7Pe+WTZtW5uXlHadYkeOHHj9u987du4Qh6pubm1cFAvqaQEDfEwjojUTUHAj4Vhu6UVFXV/fzww8/3PFA87V6LsaMOXHsokXfr7YenxbXUVtbU/PMM88UAIDXkW/GAACu/NuVE1etWrVFvdfn85HP57M/W1VVVTdjxowCAOCKyVKsX3Hxh28QEalnWEoZcv2NjU2+r7/++hFHGJIBAMyZ8+0nqn8jHfX19Y0vv/xyoZM9U9f6xGNPXLtt67bS1vp8165dVY899tj1wc+YuUSa5h2+Y8dOY3/3q6qqyv/ggw9fH4EFU9fs/WLmFwudbX/77bcfU2FPFQIHgNHfzP6mwrwP5inNpdi+Xj0QCKwkQcsXfrfwMYvVheuvv/m4srLyWiKiTz/99AHHOGdqDN1f+OBDe0v2lqsvMqew4LFnz+7dzzzzzOXqHueDPX76rF+zrkK9b9lPy+YCQIYVVtQAAC694orBFZWVPiKi6dM/fU6FyuEo18HShBCQlZXVNT0tfQA4JyYrgV0yVXoOQdsTRxw8mCAc6ryr2BBEWPv6Sy+tD0+iPhqPcPsVBgAyvLKHARA7PNS80sDq16/fAI83Kk0IEYz9B11mQFUKOxO+W9LNrAU7BgBQV1tnhJ+vW/fuWYyx1BA+BiN8VQQ5BtuD0On952B2gkynkuY0L4Ik8UgPky10G5JM43ANUNINyEL+7bxXIW1yehQqQVZzd4wAAB5vtPuUU05xvfbaayHnFCS2S0M4/JKxRbJ8i+uM8Lw4ug2llBQVFa116JCdctjIHWhZbiYdN82pjoJHJ4OlnA2STjxx/BgAkM3Nvt1ulys5u112zgMPPHDC5MmTv4qw+y2PjYtdoev6IF03mhHRqUGEum6gkFLsLdn1/dKlS6d27Nix3GIhsnv16nVrenqbAVdedVX++vXrFzHGtlhzn97Y2NAoRHLC1q1blm3fvmNqQkKCsa+sLCUmKmrQoEGDTunYsWOnv/71r8++99575xcUFJQUFBQAItIX0z9/+uRTT7pM13XYsWPHktLS0uekrtdX19VltW/f/vSOHTuePHDgwMEvvPDCy+ecc85l99133/oPP/yQA5imyIFAwCeFFL/8suKzyqqqD7Ozs5v27i2LzsxsM7pDhw7nd87J6XPrrbf9s7i4eCIi6s1684o169b8dV/ZPnK5XCXNDc3Dc/vk5rs9bu2HJcver64qub97n0ExOzdvjl+8eHElAEBrWoVWPo085phjcp566omp/fr17dLsaza2rt/6eX19/btEpDc3N/fr0b3HBZlZmbnXX39dfn1trZh8772PEJFgjMmLL754bMH9hc9lZWWm19fXN27duvXVysrKL71eLwJA/+zs9le2b5+dc9ppp+V/+umnHkS805HGQBown5RSVtdUNy5auGhqu3btvhRCJOq6yM7J6XxRenr6oBEjRlz1zjvvfIGICxXA8jU1+qSUsry8vG7OnDnPDBw4cGFdY12qv8nfqWu3bpPapKd3mjhx4r9++eWXnxDxcyLiiCgee/jhy6648ooXE5MSobaurmLd2rUvREVFLdu7d28bADjt2GOPPTk7OzvpiiuvfKaxsbEZEd9Qa6Nh+HSf318rpUjcuHFj3eLFP7zTq1evZeXl5QnR0dFDB/Tvf0pSUlLiX/968Z1z5ny9mDH2s2KlFIvUu3fvbn369ukWCARI13U9JipG69unzyXp6envMMZWOdim1dt3br9wxYoViQ0NDVRaWtp+2LDjr09PS223Y9fOXT8vW/ZY586dvzcMw/3N7G8MsLwemZRoGAFdSil1XbeV1IuKinDixIm8ML/w6htuvP6OxKQErK6u3rdx8+aXjUDgx+bm5sTY2PixXbt2OSszMyvr0ksvfZkxVoGInxERL8RCAIBmQ4gakDKxobmpfsDAAaOnT/9s0llnnVGoImhoGCLg9zdLKV3Nzb4YK3xp/CHihJMmTcqrq6ungK5LwzBECBMSttOPVCbvzC8RVt6JYkiW/7L8owPkEhw1O2ZbpsEf0MPzbRSDdThlGhQj8d57792r8q8Mw5B2DpZDIiBSInkIE+l4mblizToR0Ycfvl+gzqXO9+7b714WCASszY/RujTC/hLKncndYbIFzvcG/GZy+dy5337sZFNsmYYZn73vzMFyXntEBs0QodIJEV6RfmcxdVReUbFv0g039HAwWAwAYMn3S670+fzU3Nwc/Jwemb0yhBFyX0IKIhz3IRAICMMw6LlnnnrycOTMqLYuXLjwbMVg6boeJtURTHKf8/XXs442Bkvlgdx5+50j9u4tbTZ04XvnnXcWbli/YScR0VdfffUxAEQ7c3dUvy5btuxxKQVt3rxp13HHDezhANlZK1eu3EpEtGnTpofDz/nppzMm1dTUGI1NTf7Zs2ef5Nhdt920ectuIqLlP//8Uvjm9buFCwsaGxpkVXUV3XTTDTeoX0x5bMq5DQ0NjUIIuWrV6nk5OTnZYZ+NnjVz1oPNTc1NRETTP/nkPSfzc+qpp47ct29fpSARePPNN88N+2zC6tWrPxJCyKqqyg0nn3zyMZH68fpJ1/eprKisJCnprbffvvQQxxkCgPvbb76ZSkTU1NREM2fOegPCLE7y8vIGb9267esNGzZs+Neddz4AAHFWv8UvWrBoIRFRQ0NDxVtvvXVt+Pg788wz+2/fvn0pEVF1VXXlLbfcMMJaRxgAwIyPP51KRLR79+49ffv2Pd752WuvvXZgTU3NBiKihQvnTwOAWLdl+zPjkxnF1ud2AUCu83P33FN4SkNDQzkR0QcffDAdAKI55zBq1KicjRs2biMiqqysrL/77ruvCN/zPfLII1eVlZXVEBGtW7tuZ1paWn/HPmfo2rXryoiI/vPVl1sAoJ0T3E+bNu0WQzcaiYjuvPOOVxx9zNSc/NZbb92g67osLy8ve+ONN75vbGxsaG720T333HXLAXLVEjas27CUiGjevG8/DX+PYilvvfHWoXtLSqqIiGbMmPG4mk8QEY4//vjc1atXVxAR7d27t+z662+6MPwkTz311HkVFRUVFpO3LDs7O4cxpjaVnTZu3LiBiKTfH6gkokBdXV39LTfecqX6/LnnnjtkT8meGiKid9999yM4+nNDg9vaMWPGxcTERJtV+GRZBjvSO5lDLTtE/dquSrCELJn5XmU6CQBQtq8sQPTHkAyTEXKkTIPLYKYCEYCUhzdu3Da9bYzK20DbSViGSCQ4y++dOT9Sht678Bwp3a+32CWkpKVoLpcrlAWy7nV4/pXNGlFQ1NJmmSx7G0nSVnxnYFex2Hld+wOjLUCHDOYUKXZKkiU7QcHzqsktpNrFOrc98TnsdhARpJTgcbtcHTMz4wBsZXuwWIM6KYXqB1JCpS34I7KshBCDkhVKZZ6FcqBSSuKcQ2a79seAKQ1Bh2dC4a1+i/NZFEfhpueCCy4QAIBDhw87PyUl2VtbV1336quvvlpVVfU1AFDXrl1HnHrqqR3U7j98w4LIgDNOnDMZaS5MTEwUmqaBVV7u0jQNvvz8i02Gbuga5+j1eqNC2VRzEKSkp6LL5bI3KowxY+2a9cv8gQDGREVJl8Z6W/fWM3DgwAtiYmKi6+pqG55++qnHNm/evJuINCJic+fO1TjnTadOOPW+bVu3/QgA1O+YY4b36NGjF2Nmm1EgY2YdIfTo0aPZOq9GRBoA1O7YsWMrYwwBMCUnp1MHBUzV9xMR69W/l5sxdAMAdOrQQVhhNNfBVNEhIp188uk9Onbu8hcAoJKSku8nTDh1Mue8yfp+TkRYXFy89K8T8y7v3r37aY8+/PAjRUVFTUII+Nvfrjgjt3evIYGAX65cseLdyy677CVN04iIbMmMGTNmrPjkk08e9Pl8lYlJiclDhw6baLWNrACLZqW41A0bNqzcumcaEbGXXnppc1VVdYMVSOkDAGlq3BOQBgDg8XhowoQJ0voc1zQN7r8//3u/318rpaTouJg0AIgVQsAZE844OzMrq6NhGPDDDz98+OCDD/7b0ZeciOiOO+54dfXq1Q9JKf05XXPaXXDeeWcTkZp/3AooRUfHyCFDhgTcbjcQkYtzTt98881av98vAYDaZrZ1KuOjNeOl9MrtdbamaVhWVvbzrbfeeldjc/Nar9dDw4eP/AsAxDvsdpQ0AiciNnDgQHC5THMKT5RXV36bqoqw11ozauGJ8di6EkIIT/CRITj9tDNPysnJSQkEAjBz5sx/v/DCs9PUOaw+wFtvvbXYqsCmjLZtB5x79tkXBwXKQdc0zQcAWFdXW11XV+uLi4uLve7G627Pzu6SY7J8hts2DZHCC38QvSwGANC5c6c25qKnwnvSlv5mENS7UoDCtkMJAVuOhRxMWwgCgi3btjRFCDIdrZ1F9pUwW2HZFsQO+m0dXoCV3rZtVMgj5yicRcDgQu/QojoQUkRA0HUdtmzb1gJgJSUl2RnyEcUNEYKWSREARojWEmLE8KIqmQ/7fmwJEglaXLsK0zn2bCoUZyebO0BmCCiUDtCFoebHhiGAMeYxDCMtvB1N/qaAUy8LLFDm1NxiyIJWQOAoCDnA/Wib0TYaDqv8v4h0y0LClAfVsP/C8KCUElJSUjJyc3uc4nJpsHfvvk0LFiwo3r1r9zcNDQ2QmZmZdMEFFwwHALIAMoYzfMBaDGqhwhElJXv6G4bRCRG91sQfd/7FF54SFR3l9jX7oLa2tsbRc4SmFQ7s3rm7ja7rcdbntKSkpO4DBh17bWxsLDX7fKymoXE7AFCCJyEru312LwCg8vKKT19//fU5FlMgEFGOGTPGMAyDIUP/zt07XxeGgMTExHZnn312DzXval5NAIIBAK4lS5YM0XU92iqwMS688K/9e/XqfaKUUgYCgao1a9Zvs9gkiYjyxRdfJESUTU1NZo0DIjQ3N3NrzpIHcthQm45TTz0lKyY2JkFKiVu2bfkQEUsMw+BjxowxrGshIsKFP/20CwA2M8Ya8vLyAADghBPGpCUlJbqIyPfjkiWfEhHqus4QUUycOFEgoszPz2dTp05dVFNXsxwAqFu37t0AINo27mamLp2URvT87+Z3NgwjBhE9iCiff/6l81NTU3oQEVZVVK4EgHLlJ0im1yQYhhG/cuXKgYZhxCFinGEYUW++/u8rvR5vBmMMa6tq9oKpwO/p0qnLOVFRXmpoqIc5c+bMZYwZxcXFqK61oKAAiQjnz5//bk11zT5N0+ikU09p43jemCTJAQBqa2tilixZkhsIBGKtQof0i86/4BaP1xMbCARwx46dO+0IvmXGfcO1N5zSvkOHsUQEq1atWl9bWzuvpqrqcwCgHj16HDN8+PCTpZSQl5dna2NZjgdy2bJlANa6FPD7vYiImqaRnbKTZ81fkiGzyrOklBwA0Ov1EgBgrz69xno8HiovK6/75JNPvlXzJyKKMWPGCDALSeT8+fM/9DX7yrim0ZDjhnZwZCtIaU3kv/zyy/dvv/3OvwGgqWvXrt1eeunp+4gIPB6PrsKV1kbzD3FoAOBGhAH2MmUxIqYLigytusIwGgedNjoOVscgQED0+XxQsrtkB/zBDpOlspZVlXeDKjeHQMJhce9FTdMEAHhjYqMyrfUwmNIjmVk5iADcyViQg1kKwTUOIAEGICJrbGyA6uqyegDT6FNNgMmJiRyCHHEoUFHXG7aGh1T1QZCtCs+Faj1HLDL+JiHCEVfIZ8PNnCVJIEF2Zad9ToywJ3JUvzJkIKVOjGG0lEZ3AJjlfGttVa1ORMQUXYsWwmVhz4hi2ZzeidTyfjjBTnJSMgfLaP23jpmWP7DuCcqWuIqOtufOzKu65prrz8xul91OSilWrVo1n4j8Y4eP/XnQoEEbOnTq0KN79+5/BYBPGGNVELQ3B7J3kC2/2qW5dACArOzsE+YtmDcnyhNV49K0co/Xm9KhQ4d+0dHR7Kcff9p6991370BEICtvT9M0DgDQoUOHMYsXf/+FJ8rLkNAd5YnK6t6zeyYAwJo1634per/oE0QET5QnlsxyePR6vT8iot8C1/YNKi4uRpKEnPNNuqEHvF6vJzExxQbgaBh+JNNi54QTT7hhzrffnp6YkLDH43EFUlLaDG/bNr0NAMDPP/20Zu7cuSutjQwBAOTm5hIAgMvlAq5Z1eKMHfJIkEYgnSOCrgdg7569vkjhbQWyVKWY+nlGRhYAAAUCerNfiFr1Pudn77//fimlrPM3B3aZCziPBVPWwFy4uOYHAIiJjU9/87U3XyNJdZzzyri4uMa0tLTj4+LiovfuLamZO3/BqwDQ4Pf7GSIyl2ZalsTHx8W8+847z3i8nnxN04TH46WsrKyc6JhoV0lJCXz55ZffWNY73vTMNrGMMayuroVffvmlRRSgoKCAEJHy8vJkTW2dTE5JxuiYaFcwvgAGt1JJe/XqlfrZZzOmxScklMXHxVUkJiRlZGVn9+Scw9atW7cunL/wTUSE0aNHs0WLFhkAEDN23JjL0tPTYPee3fLjTz/eUFRUxH/4YdmcjIyMf7Vr1y7mkksuGfTdd98VFRUVSad1j30fuAJEXLb21EspUU1IVo6jep+WkBAXBQAY0AM7vvzyy63hG7WCggKQUsLGjRvXBfRApTfK2wZdzAUAGpnjlEvLULp9+/bV48aNu3P8+PE53bp1O3nEiJFnvfzyy+ddc801c1599dW1ADDK5XE3RtwlHqUAK9br8XazOg05cpBohVwEgkTHAhJ+6ygCyCIAFEgAwBobGsWOHTvWhIdbjvoQoZW3LUiCEAAqD5ssxkUa8jcvXapkPzMzs4M0ZJ8gxQ0ghbR87cKYIQmhquqtLLvIkDjjrLaurmHdus27zUVgDVk7IJsDImlO/VIpvyMCSMvrz/ndZIK8cBAhSLRI9N7P4qlFAggEYfFlFolZZC1AhTOEGREAhQ1iq6xYRkXF8C5du3YMvTqAiuoKnYiAc9N7k8AyepZhbZIRwBRGbrrS80hNTdFyc3Pda9euDWPJjgBdDSFmcEfd3gYA2LhxYwd6vV6trLxs15PPP/neBRdcIAFgw+atm59vk9HmqQ4dOgy99tprJ7z00ktvFxUV2fdQ0zTdYuhJ10NABXHOBQBASnKKd9SIUZ2cp/T7A2Ld2nU/PfzAw3euXLlyW15eHi8uLhbmmmWuXhkZGQmZmZkjnI01DANWr1m99Zlnnr68vr5+IyJAox6wmbTG5sb41qAuEcFXX32FQKBJktLlcjXZ3yvQDYxxAIDeub2TIReSAeAYteEIBAJVq1aunFd4//0PWSyJnfCvkoqFEMgc9MKh3ojo2PgaRCY515jL5eKtsPYIAKjOqQ6/qQyDhmHwkp07YyKBM6vNbiPgT7LmHi1k6HI0TKCoaUMGD8kEgEz1u4DfT9WV1aunTXt/yjPPPLPAEnOVENR+As41HDFyZAqYuk/2Zq2kpKT2pZdeemXatGlvuFwu0HWd+f0+NM/FVbgtotZVbW2ty8UZAwDyuFyGo70GM0ELZGe15506dm4LAG3t9gYCcseOHfVPP/v0/T/++OMKImK9evViQggY2HvgqP79jxkCALBh46Yfij8s/qz4w2IBAOvXrl27umfPnkP69+t/AgC0Z4ztdG4oHI+9SaMxLloFWEw6bTakg4FnJEgAABi6HhcfnxJfV1cZyYAXhU8kE5kaVhw5AYChzLkDAZ0BADQ0NCQjYtOTjz32aOEDD/Zp07ZN1mmnnfZk//797zQMo8ZqsoCj3O3FBlg33XSTq03bNvFSypCKL3Qu1Bi6eKnQh6rmEiCCOiVKEwoQGMMA57Tvj8JcORT8WiyiREFUzw9jsGf08aPbeFyedsqJnBMHQLJDYbYOlAzToqL9XIAAS1FYK1+zac2W8JiR3++PdhBGQFYokhGADJ9bHIwZAYGgYKVjOLCSyiw8IlgiF5j5A6GfEbJlmaYFmwCkZTAdRE3q+21zasaClX3OcKEVXmSEEPTBNhcJr8drX//EiRMRAGDrxq2GEMJ+GpxCACGhcmWZg1Z+mbPiUio9MbDyxcwviPJGJwwZMqT92rVr1x6WcWrliJkgzoptCzABOTsqQ4O2btLJo0ZlderUcYSUEqoqq7QTRpww5uq/Xd1F1/Xm0r17DZ+vuSo9Pb3NWeecNeill156Jy8vz952oClwBUQkwwGBkKYuWUVl5cYfly4tio+PT8zNzb0wLi4uYfHixbvHjBlzLQD8ZGk/qfJX1P1+AgDYs2fX5pWr177n4jw5EAhk6EL4f/7p55XPP//sF9XV1Wvy8/PZfffdJxsba6rqamv2AUC6i7vOIqLXAaDcAm3SCucBItJXX3413uP18JqampLVq3/ZGwTmMlYYhhcAYP2GDQv3lOye1za97eAOHTqMdrvd2r///c68SZOuvBgRm/enJUSkFl52yACrqqqqPKDrknMO2e2z+ziSrBlYuTtWKIrCZ4tVq1Y1jhw1UkTHRMdnd+w4DhG/cyqvFxUVMU3j4qKLLuoQn5h4HCJCeXnZFgBodFhvcQAAPRCo/2Hx4m+aAnpZv169jsvMzOy7d+8+uPjCi59ctHjRW1YVoKo8tfMHAoEAzps372e327vMp/tihaF7tm7dWvnRJ9M/Wjh37myH9lZDeWnFD3pAz01KSsKcnJwUi60KEdJERGPsqFGDUlJTUgAIN2/e6ndOY2RNbLt37axdu27t9OT0FKN/7/6neDyejDVr1gQmTpx41+bNm9+zxjlaelhw9fWThma3y441DIPKy0rx1n/cOqZvr757N23aFN3Y2FgDAJTTtWu/Sy+97JS3335rqtL7crSNoTkLRNqbUl5eHqnNgGojkdAcc7te19CwSkp5YlJycvuLLprY85VXXvlx6dKl2rHHHissAI333XefMWbcqJOjorxZUkrYunlLnUW32D1g9XsMEcW88vrr8wYPGZafd17eS1lZWZnPPfPME0IIaW2AXPBH8Sx87rnnMuvr67frum5rHgV1llrRPgrTIGpRlaUL4ff7qaKyounaa68apCbIozckaO44d27b8Y5pgBzQQ5XrhTJ7lk1NzXTTTdff7PzcbznnlClTzq6tqSVfs08YgVBV8HBtqxCdJxFUNrfvY9CE29R8KilZDgBpSp/Gqtpgy5cvf5qIKOALGCIgItrTOLWeWqi0R7KKcXyH+W9DVdKZti1zZs8Fhxm42tV+MK3oA0s93zCMcIsaEVLlKhyVipGqXluMbUMZY5uaYn6fWfm6cP78N6x7oPzpYOLEiSMrq6p0pQ0mjNZtg5x2QS3aYV27oQup62bFbkNDfeCxx6Zcai0u/DeMGQ4A8N2C784KBAJBq5ywKlKfpeQ++6uvvoSjpIpQjYdp0z68qrnZJ6wKSdJ1nXw+H9XV1VFTU1Ojz++rJyK5adOm7Tk5OblWQq8GALBy5coHLG2q7SNHDunqCFW3Xb1q9QYiou07tz+tzjl37twXDMOgffv21V577bV5VnGGshYBAMjatHHjbiKiH3/88Z0DtV1Vhn368acPBwIB2djYIJ999tk7HMDY3pyMHTF28I4dO/YSEa1etfobAPCoOeGUU04ZW1paWk1E4oMPPrjI+njaju07vrTev/rYY4/tHsmqR33Hk08+eWx9fX29VXl5vnP8HCgMjYiQk5OTvW7d+uVERJUVFRV/u+CSUebmMsTChU2bVnTyo1MeHQUAyaotw4YN675nz961RCQ3bNjws2JzVCGNyluaOfOLF4UQ0ufz+Z588smLnO3/6suvXrGqAbd3zc0dDADwwjMvDKupqqpuamqS77zzzuOO54mpMf7ZjM9nmppNewIdu3S8tJUNipqDGADAAw88cNLevfuIhJDz589fAQBdVZjMka6QsGrVqjlEJMvLy5tPP/30iY5Q2tB169ZXExHNnv3VZjAVy2HJkqWPSimpvLzcN3ny5MsQUbVX6X5l/LD4hyVEJH1W1XdzczPV19VRXX096bpOAavc+5Ppn3zqHGsQzH9K27Jly3IioiVLl3xqhQDt513dk5tvvvm4vSV764iIioqKpoZcf+EDp1RXV5MwhPzPf/7zMVjaWcquyDo6r1q1Zg0RyYqK8ubxJ5xwruP6O//ys1mlu3jx4s8BQLGW3gULFjyv5lTlLvJRcVEx/FGqCJuaAFoU+UkzaZ1x1kLXiHHzIZAYZEk4hvocMc0KmUnJ/H5/1B+FwSJngjUz06CsbZFD4f6wsQMEAOB2u/vExcWFfLFtYmz1d0iIVgYZlRB1fQqGxmyWiEQTADSoB9L6eWxzY3OP8Etx5laFJLM7cr+UybEzNKf+Uy4AQuletRyKzhCh46EyrNkOgEgAkQRJ4GCdglsd5gjXqWILiJR14KyCJNU+aRcLJCYn2NE0lbOyZs0aw+/zC/Xd5GCiwl8CBBBQSMWetLX1QxdeklLExMS6jjmmb3vFXvzWQ0SalWTrC/9RcKBVJZXSq0ePm7xeD0ohobKisqKhoWFtU2PjZiNg7Kypq2mora2L8vv91L59+w7XXXPNpWHq6dJ6bjxud5zm7ApkJrvldXubVJXVHXfccV9paemPbdq0ib/y8isekFK255xLtesHAJLWoImLiwtYn+MOvz+mqu7UYoOI8oOiD14sKSnZFB0dgxdddPFts2bNuvakk07KkFLGE1HC66+/PuTFl597q3379m1ra2sDX8768iMA8M+bN4+ZoSqXwdAMoyQmJpqgA6F8zrdzHqqrq2vs1btXr9tuue0fiMgKCgoiVqaa/fmr5iqSUrLNmzfvXrLkx8f8fr+ekJiYUvjw/a+/9PxLZwoh4xERhw0blvnZ9M+eHj9+zIxJl181b+prLz9UWFgY53K54Pvvv9+w9IcfZgIAdunS5Zjly5d/+Nhjj/WXUiZLKaNGjhyZPWPGjGePHz78SsYY7ti2Y+7jtz3+qUNBHwJGIM4aw97+ffsmEBFef/P1P6/4ZeX8qKgoHD9+/JVnnHH2Reedd54gIjAMAwGAhDDsoqucTjk8/J7l5+erXEjbSHny5Mk/btmy5WtgDIcNG9Zv+vTpxWecccYYIkqXUsZdfPHF/b5b+N20nJycsQCAq1evfv3zzz//xKq0A9CAE5qMGzIelZSUlEhEeN99D84sLS2tSk1N9Zx55pmPJaUlDT3//PPFpFdeYYhI559/cb/OnTsPkFJCQNe1vXv37mlqqt/Q3Ny8w+/zba+srCzRdV1KKWlA3/4d27Rpk84YozDJBlJ15wxbL6SRUqJisHRddzuYSHxr6lurVq9avYJxhsOHDz/7k08+fuass87qRkTpQojoq6++YfDSpUtf7dGjay4A4KaNm1+fPWfO5/b1A2iA5iZHgvQCAHO5XMQY81111Y1PbN26dRciMsVg6Ybw/FEYLE3TA4jY+nzMHCEVW5jRmcBMYOZpSRYUJTU/Qpxxl4tFdQaABeFx+D/EIcwVnSEDYGaUkACAiP3WbGVVss+TEpOOtWnxSPOhjJAwTtDS2sbxc3U0N/ubAMC2krAehuiY6Jgsu2LUspixPxc2XasxwJCF5h8xFjqKpGMcIYAhEaSQNgghGdkUlkiVDpAFsgiASUCzvtUMFDIGzHEum94XDlxBYKdNEtp+QaCSqBhjdl/FxyewCCERn2HozQDgIWeGCZjFBgqc2eR8hE2LJCWICgBkBluFlMABICUlKd3x6OFvQ+piv18RxMSHZOz7/8peISJdf+1N52a1y+omhMBVq37ZedPNt1ykp6YuD+zY4UlISNDKyspijxty3IUPPfzQvzKzMmOOHzn6eGu3XQMAvKmpKc7SBfNomuZydokhDCmllPX19Ylt27YFImJLliwpXbRgUdGZZ585sN8x/bo99NBDU+66667Li4qKGqyducvQAyCllFLozFqQyRIEjlTPS1JKRMRdvXv2fvLq665+Ji0tLW3cuHEv9uzZ8+76+oY9LrcrJjUlpXNqamqUoQdg0fffP3T7v26fSkSsuLhYJainSimiAAAbGuraW8nYDBGXHnvssTP69Olz4dgTxl40/oTxKxHxOSVa6Tyam+uihJBoGAb5/f5DWswU8EDE4tS0pNHjThh3VbsOHbr85by/fHr86ONXGYbYlpyUlJuZkdlVc3HYuXPXnnXrNs0DgLpAIMAAgNq1a/dIx84de/Tv3//0/v37j8zKzPzuxBNP3AXI9qWmpGRnZmZ0YYzB1q3bfp7y1P+1d+dxdlVVosfX3vvemjIVJDEDBNMQgSSC0LHFgYY8xJFW+fjaNCD4QbTb9gl8NNL6UDABh+hHUWxsZ5pJbGSIE6MgQ0xkeDKIhiCEkARICEVSKUhSVfecs9f74+x97rm3biWBBEj4/L5+qjtU3eFMVWfdtfde67zPrTVrt8yfP99+5Stf8fnQbNLhvfdpmrYNDm7pNMaosWbgt9f+9qyZM2a84TWvec3Uf/v4R+f95je/vMc592iWt+LSNElr+cyDzPb3D44wxui8efPMMOdMQyZow4IFX5t7/vnn/3ratGn7fuADH3jDjBkzbvnsGWc80dXV9cyE10x43ZQpe3eLiNz3wAN3nHnmmQustens2bMrIuLb1VWdMcZ77zOfmt7e3v5qtappmv7hob+e/s3uMd0LDnnDIeM/c9pn/+/ZZ3/x5ItOO22jiHQeccTbTu3u7raZz8xFF110+5e+9KVTpk+f/vTq1au7Xve612VPPvnkqB/+4IcXHv2Oo9/RPXbszFNOOeXjCxYsWFD6vRER6awNJtVQQLQtDK0OmUDe39/v0nwKhN+yZcsYEXGVSiU766yz7PKnlj/5zW99898nTZ50xX777Tf12GOPPemggw764Bn/ccaars4Rz06aNPHAiRMn7hGyxLd/7vOf+6q1tjZnzhxXDFMacd57XxuojRWRDu/981dccYWbM2fOyp9edNHpZ3/hixeL6Kgsy/zmzZv3kry/Z/9uHyN85gtf2Kuvr29lmqZFGxYtt1cpFXNs9dXcKiQOhQwMDKRpmul3v/vd7+7ocNmuMkS4qjREmJUbCuf7nIWLQ08//fRTd3CfY0mSjsV/WHKXqurgwGAahwgbClY2Fa9sLriZt6RpLMwZ28I88MADC0vvFbd1ykMP/e3xLMt0YPNAlgymDUUqt9nEeUih07iNje1i0jQfVh3sz4te/u53Ny0RkT3jtsTsyi+u+MU1+TEfSJNa4pNaPryWpfWG0VmpeXR5O9Jin1u1+tGiUXYWjmEsjtvb2/vz0vmLc4H3Xrp06Z9Dodk0a7r20zQtCowWRUYbWk1pQ4P0NEl9lqZ+MBRaXbTo9ntFZHLTuXhRQ4QNrXJaDBHGQqM33njjTSLSuYun4uPQtbn5ppv/O2+/0tf/la+ce2ZpOKdsxB/+sPgWVdXnnn9eTz755E+E74+7+aabr1VVffrptQPHHPPON5WeP+HBBx98SFX1oYcfKpqO59fg6D1XPLriSlXVZ9c/qx/5yIdPLP3OHPTYY4/1qKo+8rdlV2zv73y8tk899dTj77//vnv7nusbGNJiZ+XKZy67/PKzRaQtDlnF4eNjjz32xJ6evGPJVVddNT+ee2OMLFiwYFbvht5HVVWXLF78wIGTJ4+Nzy9v39y5c/9l48Y+9XlRzQ+/gCHC5qG0jssuu2zuypWPL4+/P1FPT092zz1/WvyhDx3/ltJwUcPw1e233/7tZ555Zn3z/vc806O33HLLPbNnzz6sdMzitVD5+WU/v05Vdc3aNf0f+OAH/nd4TEVE5Kbrb/pWbN1z7rnn3ioiE0Kh0Qk/+dFP7lJVfXrd03rYWw/7ZMgau+05X+9617tmLrpj0XXrnn56sHl7n3zySV24cOGte+65517l4WARkfb2rncuX748VVW9Y9Ed60Vkvzj6MGPGjH0efPDBR+L19d73vOc748ePH/na1/7dN5f+9aHQguap1QeF1k7N9f1OO+20f+7t7R1QVf3972/pGTFixExjjBx55JGVEIwf9Ogjjz6eDxHeeaeIjGw1RHj88ce/a+3atf2qqpdccslFeZLTNfwtPvLIIw9ZvHjxb3p6egZatAnKrr564bWxzVh5/0XkwL8sXbpWVXXJkiVLRWRC0995c+nPfnZZbL3z/e9//wkRmfiqaJVz+U9/mv7riR8ZmD79AAkTqYtJw3GEo7yHzcNC8QExW+JDxVFVVees7LXXpPHyKjR8Q2ctJgvuYFAnIlKZvNektuIXy5SyUEVh15jJqWdiykNjcSg3np8wdGVERHp6ep4OqfDifceMGeO6RnR05Ct3GhMh1tnGcg2lVGfRyLhYztiqVY+vL5JQyVM6YcFl5rOWFbxiI6xYc0w0Dml7MXHidtFIWsR6X5yc+m7FbJWpn7fiMh7ayqZWq3VKaTWOtVayLFunqo+JyMFaWvFfLAYpNUQ3zYVYh57XcD6tGKvGq5fRo7unT548ecKaNWvWzJs3b8ezvduTA9s9CgBrHLL50333L1r95OrOarV67VlnfenqYogzLKqZN2+e+fKXv7z5V7/65el//etfTt20adNBGzZsaBeRNhHZsvjuO3/6+BOPb1rz5Jr2pUsf6RMpVqv13HzzzV+75dZbTli3dt1tIpLWFy48t+GC71/wmZnTZz68aWDTYbVabbyIdKhqv4is/NXChd9Kvf9Qb++z92/vHIFQo0i+973v/c/3vve9my+44IJ/fO1rX3tEpeL2SZLUrFi58tFLL774qvvvv/9Ppca5OmfOHC8isnz58psvu+yy8zq6OiY+9PBDN9dHedQYc+a93ePG/WubrXx4oDawxY0Y8Rrv/frye4uILPvzsvt/8pMfX9DR0WUeeuiv9w0/kDw8772x1g6cdNJJ354xY8bVX/ziF2ePHTf271V1ZN/GvuzPf/7znxYsWPArCXWoSn8W4zBWz+zZs+d+7GMfu+Yd73j7u7q79zzAp75t05Ytfbfeetv/++EP/+saEXk6LnCIf2dEJF20ZNGPejf1bUxrtXWPPv7on0VE5s+f71XVvPGNbzzvs+s/u2rL4MDhTz315LRqtTohSZJ1ItJx7Y3X3jRQqy1L0tr6devX3SoiEhcXbO18hcUNS2+66aY5Z3z600cf/PeHvLujo2tqmqWda9es7bvttjt+f+21v/mZiGxoXlgwOLjlbwsXLvxGd3f365ctW/aEiPSp9+Lzxz1x8cU/O3nGjAPft2HD+rdkWbJ3T0/PW/fdd9SYhb+85rrbFo1LNm7Y+Nu/3HffvWEbNFy3cduuO/jggz/pXPWYJ59YOaJzVOfYzZs32zvuuMOH4b7lv/rlwv80zvzL6tWr/ygiSXlRTny9pUuXPv7fF1986dg99mhbuXzlj/PkejFUGht7P3D44YcfN3fu3KMOO+ywd3Z0dUxJBpPqunXrNlx//fW3X3fddVeJyPMN+2+MiOrq3/76t+f9cfHit69Zs+Y2EemL8+ljk+qPnHji57ds2vSgGn3z3XcvuU9ENvqdUu3olTfyrrvuuiGfaJak+afr8Cm7qbnzkK+mprflf8dPM3fffdfVu9l8j61lsC4NbVuS5mbBMYO1adPz/lOnfepTO5LBKh2rPZ968qm/xJ419XOSt2MZLnvUcoJ5Wm/vEjKVet11150Z3y9+kjn00EOn9fT0PJumqQ72D2RJLfXF5PoWbXcas1Y6fGarqVVOUkt8OpD4wc35hOvrr79ukYjs0ZzBWnjNwl/GVjlpmBxe/0pbTyZv1c5pSNuemKWtZwHjhPs1a9b8XkTGlJrTGhGRBx948OLQlDbJz4Pm2bEiG5b/DmjL9kChtVGSlpo+q0/TNKsN1vTZZ5+tffjkk3doQUh5knuSNGawyucjZrCuv/763+0GGazhbnpbCy2LbJbktZPK36uE77d6gTiEMtzrtUmpFlNJd/jZixn6lKZtc01/B7Z2XuxW/nYM+5idfSq29rd9G23STFMG0paPb1hUYLbxMWJbHzPGSn1RgpMdKOgbejCWv9UuIqPia27H9la28f5dYUi7M1yjHfHxw71u6ZsuPKcyzHEZE15va9dSx9a2r8X+u3AMtvd8dWxP7uJVlYgRkU0DA7U746frLNMwVSas4S0fL1tqj1OujRWyCkZMXiOpNC9oypR99hSRkaGYnXk1HDSzraTADgbe8+fPNyIi73//+ye2tbeNysdJjBhnxRibJ5a0Xi4jn2lfnyPl1TfUwooVxsPGq4qYJElURFY079KoUaOqIcAR42xebiempX1jtf747/pU9vB9HVomwjb8S8VYUyrHntcmavXp30i9r40xYcGxEYn/iMeg3gaoVJ7BhvNRmhdVtK4JP7ctbtpJknR3iHSrqsybV68Xv3nz5jSeZGdsafN9ecpGWPgQjk9xLnzsxNwq5ylt1ardf8qUjpf62m0o4bGbfeix1sY2XHYrf8hVVU1ehsRtNsYkUi80apxzqXNuc/O1Fn5Wi6Ucml+v9POkxfM2WmtrLyJIjK9tS9uWNU2O1+GGTZ1zvjnQLL1mDF6G/WsUXmNH665p037Y+P7x31vpbKHeexN7fjrnvHMuic8N89V0uODUOaeudU0cE15PrbXrJa/Sb0QkM8Zk9eHfF3Y/Ouecc3yYDB7P16Bz7vl4zrayvfH6Sa21WavAJWzvFmNMr+RzjzY75wbCaw9/HMIHeedcZq3dHPa11bXdZ60d2Np5tNYW77ed+5855wa353yF390BO/zQTzxG3phXRZhQv+899NBfVyW1JIwYaKmvXv33u3k1oQyZklx/bH7S88rUbW3Vgz/zmc+8Pr9Zzdutj1xMWWrpopFhikruiJkz8/5Q73jHO2a2t7dPSNIkn0rvRaz1Rb890VKvv/Dv8lnImxVpqX2MLaLANE213bkNze89bty4icaY9hhwWCdFj6CGEMg3XUX5xuXHxNT79JV7IRYPta5ec60ePg2pl1P+5BZHF/Jl3KUN0PoPVVW8D8OEktfEMsZKeVK6Nvzt8fVt9/W6QMaY7gPfdEh3+PNXPLp/sD8rNs7Gkch6cFWMqGq9pKeaeB7ycLCpkaOIMWKMaLWtzXXvMW6fEGDv2AXkWv+BG3KNqre704ce730c0vNbG4oLxTUly7KG7EosupllmRnmOabV6H5sPdL8euXnhWG8Fxug+PK2GWP8Oeecs7WPaeX9G3Z7tzXEEl5Ddkav2PCePu5L/G/ZjoHqc845xxtjfGn/dTvPscmybNhj2nReiiB7K4sQXtT52o5rUo0xMtx1Ut7/cpmF8vHYxrH3W7sGt/MaVe/99rxfq+t1m+cr/u5u5ZrUrf0O7tYB1m9++Zu1zz77bL+xxoU5a/X5V/XCbvUl9xKXqmtDP7i4bt1YEaPG1AZrvrt7j7FHHnnksSLiwpLhVw/fKrtlzI4mOeNS/alTp+7T0dHRkaVZvrIsBkkhk1heIajlbtPhJmqMKUpo5DfZ4vsmL6JR/9Qdb+qTJk06tL29vbNoCyMiTvKgxpbOdbksR6vMbr3au28KxEqfaCpOjIvTaBpuXMW/U+9tObtUDrKMtaVMWOkxcZtCEGTckBo7DR8aJDSMNqE5dbVaHXPQAQd1N5+X9c+uz1ptS/G9ME8ulPERK0ZM0fw5BlOxf6UtnSbjOzo6ZMrUfWY1B5gvPq+w7dy7ln+5dx/6Ah+r2/G97X3t4Z6rsnPqs+iL2L9Xk529/8Od/529vbqTHlv+ub7A4/FCXntnHv+dfb2+qq7pinNObrz5xnvXrFn710mTJ/1DmtbUuPwWYl1jzzfr42RiH268rmilklfFzrMXXrwYa8SqVeeczJgx4wTp6jpfRNbJDi9BfyXDUdsyvip/NzT73dFxZC95H6f9nHNZUkuyNE2HDot4CdWYmsoxmHxKuzUmrzsVe+PlixA085kkSepXr17d6jxMqLhKvqLYe1fvU2YaKlg1ZPO01NTY5EV781isPvG7mNxt61k0Y4ykPvXOW5Nl6sqHMjb8TGs1672Pc4mahjOyInNV6lxfqqyuRcxZtH8qfXpveC314r167zOpVqtdEyeOG1HKJqqISO/G3ucHBwd9kiRarn7dNIG32K5QNrx0sefnREUlM1kxtK6aeWud6ersnFre9x1LKQz9LRv6EVNfVfMdAGCXCrDSNDXGmPX33/fArw855A2zqhVrjIstRxprC9VHBxsnrxRZLVPqd2ZUrLU2yzKdOnXqhPO/9o3ZxpgrQr2W3TLAaujl5lvPxjPWiLU7NLfFhpv35IkTJ8621rquEV1up++LNW2rVq0YUgR2ypQpozo6O3ZoMugLugBDs1xjzAQpTRQO16V69Zm11nV2dr4c2+NERMaObe8cN27i2HI2UURk48aNK421duTIkTs5MKk6EZHJkyftLSKjVPX5HfogUho1UVXxmQ9LG52YUkbRGLtbDRECwG4VYIUJ1fqLq/5n4XuPeffcyXtN3jNJEm+rtjTTpZS9CpOa8/jLNwZc3kumIkY1Hw1yFUnSmq+2tbXNnv2PHxeR60Vkx24eu0KEJaXK9k1FNPMb1w5lIOJz19dqtQtWrlw5u1artatqNU3TkVmWdXjvXcjaeGPEm7yqsxeRUJbTiLXGGGNVwmBgPjFRxBjNjFi7sbe357bbFj0egpuisoRz7uqVK1eOHBgYmKCqLsuSrjT1barehLJ7YQi5aP9RrzBfL6hQL3KumfG+WB4e52aIMWJVxdVqg6OtMbJu3dpfiMhGjTUYwtFc/1zfd/72t79t6u/vnyJ5C4nYMqRe1jksHyxOUWMpKdMiuaNijBojmWo8ZiLqtZqm6bg0Sfofe+yxNfFUx6VeK1asuGb1qlX7Dw4OzvJZ1pZmWbuqd97HTJBXY1yW72Oc027UiKnP7srTXaHJrnrn7ECSptUkqe3R0/PsnSKSaTEZ8kVH6PUoyquIDUU6TD3oEqkX+AIA7HxFjyxjTOWaa675z2OPPfbfa7Wa7+joKAKsPHYaWs+nPAQUZ/6q5FW2Y2m71KdhdWLmL7300uM/8YlPXBWyWLtNkYu4vatWrbp0n332OSmpJamrONdQBywcxFptUL74xS+c9u1vn/9fO2k/jeRLl23I8FSksQrV9o7VN1cvq8nWK+V2ld7bvYhMR6tVo+XtjDOyusJ+PCUtKgyXjAmvVyldceYF7HerILb5uFVEZKTkK3GeDseoldFSX3LdvBppe85H+Vyk4XU6RaRXRDbvwHXqjDHZPX+8532HzDrkNyrqrRpjnM3nf4V3TtLEt7e1u5tuvGHJu9/z3nc75zaFid/Kn0QA2EkZLJG8LIC1Npk/f/433/a2t71nwoQJr03TNLO5hltHnBbrY5AVij/mP87ExLnYoY6rtRXxWaYd1ao7+uijzp42bdp9zrnHQuGy3aqSWHmekxUrWVFlU8vlArwTGdxZgV2lUvGqGm/0Aztzf1qt6IiZKefclpcpeI1pP9FhtqdSqaiq9r1M2/NMU+ughktAVcU599xL9f47o7hekiaaT9o3jWUhmkLssHKToAoAXuIbixERufDCC+cPDAz4/v7+tLntSv0rb/ORFxatFxxtaKOi9cKUsXWOquqvf/3r8+On7d3o2FgRkdWrVzcUGo1FWbMk80ktyZIk0eeee27wjDPOOKH8vB2O6166r1fiPXeF7bHDfBlpUYBkFzkn25XBEhFZsmTJMQP9Azo4OJjVBpN6cdMs/52Mv4s33HD9HSIy4tXQkgIAdskMVp5AMHGo8BuzDp31xjcc+oZjkiRNjbUuVmMof/w1pSGHcnan3hBaGjqmuIozSZL4I4444qP/MXfuncaYX+xuQ4W2uRTBkEEVFRFNnHPP78z47pWIKXe1GHcnvY7Zjtfzu+HxGf6ataZUviIUjzCxuCvJKwB46WKG0k0jDBX2z/vSvO+seWrN2krFVbIk87H2aL3ulRnyeTvWGYoVrK0P/x0qRxs1xnsv3d3doz/xyf/z7Te96U1vNsb42MB090hlFWXHG4+giUU5nRhr00pHZfMukA3ia2iGanuDsN3ha7jgUTRRV9QXsyYvt2KGfkBQT4QFAC95Bkskrygbsli/n/WTWaef9unT/3vkiBGjvM8y55xVY4oiinlQVf/Q770P2Ss7pBFwnOhRqVRNrZZk+03bb/LFF1104Qkf/vCH5syZ89CVV17p5syZk+3qB6uYc9XU0Vx8vqbQGisV53Rkx8g0tnBwznET2/0zX7ukNE2LoCrWzlJVc+fiO501efHUYsVgca2WIjLLHCwAeFkCrDx2MHFB3NV7v3bvEccdd9wP2tvbO7M0y1xbtYipGufi2nLx7FAA0zfc4sLSfHHO2lpSy6bPmDHj5z/7+ZX/9rF/O2HOnDkP7hZBltemXEEsDGZFQ8sJa13XsmXL9suybFFTva9YW8o0ZRyaq/c2f284tul1trVabrigY3vm3ugLePz2zuVptU3N1dzNDgROL2ROkW7H6+o2jod5ke+9vds1pMpz0/VlYh+973//+xMPe+thjRPmi/UYvnQBMe0KAF62AKspyLpkzz337HzPe95zXrWt2pUmSWarVRtiiq2seLJFS8NirKZUFd4YY2u1Wjp95vSZP/rpDy459fTTT5wzZ87SUhHSXfJTtS9ubyYEmVZiySETDlpbW1vbKaeccs5x/3LcsR2dHQNZlhmfZS7LshFetMuIKVcsjz2cvOSNSGPZBe9F1MRmkMaoySuCh852xjpjYmNVa6w1ouLyVi/1xsnhNXz5Fmut9RJaGamq0TDgW2p+qqVroNSzy4RWMnmnwXzrtXF6XikoUFUTusAaF16gFBDk22JMfkhDz+bYJNaoWh+CUWNt6DJjYrV270VUvdf8EvOiaowN75GXBjOi9cY1pVBWGyIgNUasMaqxd1peTituf0O4ZMSosdareDVqNGyzCee9aHAb/9urWlNqBa3eh5pY9RNvTZzLmM+TUqMm9CdUE66NsD2ZtTb13qdiJROxadW5QWPMYKVSqYl4NziYdHd2dm4Wkf7Ro0e/z5b6Qubb4IvelfVVhEKhUQB4JcRVcJdccsmnN2/ZsiWsoEuzrL46MC1WE9ZXFablFYeZhsdqWGWY/7eq+sHBwURV9eGHH/7LySef/FaRvMP7vHnz7K54HFatWHWZqurgQJJkifosLe9XWD2ZHxvglZb/nmVarPJNk9SntdQPDgymqqo33njDH4RVhADw8mWwmjJZ1hhz/vr163tOPPHE88aPHz8hzdLMp/mMrKLkthgpj1jYOFfLlpYSSn3elvd5m5TBgcFs//33f/1Xv/bVqw455JAFn/70p3907rnnJqFo4vZ0Y3/5xErYWZ7NqueiQj0wm+9XliShqropsjlcatiBAF+as2rx2orNo0P2rCjiaq0tlg5qSN6ZpjDKGPNiCsgCAHY0wApBQvzjffnDDz+86vOf//z8fffd9+0+81JL0tQ564oq0aV2HL7ePUdsbNzn81WG4q2oehFVsc7ZWq2WTZwwafIpH/vYd2a+fuZbTjj+hHnGmOXOOTnrrLN2mYKkccDFGJVYX9WqLya9x4n+4ebWcOOKw6l5T0cfSrA3NWkubqj5S9phe0b7hoOcH1MpAlktPya+Vohui8r80lihv1jxGV/AxO0Y2rq6PDJsw0kuz+yxtmlLfWNgHQ5BsY3l/fRF26F6YK7qpVRpoN4hc8iGtT5pDfVCSv8uN6xuPgv58Rj6os3vOWSYXG1pYFCkecWH3Uof8IbXChGR6pDAqvlDUH11YPPhyLyo8fWhUWMaPigYwxAhALyEMcO2P0CHIMv++Mc/Xrzffvt96P577/2PTZuf29DR0VbxPvPq1deLRttiTbyPgZW1YuNtwIuoZnEyj1hjpOqqVlOftVWr7ui3H33CPffcc+P55593apZlLq5s3BWGDU0lrH13KqYiYo0vWgRtK88Wj4AP0Ya1VowYidOs6v+LMY6K97646friy4svxVO++A8RDY8w4qWxjU/j7b48KctaO+QqsK68Oz5sRzm48nmAXN4WqW9Dsc3ehyeEx/n63D0VP+SQefF5IOZ8w3dNPEKqkpWCjfLxaQ6ufPhfPRr09WPnwzZofTKSaj2YUdVSsFOu8GBbBkP154VzoL54nhUfk5yNgaCX4YPD0lR2ExpPWZN/OeOKrJVzriiNUo7j4jVhY5wafs+MseJKcyE178JIgAUAr1CAFYMsr6rWWtv7929847cuvvjSYx555JEbq9Wqq7ZVnFfvvfdqbUxr2LxBdJ6/Cjdi37gWKtwoxIq4irPValWSpJZOnTp1v09+8tQL7rvvTws/+cl/fasxRmOgFeZDvSI3hXLfIOvCfloZGiz4+s2/CAKsrzchLmVG8iArzBtXI6XZ2S1Plm1R1kmLm3HzWcvv/vXSGrFG2dDCUOWAwftW88K9ZFk9MsgzbNKQrVLV1idGG4M11fL22iLgsKXILw9YstJzTUMGx4rdeuYqyFQky0SyTId2OjSm+H/1L9N0zH2R9bLSmJnKsqz0/LzsVvF0rQe5XnzjybH14Lj4KgfFUl42mC9rKC8nsNaWtsYXDcfLr5P5LHSyDsPXRlpkIr3lTyAAvDQqL+TBYU6UCfOy7hKRE66+4opTjjjqqI+PHz/+QBGRLMuycLOxVkUki5mV1sMc1tSHuaxYsbbNZVmWWWvNoYfOev+Xv7zgbR/84Jwrvv71r19ujLlTRNQ5J2mavpxztFqVEWgY9pJSsFCs2DL1gMN7I0WyKPyfOFRmQoBmSjFv883QtnjfYuS14TF5RqN+iE3pOeE9Sxtd3KyH7IuvZyRtnvmpD9PZYa4PFwKSenbM+6HhsHO2cTjMDt3LIUNhYsW6UiBoh9+OuI31ba5vRD7s6esdB7wv9j++tHPSEGzWD7ZtuY3xPDonQ/bXl85QQy0q2xjAOiPimwo+tBo+bk6m1bfdF0Fu+Wo1EoOrocfK+4zsFQC8whms5mxWFrNZ/3zcced98PjjP3DnnX/8am9v72POOWetdeq9TzOf+SxTjeNI5QLozualG2w+ZlMMn3mR/CWsSdMs26N7j7FHH330py6//PJf/e6WW/7rpJNOem+WZR2h5o+qqg3V4F/ym0WWZlnci3r2oTF1FWcjaahTUR56KjIMYZzK+1JGSMqJKT8kA9ac7fBh3lNWupl6aaxz1JStqGfTGrJVLTJt0hj8+GGG3xqG6OqDwkUAV98/XwReRUanqUhtwza03gMR8aVB1G0co9J7NwasjUOMeaGHxscPty2Nx8+H0W9bGoX0Lbd5yLEuDaPGzJkftt68HfY8lr/i0GbxJY0121rtk888RUYB4CWyo0FJrP3jRUSOP/74A08//fSPvO510/5pzJjugyqViqRZJj7NUiPGGGusdbZxUnO4MTXMT5I4T0dFU69evVbb2pwxRnqeeSZZ+cSq6+65665fn3rq6beJyKqYHciyzF511VVmzpw5OzWzFVdoPbb88V/su9/UObWklrRV22w5a5DXiGqsudQ8OTnWcirurLGvY1EzLHwvvlarmqAmBAlaL1oV6j4Vz63P7WrMZDR+r6ktX7FZTuPqhCKz5WNGqhREtBjulDAfyJYzeg0z3OM8KztsIFVk2ESGH/prnjE/NJrcyuNDTN+4hQ0ZrcanlHKEdpjtKh5iS/8uLR4oZwxl+5odtkpjqvdFGi5mt+LctPK2x7Y41lnN9yt8EAhvniQ1bW/vcNdde+0D//S+9x3lnOvLsswIVd0BYNdSmhslIiLHHHPMHlf/8urPrnh8xaKNG/s2x8I8oVZWmmZpmuVCTaxQQ0q1qK+VZZnPQu2epJb4wYFaNtA/mKRppqqqmc90xcoVj9/1x7vO/cEPfjBbREaXg5m4TWFyvNnB/bMiIo88/MjnBgYGEqXSFXZjWZb/Dv38Zz+7UUQ6qYMFALteBqvBvHnz7Pz584uWHSJi5s6de9Q73/3uE2dOn/6m8ePHT29vbzfFp22VLJbDDhksE2f3ajm1U5T69uLDCEil4sQ560RENm7cKOvXb7h79epVVy5ZsuSes88+e7mIPF1PBFgJn9DN/Pnz5Zxzztme1ihDvPnNb+78+Cc+8S71fh+j2t4/ODhas6wjSbJ2FV/VfE6bDak948VbkxmjJq9qbvMcgYmTdkq1jFSNhrpZ+c9USymq4kyFvIW1YrT0miHllScoTFjL5iVUghdjnMZK4/Wg0agRzV/QWjGaGRErasKUaKPGii1qeGlRY6k0gcjXX604UWGeV2Ptr3zLND5USqsRw0QmI2Lyn/liSrkxsbN42IZSZfl8LpWGa6PxYo7vE/oRaCndatSY0tSmOENJTMOiAc27Tppw0Lzk1RekniAycVK7mvy4FxPmpb7v5VY2RU00Y1S8V186/yIisWJ9sWDBSEPVew1nUNTkB8kYb1Q1K6UlfchwGVWrxjij6lTVqTHOZ5lJ0ppkmdbSJElVZMsf7rjj4iVLltzVkFkFAOx6AVY5oyUiplKp+LjSSkQmfOMb33jnrFmzjp02bdoBrxk/fkpnV1eRdfKZFxXNsiwTUWNcsawr3szicEh91Zaqeu+9VKtVE+/669dvSNavf2bZ8uUr7li2bNnvLrzwwseXLVu2RkR6y9tYcU6SNA1dXIr2MC846AIAAHhZAqzy64dgq9yY1ohI95lnnnnIP8ya9a6JkyfP3mfK3pNGjRk9dvSoMSPiE9M0ldAQMYs93iqhLkCYa2JK82bUe6+qaiqVio0BWV9fn9+0adPzPT09S1evXv3Aww8/fNftt9/+wA033LAxZLiS8saG1Yk2ZLp0/vz55cCrHDzKi8mAAbvcH4DGhtEAgN0kwGoOTJqzWiIi7W95y8FjjjrqfQcefsThb65W2v7X2HHjDt5n7726qtW20aNGjaqvN/NeMu9jaWsvqmLyhrbGqhXvVfIp8Xk5yopzLmS3RERk8+YtMtC/pX/N2rV9Tzz1xH1963vvXbrs0UWPPf23v1xx4RWbRGTzMDeh4itN06IpMjenF3R96Stx3e3itnZM9CX6HeeaBYBXU4BVfs84NUhExDnnm1aUVUSk+6Mf/ejo/ffff+aMGa9/a2dXx9u69+g+YO/Je3V2dnZW29raOrq6uoa8cJZ6yXxeJd7naS8vqurDkj5jjGtra3Mx85WmqfT29g6q+r7e3o3rN2zc+Gfxfvny5ctX/OlPdz549933PXn33XdvkTzTlcjQUpUAAAC7RIDVMuCac9Uce+WHrpRKpZI1ZbhEREaKyPijDj+8c9qM1+35d9P2nzZ50uTp3aO79zVG/m706DETx47dc2RX14jqiBEjXLVace3tHZXOzs6t9n7bmlqt1ud9+tymTZv6n12/Ycvzzz3/zMa+vscH+vufHBgYWPXMM88sOvXUU1dJ41R0AACAF1bJ/SUSF5JlYXmXKa1oMiIilUplU5Zlm25dvFhuXbxYRGRxafvHikh3tVrtnD59WvsBB7x+xNSpU0futddeY0eNGTNB0nTiyNGjJyRp8poRI0aMHdk1YmSSZm2qPq9Ib62VvGiqOudS51xNRNLQqU3FWO+scdbase1t1RHq/QG1tDagqn0isjqsbONKAgAA0hDA7CbbaebNmyciIvPnzxcR0UqlUlRV345l5iMkz4R1Sb2cQlx9GNNcmeRDgWn48uF7mdRr0RsRaROR52WYOVsAAIAA69Ww/UZEpCkAi4pArGUQpjq0Xvo2MlLxdagdBAAAXo0B1osOxl4AfZE/AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO9//B1E85jyAM3jgAAAAAElFTkSuQmCC";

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