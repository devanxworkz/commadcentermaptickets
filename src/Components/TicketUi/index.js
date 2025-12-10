// TicketUi.jsx

// import React, { useEffect, useState } from "react";

import './index.css'
// import TicketViewPages from '../TicketViewPages';

import React, { useRef , useEffect, useState, useMemo, useCallback } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import ConfirmPopup from '../ConfirmPopup';

const statusStyles = {
  NEW: { bg: "#1b1b1b", color: "#FFA500" },
  IN_PROGRESS: { bg: "#111827", color: "#60A5FA" },
  ON_HOLD: { bg: "#1f2937", color: "#F97316" },
  RESOLVED: { bg: "#0f1724", color: "#34D399" },
  CLOSED: { bg: "#0b0b0b", color: "#9CA3AF" },
};



const API_BASE = "https://sb.rivotmotors.com/api/tickets";

// https://103.174.148.224:8084/api/tickets
const THEME = {
  background: "#0D0D0D",
  card: "#121212",
  accent: "#FF7A00",
  text: "#FFFFFF",
  muted: "#9CA3AF",
  border: "rgba(255,122,0,0.08)",
};

function smallDate(t) {
  if (!t) return "-";
  try {
    return new Date(t).toLocaleString();
  } catch {
    return t;
  }
}

function timeLeftISO(iso) {
  if (!iso) return "-";
  const diff = new Date(iso) - new Date();
  if (diff <= 0) return "Expired";
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hrs}h ${mins}m`;
}

function statusBadgeEl(status) {
  // show readable badge (map DB enums to nice text)
  const s = (status || "").toUpperCase();
  const base = {
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 700,
    display: "inline-block",
  };
  if (s === "NEW") return <span style={{ ...base, background: "#FF7A00", color: "#121212" }}>NEW</span>;
  if (s === "IN_PROGRESS") return <span style={{ ...base, background: "#2563EB", color: "#fff" }}>IN PROGRESS</span>;
  if (s === "ON_HOLD") return <span style={{ ...base, background: "#F97316", color: "#fff" }}>ON HOLD</span>;
  if (s === "RESOLVED") return <span style={{ ...base, background: "#10B981", color: "#fff" }}>RESOLVED</span>;
  if (s === "CLOSED") return <span style={{ ...base, background: "#6B7280", color: "#fff" }}>CLOSED</span>;
  return <span style={{ ...base, background: "#374151", color: "#fff" }}>{(status || "-").toString().toUpperCase()}</span>;
}

function RaiseTicketForm(props) {
  const {
    form,
    handleFormChange,
    submitForm,
    isEditing,
    setForm,
    emptyForm,
    setScreen,
    setSelected,
    cardStyle,
  } = props;

  const [allCustomers, setAllCustomers] = useState([]);
  const [filtered, setFiltered] = useState([]);

  // Load customer list
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("https://ble.nerdherdlab.com/all_vinfetch.php");
        const json = await res.json();

        // ✅ FIX: use vehicles array only
        setAllCustomers(json.vehicles || []);
      } catch (err) {
        console.error("Error loading customer list:", err);
      }
    }
    loadData();
  }, []);

  // Handle typing customer name
  const handleCustomerNameChange = (value) => {
    setForm({ ...form, username: value });

    if (value.trim().length < 1) {
      setFiltered([]);
      return;
    }

    const match = allCustomers.filter((c) =>
      (c.ownername || "").toLowerCase().includes(value.toLowerCase())
    );

    setFiltered(match);
  };

  // User selects name from dropdown → auto-fill
  const selectCustomer = (c) => {
    setForm({
      ...form,
      username: c.ownername,
      phonenum: c.phonenumber,
      vinnumber: c.vinnumber,
    });

    setFiltered([]); // hide suggestions
  };

  // --- Styles ---
  const blackCard = {
    ...cardStyle,
    background: "#0a0a0a",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: 16,
    padding: 16,
  };

  const inputStyle = {
    width: "100%",
    padding: 10,
    borderRadius: 10,
    background: "#0f1318",
    color: THEME.text,
    border: "1px solid rgba(255,255,255,0.10)",
    outline: "none",
  };

  const orangeBtn = {
    padding: "10px 16px",
    borderRadius: 20,
    background: "linear-gradient(to top right, #f97316, #facc15)",
    color: "black",
    border: "none",
    fontWeight: 400,
    cursor: "pointer",
    transition: "0.3s",
  };

  return (
    <div style={{ padding: 18 }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <h2>{isEditing ? "Edit ticket" : "Raise ticket"}</h2>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            style={orangeBtn}
            onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
            onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            onClick={() => {
              setScreen("list");
              setSelected(null);
            }}
          >
            Back
          </button>
          <button
            style={orangeBtn}
            onMouseEnter={(e) => (e.target.style.transform = "scale(1.05)")}
            onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
            onClick={() => setForm({ ...emptyForm })}
          >
            Clear
          </button>
        </div>
      </div>
      {/* FORM GRID */}
      <form
        onSubmit={submitForm}
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: 20,
        }}
      >
        {/* LEFT CARD */}
        <div style={blackCard}>
          {/* CUSTOMER NAME */}
          <div style={{ marginBottom: 20, position: "relative" }}>
            <label style={{ color: THEME.muted }}>Customer Name *</label>

            <input
              type="text"
              value={form.username}
              onChange={(e) => handleCustomerNameChange(e.target.value)}
              placeholder="Enter customer name"
              style={{ ...inputStyle, marginTop: 6 }}
            />

            {/* DROPDOWN */}
            {filtered.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: 60,
                  left: 0,
                  right: 0,
                  background: "#0f0f0f",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10,
                  maxHeight: 200,
                  overflowY: "auto",
                  zIndex: 1000,
                }}
              >
                {filtered.map((c, index) => (
                  <div
                    key={index}
                    onClick={() => selectCustomer(c)}
                    style={{
                      padding: 10,
                      cursor: "pointer",
                      borderBottom: "1px solid rgba(255,255,255,0.05)",
                    }}
                  >
                    {c.ownername || "Unknown"} — {c.phonenumber}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* PHONE */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: THEME.muted }}>Phone Number</label>
            <input
              name="phonenum"
              value={form.phonenum}
              onChange={handleFormChange}
              style={{ ...inputStyle, marginTop: 6 }}
            />
          </div>

          {/* VIN */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: THEME.muted }}>VIN Number</label>
            <input
              name="vinnumber"
              value={form.vinnumber}
              onChange={handleFormChange}
              style={{ ...inputStyle, marginTop: 6 }}
            />
          </div>

          {/* PRIORITY */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: THEME.muted }}>Priority</label>
            <select
              name="priority"
              value={form.priority}
              onChange={handleFormChange}
              style={{ ...inputStyle, marginTop: 6 }}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          {/* TECH TEAM → USER */}
          {/* <div style={{ marginBottom: 20 }}>
            <label style={{ color: THEME.muted }}>Tech team to user</label>
            <input
              name="techteamtouser"
              value={form.techteamtouser}
              onChange={handleFormChange}
              style={{ ...inputStyle, marginTop: 6 }}
            />
          </div> */}

          {/* TECH TEAM → MEMBER */}
          {/* <div style={{ marginBottom: 30 }}>
            <label style={{ color: THEME.muted }}>Tech team to internal member</label>
            <input
              name="techteamtomember"
              value={form.techteamtomember}
              onChange={handleFormChange}
              style={{ ...inputStyle, marginTop: 6 }}
            />
          </div> */}

          {/* SUBMIT */}
          <div style={{ textAlign: "right" }}>
            <button type="submit" style={orangeBtn}>
              {isEditing ? "Save Changes" : "Create Ticket"}
            </button>
          </div>
        </div>

        {/* RIGHT SIDE CARD */}
        <div style={blackCard}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: THEME.muted }}>Full description *</label>
            <textarea
              name="issuedescription"
              value={form.issuedescription}
              onChange={handleFormChange}
              rows={7}
              style={{ ...inputStyle, marginTop: 6 }}
            />
          </div>

          <div>
            <label style={{ color: THEME.muted }}>Attachment</label>
            <input
              type="file"
              name="imageFile"
              onChange={handleFormChange}
              style={{ marginTop: 10 }}
            />
          </div>
        </div>
      </form>
    </div>
  );
}


 // end RaiseTicketForm

// Main TicketUi
function TicketUi()  {
  const [screen, setScreen] = useState("dashboard");
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [isEditing, setIsEditing] = useState(false);


    const [popup, setPopup] = useState({
    show: false,
    message: "",
    type: "error"
  });


  // stable emptyForm (useMemo)
  const emptyForm = useMemo(() => ({
    issueTitle: "",
    vinnumber: "",
    username: "",
    phonenum: "",
    issuedescription: "",
    priority: "Low",
    techteamtouser: "",
    techteamtomember: "",
    status: "NEW",
    imageFile: null,
    category: "Software",
  }), []);

  // form state (lazy init)
  const [form, setForm] = useState(() => ({ ...emptyForm }));

  const headerStyle = useMemo(() => ({
    background: THEME.card,
    borderBottom: `2px solid ${THEME.accent}`,
    color: THEME.text,
    padding: "12px 18px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  }), []);

  const sidebarStyle = useMemo(() => ({
    width: 260,
    background: THEME.card,
    padding: 20,
    color: THEME.text,
    minHeight: "100vh",
    borderRight: `1px solid ${THEME.border}`
  }), []);

  const cardStyle = useMemo(() => ({
    background: THEME.card,
    color: THEME.text,
    borderRadius: 10,
    padding: 14,
    border: `1px solid ${THEME.border}`
  }), []);

  // ---- Networking helpers (update local state optimistically) ----
async function loadTickets() {
  setLoading(true);
  setError(null);

  try {
    const res = await fetch("https://sb.rivotmotors.com/api/tickets");
    if (!res.ok) throw new Error(`GET failed: ${res.status}`);

    const data = await res.json();
    const list = Array.isArray(data) ? data : [];

    const sorted = list.sort(
      (a, b) =>
        new Date(b.ticketraisedtime || b.createdAt) -
        new Date(a.ticketraisedtime || a.createdAt)
    );

    setTickets(sorted);
  } catch (err) {
    console.error(err);
    setError(err.message || String(err));
    setTickets([]);
  } finally {
    setLoading(false);
  }
}

  useEffect(() => {
    loadTickets();
  }, []);

  function buildFormData(payload) {
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      if (k === "imageFile" && v instanceof File) fd.append("image", v);
      else fd.append(k, String(v));
    });
    return fd;
  }

  // createTicket: call server then add result to local state (no full reload)
  const createTicket = useCallback(async (payload) => {
    const fd = buildFormData(payload);
    const res = await fetch(`${API_BASE}/create`, { method: "POST", body: fd });
    if (!res.ok) throw new Error(`Create failed: ${res.status}`);
    const created = await res.json();
    // optimistic: append created (if created returned)
    if (created) {
      setTickets(prev => {
        // if server returned full ticket, use it
        if (created.id) return [created, ...prev];
        // else just reload (safe fallback)
        return prev;
      });
    }
    return created;
  }, []);

  // updateTicket: call server and update local tickets state
  const updateTicket = useCallback(async (id, payload) => {
    const fd = buildFormData(payload);
    const res = await fetch(`${API_BASE}/${id}`, { method: "PUT", body: fd });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Update failed: ${res.status} ${text}`);
    }
    const updated = await res.json();
    // update local tickets with server returned object (if any)
    if (updated && updated.id !== undefined) {
      setTickets(prev => prev.map(t => String(t.id) === String(id) ? ({ ...t, ...updated }) : t));
      // if selected ticket is the same, update it
      setSelected(prev => (prev && String(prev.id) === String(id) ? ({ ...prev, ...updated }) : prev));
    } else {
      // if server didn't return updated object, just merge payload
      setTickets(prev => prev.map(t => String(t.id) === String(id) ? ({ ...t, ...payload }) : t));
      setSelected(prev => (prev && String(prev.id) === String(id) ? ({ ...prev, ...payload }) : prev));
    }
    return updated;
  }, []);

  // deleteTicket: remove locally and call server
  const deleteTicket = useCallback(async (id) => {
    if (!window.confirm("Delete ticket?")) return;
    // optimistic local delete
    setTickets(prev => prev.filter(t => String(t.id) !== String(id)));
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete failed: ${res.status}`);
    } catch (err) {
      alert("Delete failed: " + (err.message || err));
      // reload to re-sync
      await loadTickets();
    } finally {
      setScreen("list");
      setSelected(null);
    }
  }, []);

  // openCreate / openEdit
  function openCreate() {
    setForm({ ...emptyForm });
    setIsEditing(false);
    setSelected(null);
    setScreen("raise");
  }

  function openEdit(ticket) {
    setForm({
      issueTitle: ticket.issueTitle || (ticket.issuedescription ? String(ticket.issuedescription).slice(0, 60) : ""),
      vinnumber: ticket.vinnumber || "",
      username: ticket.username || "",
      phonenum: ticket.phonenum || "",
      issuedescription: ticket.issuedescription || ticket.description || "",
      priority: ticket.priority || "Low",
      techteamtouser: ticket.techteamtouser || "",
      techteamtomember: ticket.techteamtomember || "",
      // ensure status uses DB enum casing (upper)
      status: (ticket.status || "NEW").toString().toUpperCase(),
      imageFile: null,
      category: ticket.category || "Software",
    });
    setIsEditing(true);
    setSelected(ticket);
    setScreen("raise");
  }

  // Submit form (create or update); uses createTicket/updateTicket above
  const submitForm = useCallback(async (e) => {
    e && e.preventDefault && e.preventDefault();
    if (!form.username || !form.issuedescription) {
      alert("Please provide username and issue description");
      return;
    }
    try {
      if (isEditing && selected) {
        // optimistic local update for smoother UX
        setTickets(prev => prev.map(t => (String(t.id) === String(selected.id) ? ({ ...t, ...form }) : t)));
        await updateTicket(selected.id, { ...form });
        alert("Ticket updated");
        setScreen("view");
        // setSelected updated inside updateTicket
      } else {
        const created = await createTicket(form);
        alert("Ticket created");
        const id = created?.id || created?.ticketId || created?.id;
        if (id) {
          // fetch the created ticket (server canonical)
          const res = await fetch(`${API_BASE}/${id}`);
          const t = (res.ok ? await res.json() : null);
          if (t) {
            setSelected(t);
            setScreen("view");
          } else {
            // fallback: refresh
            await loadTickets();
            setScreen("list");
          }
        } else {
          // fallback reload
          await loadTickets();
          setScreen("list");
        }
      }
    } catch (err) {
      alert("Operation failed: " + (err.message || err));
      // re-sync
      await loadTickets();
    }
  }, [form, isEditing, selected, createTicket, updateTicket]);

  // handleFormChange stable
  const handleFormChange = useCallback((e) => {
    const { name, value, files } = e.target;
    if (files && files.length > 0) {
      setForm(p => ({ ...p, [name]: files[0] }));
    } else {
      setForm(p => ({ ...p, [name]: value }));
    }
  }, []);

  // derived lists
  const filteredTickets = useMemo(() => {
    const q = (search || "").toString().trim().toLowerCase();
    if (!q) return tickets;
    return tickets.filter((t) => {
      const fields = [t.id, t.username, t.vinnumber, t.issuedescription, t.description].map((f) => (f || "").toString().toLowerCase());
      return fields.some((f) => f.includes(q));
    });
  }, [tickets, search]);

  const trendData = useMemo(() => {
    const days = 7;
    const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      out.push({ key, label: d.toLocaleDateString(undefined, { weekday: "short" }), total: 0 });
    }
    tickets.forEach((t) => {
      const dt = new Date(t.ticketraisedtime || t.createdAt || Date.now());
      const k = dt.toISOString().slice(0, 10);
      const idx = out.findIndex((o) => o.key === k);
      if (idx >= 0) out[idx].total++;
    });
    return out.map((o) => ({ day: o.label, tickets: o.total }));
  }, [tickets]);


  const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        style={{
          background: "#0d1117",
          padding: "10px 14px",
          borderRadius: 8,
          border: "1px solid #1f2937",
          boxShadow: "0px 4px 14px rgba(0,0,0,0.4)",
          color: "#e5e7eb",
        }}
      >
        <div style={{ fontSize: 12, opacity: 0.7 }}>{label}</div>
        <div style={{ fontSize: 16, fontWeight: 700 }}>
          {payload[0].value} Tickets
        </div>
      </div>
    );
  }
  return null;
};


const summaryCard = {
  background: "linear-gradient(145deg, #0e1621, #0a0f16)",
  border: "1px solid rgba(255, 255, 255, 0.05)",
  padding: 18,
  borderRadius: 14,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
  transition: "0.25s",
  cursor: "pointer",
};

const summaryCardHover = {
  transform: "translateY(-3px)",
  boxShadow: "0 8px 18px rgba(0,0,0,0.35)",
};
 
  // Small components (moved inside main for clarity)
  function DashboardPage() {
    const total = tickets.length;
    const open = tickets.filter((t) => (t.status || "").toUpperCase() === "NEW").length;
    const totalOnHold = tickets.filter(t => t.status === "ON_HOLD").length;

    const inProgress = tickets.filter((t) => (t.status || "").toUpperCase() === "IN_PROGRESS").length;
    const closed = tickets.filter((t) => (t.status || "").toUpperCase() === "CLOSED").length;

    return (
      <div style={{ padding: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>Dashboard</h2>
  
        </div>

   <div
  style={{
    display: "grid",
    gridTemplateColumns: "repeat(5, 1fr)",
    gap: 16,
    marginBottom: 18,
  }}
>
  {/* TOTAL */}
  <div
    style={{ ...summaryCard }}
    onMouseEnter={(e) => Object.assign(e.currentTarget.style, summaryCardHover)}
    onMouseLeave={(e) => Object.assign(e.currentTarget.style, summaryCard)}
  >
    <div style={{ fontSize: 14, color: THEME.muted }}>Total</div>
    <div style={{ fontSize: 28, fontWeight: 700 }}>{total}</div>
  </div>

  {/* OPEN */}
  <div
    style={{ ...summaryCard }}
    onMouseEnter={(e) => Object.assign(e.currentTarget.style, summaryCardHover)}
    onMouseLeave={(e) => Object.assign(e.currentTarget.style, summaryCard)}
  >
    <div style={{ fontSize: 14, color: THEME.muted }}>Open</div>
    <div style={{ fontSize: 28, fontWeight: 700, color: "#4ade80" }}>{open}</div>
  </div>

  {/* IN-PROGRESS */}
  <div
    style={{ ...summaryCard }}
    onMouseEnter={(e) => Object.assign(e.currentTarget.style, summaryCardHover)}
    onMouseLeave={(e) => Object.assign(e.currentTarget.style, summaryCard)}
  >
    <div style={{ fontSize: 14, color: THEME.muted }}>In progress</div>
    <div style={{ fontSize: 28, fontWeight: 700, color: "#60a5fa" }}>{inProgress}</div>
  </div>

  {/* ON HOLD */}
  <div
    style={{ ...summaryCard }}
    onMouseEnter={(e) => Object.assign(e.currentTarget.style, summaryCardHover)}
    onMouseLeave={(e) => Object.assign(e.currentTarget.style, summaryCard)}
  >
    <div style={{ fontSize: 14, color: THEME.muted }}>On hold</div>
    <div style={{ fontSize: 28, fontWeight: 700, color: "#fbbf24" }}>{totalOnHold}</div>
  </div>

  {/* CLOSED */}
  <div
    style={{ ...summaryCard }}
    onMouseEnter={(e) => Object.assign(e.currentTarget.style, summaryCardHover)}
    onMouseLeave={(e) => Object.assign(e.currentTarget.style, summaryCard)}
  >
    <div style={{ fontSize: 14, color: THEME.muted }}>Closed</div>
    <div style={{ fontSize: 28, fontWeight: 700, color: "#fb7185" }}>{closed}</div>
  </div>
</div>

       {/* FULL WIDTH TICKET TREND */}
<div style={{ marginTop: 12 }}>
  <div style={cardStyle}>
    <h4 style={{ marginTop: 0 }}>Ticket Trend</h4>
    <div style={{ height: 220 }}>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={trendData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis dataKey="day" stroke={THEME.muted} />
          <YAxis stroke={THEME.muted} />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#374151", strokeWidth: 1 }} />
          <Line type="monotone" dataKey="tickets" stroke={THEME.accent} strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </div>
</div>

      </div>
    );
  }

  const formatTime = (ts) => {
  if (!ts) return "-";
  return new Date(ts).toLocaleString(); 
};


function TicketsListPage() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // const [selected, setSelected] = useState(null);
  // const [screen, setScreen] = useState("list");

  // -----------------------------
  // LOAD TICKETS
  // -----------------------------
  async function loadTickets() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error("GET failed: " + res.status);
      let data = await res.json();

      // sort newest first
      // ✅ sort by raised time (latest first)
        data = data.sort((a, b) => new Date(b.ticketraisedtime) - new Date(a.ticketraisedtime));


      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  // -----------------------------
  // 🚀 LIVE SEARCH FILTER
  // -----------------------------
  const filteredTickets = tickets.filter((t) => {
    if (!search) return true;

    const s = search.toLowerCase();

    return (
      t.id?.toString()?.includes(s) ||
      t.vinnumber?.toLowerCase()?.includes(s) ||
      t.username?.toLowerCase()?.includes(s) ||
      t.phone?.toLowerCase()?.includes(s) ||
      t.description?.toLowerCase()?.includes(s)
    );
  });

  return (
    <div style={{ padding: 22 }}>

  {/* TOP BAR */}
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 22,
      background: "rgba(255,255,255,0.03)",
      padding: "14px 18px",
      borderRadius: 12,
      border: `1px solid ${THEME.border}`,
      backdropFilter: "blur(10px)",
      boxShadow: "0 0 20px rgba(0,0,0,0.25)",
    }}
  >
    {/* TITLE */}
    <h2 style={{ margin: 0, color: THEME.text, fontSize: 22 }}>All tickets</h2>

    {/* SEARCH + BUTTONS */}
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      
      {/* SEARCH INPUT */}
      <input
        placeholder="Search by Id / VIN / Name / Discription..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          padding: "10px 14px",
          borderRadius: 10,
          background: "rgba(255,255,255,0.06)",
          color: THEME.text,
          border: `1px solid ${THEME.border}`,
          width: 280,
          outline: "none",
          transition: "0.2s",
        }}
      />

      {/* RAISE TICKET */}
      <button
        onClick={openCreate}
        style={{
          background: THEME.accent,
          color: "#000",
          padding: "10px 16px",
          borderRadius: 10,
          fontWeight: 300,
          boxShadow: "0 0 10px rgba(0,0,0,0.3)",
          transition: "0.2s",
        }}
      >
        + Raise ticket
      </button>

      {/* REFRESH */}
      <button
        onClick={loadTickets}
        style={{
          background: THEME.accent,
          color: "#000",
          padding: "10px 16px",
          borderRadius: 10,
          fontWeight: 300,
          boxShadow: "0 0 10px rgba(0,0,0,0.3)",
          transition: "0.2s",
        }}
      >
        Refresh
      </button>
    </div>
  </div>

  {/* TABLE WRAPPER */}
  <div
    style={{
      ...cardStyle,
      padding: 0,
      borderRadius: 14,
      overflow: "hidden",
      border: `1px solid ${THEME.border}`,
      boxShadow: "0 0 25px rgba(0,0,0,0.35)",
      background: "rgba(0,0,0,0.35)",
      backdropFilter: "blur(12px)",
    }}
  >
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: 900,
        }}
      >
        {/* HEADER */}
        <thead>
          <tr
            style={{
              background: "rgba(255,255,255,0.05)",
              borderBottom: `1px solid ${THEME.border}`,
            }}
          >
            {["ID", "VIN", "User", "Priority", "Status",  "Actions","Raised Time"].map(
              (label) => (
                <th
                  key={label}
                  style={{
                    padding: 14,
                    textAlign: "left",
                    color: THEME.muted,
                    fontSize: 15,
                    letterSpacing: 0.5,
                  }}
                >
                  {label}
                </th>
              )
            )}
          </tr>
        </thead>

        {/* BODY */}
        <tbody>
          {filteredTickets.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                style={{
                  padding: 28,
                  textAlign: "center",
                  color: THEME.muted,
                }}
              >
                No tickets found
              </td>
            </tr>
          ) : (
            filteredTickets.map((t) => (
              <tr
                key={t.id}
                style={{
                  borderBottom: `1px solid ${THEME.border}`,
                  transition: "0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background =
                    "rgba(255,255,255,0.04)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                <td style={{ padding: 14 }}>{t.id}</td>
                <td style={{ padding: 14 }}>{t.vinnumber || "-"}</td>
                <td style={{ padding: 14 }}>{t.username || "-"}</td>
                <td style={{ padding: 14 }}>
                  {t.priority}
                </td>
               <td style={{
  padding: 14,
  color:
    t.status === "NEW" ? "#58a6ff" :
    t.status === "IN_PROGRESS" ? "#ffd86b" :
    t.status === "CLOSED" ? "#7dff8b" :
    THEME.text
}}>
  {t.status}
</td>

               

                <td style={{ padding: 14 }}>
                  <div style={{ display: "flex", gap: 10 }}>
                    {/* VIEW */}
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch(`${API_BASE}/${t.id}`);
                          const data = await res.json();
                          setSelected(data);
                        } catch {
                          setSelected(t);
                        }
                        setScreen("view");
                      }}
                      style={actionBtn}
                    >
                      View
                    </button>

                    {/* EDIT */}
                    {/* <button
                      onClick={() => openEdit(t)}
                      style={actionBtn}
                    >
                      Edit
                    </button> */}

                    {/* DELETE */}
                    <button
                      onClick={() => deleteTicket(t.id)}
                      style={{
                        ...actionBtn,
                        background: "rgba(255,0,0,0.1)",
                        border: "1px solid rgba(255,0,0,0.3)",
                        color: "#ff6a6a",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>

                <td style={{ padding: 14}}>
                {formatTime(t.ticketraisedtime)}
              </td>
              </tr>

              
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
</div>

  );
}

const actionBtn = {
  padding: "6px 12px",
  borderRadius: 8,
  background: "rgba(255,255,255,0.05)",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.1)",
  cursor: "pointer",
  transition: "0.2s",
};

const sideButton = {
  display: "flex",
  alignItems: "center",
  background: "rgba(255,255,255,0.03)",
  color: "#d2d7e0",
  padding: "12px 14px",
  fontSize: 15,
  fontWeight: 500,
  border: "none",
  borderRadius: 10,
  cursor: "pointer",
  transition: "0.25s",
  textAlign: "left",
};

const activeSideButton = {
  background: "rgba(255,149,0,0.12)",
  color: THEME.accent,
  fontWeight: 700,
  borderLeft: `4px solid ${THEME.accent}`,
  paddingLeft: 18,
  boxShadow: "0 0 12px rgba(255,149,0,0.25)",
};


const inputStyle = {
  padding: "12px 14px",
  borderRadius: 10,
  background: "rgba(10, 15, 25, 0.8)",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "#dce3f1",
  fontSize: 14,
  width: "100%",
};

const inputWrapper = {
  display: "flex",
  flexDirection: "column",
  gap: 8,
};

const submitButton = {
  padding: "12px 16px",
  background: "#2563eb",
  color: "#fff",
  borderRadius: 10,
  border: "none",
  fontSize: 15,
  fontWeight: 600,
  cursor: "pointer",
  transition: "0.2s",
};

const buttonBase = {
  padding: "8px 14px",
  borderRadius: "8px",
  fontWeight: 500,
  cursor: "pointer",
  border: "none",
  transition: "0.2s",
};



function TicketViewPage() {
  const t = selected;

  // UI & data state
  const [showImage, setShowImage] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [loadingConvo, setLoadingConvo] = useState(false);
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);

  // note state: single textarea + public/private toggle
  const [noteText, setNoteText] = useState("");
  const [isPublic, setIsPublic] = useState(true); // public -> techteamtouser, private -> techteamtomember

  // filter state for conversation (All | Public | Internal)
  const [filter, setFilter] = useState("ALL");

  // confirmation modal for save
  const [confirmOpen, setConfirmOpen] = useState(false);

  // status moved to bottom near save button
  const [localStatus, setLocalStatus] = useState((t && t.status) || "NEW");

  const scrollRef = useRef(null);
  const API_BASE = "https://sb.rivotmotors.com";

  useEffect(() => {
    // when selected changes -> reset note + status and load conversations
    setNoteText("");
    setIsPublic(true);
    setLocalStatus((t && t.status) || "NEW");
    if (t?.id) loadConversation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t?.id]);

  // small toast helper
  function showToast(msg, ms = 2500) {
    setToast(msg);
    setTimeout(() => setToast(null), ms);
  }

  // --- Conversations ---
  async function loadConversation() {
    if (!t?.id) return;
    setLoadingConvo(true);
    try {
      const res = await fetch(`${API_BASE}/api/tickets/${t.id}/conversation`);
      if (!res.ok) throw new Error(`Failed to load (${res.status})`);
      const data = await res.json();
      setConversations(Array.isArray(data) ? data : []);
      setTimeout(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }, 80);
    } catch (err) {
      console.error(err);
      showToast("Failed to load conversation");
    } finally {
      setLoadingConvo(false);
    }
  }

  function visibleConversations() {
    if (filter === "ALL") return conversations;
    if (filter === "PUBLIC") {
      return conversations.filter(
        (c) => (c.techteamtouser && c.techteamtouser.trim() !== "") || (c.comment && c.comment.trim() !== "")
      );
    }
    // INTERNAL
    return conversations.filter((c) => c.techteamtomember && c.techteamtomember.trim() !== "");
  }

  // handle typing -> auto change status if NEW -> IN_PROGRESS
  function handleNoteChange(v) {
    setNoteText(v);
    if ((localStatus || "").toUpperCase() === "NEW") {
      setLocalStatus("IN_PROGRESS");
    }
  }

  // Save: POST conversation & optionally update status
  async function doSaveNoteAndMaybeStatusChange() {
    if (!t?.id) return;
    if (!noteText.trim()) {
      showToast("Please enter a message before saving.");
      setConfirmOpen(false);
      return;
    }

    setConfirmOpen(false);
    setSending(true);

    try {
      const payload = new URLSearchParams();
      payload.append("techteamtouser", isPublic ? noteText : "");
      payload.append("techteamtomember", isPublic ? "" : noteText);
      payload.append("comment", "");

      const res = await fetch(`${API_BASE}/api/tickets/${t.id}/conversation/add`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: payload.toString()
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Failed to save note: ${res.status} ${text}`);
      }

      // If status changed, call updateTicket (if available)
      const origStatus = (t && t.status) || "NEW";
      if (localStatus && localStatus !== origStatus && typeof updateTicket === "function") {
        try {
          await updateTicket(t.id, { status: localStatus });
          // update local tickets array if setter exists
          if (typeof setTickets === "function" && Array.isArray(tickets)) {
            setTickets((prev) =>
              prev.map((x) => (String(x.id) === String(t.id) ? { ...x, status: localStatus } : x))
            );
          }
          if (typeof setSelected === "function") setSelected((prev) => (prev ? { ...prev, status: localStatus } : prev));
        } catch (err) {
          console.error("Failed to update status after note save:", err);
          showToast("Saved note but failed to update status.");
        }
      }

      // Clear note and reload conversations
      setNoteText("");
      await loadConversation();
      showToast("Saved successfully");
    } catch (err) {
      console.error(err);
      showToast("Failed to save note");
    } finally {
      setSending(false);
    }
  }

  // Delete wrapper
  async function handleDelete() {
    if (typeof deleteTicket === "function" && t?.id) {
      try {
        await deleteTicket(t.id);
        showToast("Deleted ticket");
      } catch (err) {
        console.error(err);
        showToast("Delete failed");
      }
    }
  }

  // Single conversation item component (styled like screenshot)
  function ConvoItem({ c }) {
    const isInternal = c.techteamtomember && c.techteamtomember.trim() !== "";
    const hasPublic = (c.techteamtouser && c.techteamtouser.trim() !== "") || (c.comment && c.comment.trim() !== "");
    const timeStr = c.created_time ? new Date(c.created_time).toLocaleString() : "";

    return (
      <div
        className={`mb-4 flex gap-4 p-4 rounded-lg shadow-sm border ${
          isInternal ? "bg-gradient-to-b from-yellow-900 to-yellow-800 border-yellow-700" : "bg-slate-900 border-slate-800"
        }`}
      >
        <div
          className={`min-w-[44px] h-11 rounded-md flex items-center justify-center font-bold text-sm ${
            isInternal ? "bg-yellow-300 text-yellow-900" : "bg-sky-700 text-white"
          }`}
        >
          {isInternal ? "IN" : "TU"}
        </div>

        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div className={`font-bold ${isInternal ? "text-yellow-100" : "text-sky-200"}`}>
              {isInternal ? "Internal Note" : hasPublic ? "Tech → User / Comment" : "Note"}
            </div>
            <div className="text-xs text-slate-400">{timeStr}</div>
          </div>

          <div className="mt-2 text-sm text-slate-100 leading-relaxed">
            {c.techteamtouser && (
              <div className="mb-1">
                <span className="font-semibold text-orange-300">To User:</span> <span>{c.techteamtouser}</span>
              </div>
            )}
            {c.techteamtomember && (
              <div className="mb-1">
                <span className="font-semibold text-yellow-200">To Member:</span> <span>{c.techteamtomember}</span>
              </div>
            )}
            {c.comment && (
              <div>
                <span className="font-semibold text-sky-300">Comment:</span> <span>{c.comment}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!t) {
    return <div className="p-6 text-slate-400">Ticket not selected</div>;
  }

  return (
    <div className="flex gap-6 p-6 text-slate-100">
      {/* Main content column (full width inside your main area) */}
      <div className="flex-1 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h1 className="text-xl font-extrabold text-orange-400">Ticket #{t.id}</h1>
            <p className="text-sm text-slate-400 mt-1">{t.username || "-"} • {t.phonenum || "-"}</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setScreen && setScreen("list");
                setSelected && setSelected(null);
              }}
              className="px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-sm hover:bg-slate-700"
            >
              Back
            </button>

            <button
              onClick={handleDelete}
              className="px-3 py-2 rounded-md bg-red-600 text-white text-sm hover:bg-red-500"
            >
              Delete
            </button>
          </div>
        </div>

        {/* Top grid: Customer Info left, Image right */}
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-lg p-6">
            <h3 className="text-md font-semibold text-slate-300 mb-4">Customer Info</h3>

            <div className="grid grid-cols-[150px_1fr] gap-y-3 gap-x-6 text-sm">
              <div className="text-slate-400">Customer name :</div>
              <div className="text-slate-100 font-medium">{t.username || "-"}</div>

              <div className="text-slate-400">Phone number :</div>
              <div className="text-slate-100 font-medium">{t.phonenum || "-"}</div>

              <div className="text-slate-400">VIN number :</div>
              <div className="text-slate-100 font-medium">{t.vinnumber || "-"}</div>

              <div className="text-slate-400">Priority :</div>
              <div className="text-slate-100 font-medium">{t.priority || "-"}</div>

              <div className="text-slate-400">Raised On :</div>
              <div className="text-slate-100 font-medium">{smallDate ? smallDate(t.ticketraisedtime || t.createdAt) : (t.ticketraisedtime || t.createdAt)}</div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-md font-semibold text-slate-300">Ticket Image</h3>
            </div>

            <div className="mt-4">
              {t.image ? (
                <img
                  src={t.image.startsWith("data:image") ? t.image : `${API_BASE}/images/${t.image}`}
                  alt="Ticket"
                  onClick={() => setShowImage(true)}
                  className="w-full h-[180px] object-contain rounded-md bg-slate-800 p-3 cursor-pointer"
                />
              ) : (
                <div className="text-slate-500">No Image</div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <h4 className="text-sm font-semibold text-slate-300 mb-3">Description</h4>
          <div className="text-sm text-slate-300 whitespace-pre-wrap">{t.issuedescription || t.description || "-"}</div>
        </div>

        {/* Notes / Conversation panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-slate-300">Notes</h4>

            <div className="flex items-center gap-3">
              <button
                onClick={() => loadConversation()}
                className="px-3 py-1 rounded-md bg-slate-800 border border-slate-700 text-sm text-slate-200"
              >
                {loadingConvo ? "Refreshing..." : "Refresh"}
              </button>

              <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-lg border border-slate-700">
                <button
                  onClick={() => setFilter("ALL")}
                  className={`px-3 py-1 rounded-md text-sm font-semibold ${filter === "ALL" ? "bg-orange-400 text-black" : "text-slate-400"}`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilter("PUBLIC")}
                  className={`px-3 py-1 rounded-md text-sm font-semibold ${filter === "PUBLIC" ? "bg-orange-400 text-black" : "text-slate-400"}`}
                >
                  User
                </button>
                <button
                  onClick={() => setFilter("INTERNAL")}
                  className={`px-3 py-1 rounded-md text-sm font-semibold ${filter === "INTERNAL" ? "bg-orange-400 text-black" : "text-slate-400"}`}
                >
                  Member
                </button>
              </div>
            </div>
          </div>

          {/* Conversation list */}
          <div ref={scrollRef} className="max-h-60 overflow-y-auto pr-3">
            {loadingConvo ? (
              <div className="text-slate-400">Loading conversation...</div>
            ) : visibleConversations().length === 0 ? (
              <div className="text-slate-400">No conversation yet</div>
            ) : (
              visibleConversations().map((c, idx) => <ConvoItem key={idx} c={c} />)
            )}
          </div>

          {/* New note area */}
          <div className="mt-4 border-t border-slate-800 pt-4">
            <div className="grid grid-cols-1 gap-3">
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-300 font-medium">Technical team message</label>

                {/* Public / Private toggle */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 mr-2">Visibility</span>
                  <div className="flex items-center bg-slate-800 p-1 rounded-md border border-slate-700">
                    <button
                      onClick={() => setIsPublic(true)}
                      className={`px-3 py-1 rounded-md text-sm font-semibold ${isPublic ? "bg-orange-400 text-black" : "text-slate-400"}`}
                    >
                      Public
                    </button>
                    <button
                      onClick={() => setIsPublic(false)}
                      className={`px-3 py-1 rounded-md text-sm font-semibold ${!isPublic ? "bg-orange-400 text-black" : "text-slate-400"}`}
                    >
                      Private
                    </button>
                  </div>
                </div>
              </div>

              <textarea
                value={noteText}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder={isPublic ? "Message visible to user..." : "Internal note for team members..."}
                className="w-full min-h-[120px] p-3 rounded-md bg-slate-800 border border-slate-700 text-sm text-slate-200 resize-vertical"
              />

              {/* bottom controls: status dropdown + buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-sm text-slate-400">Status</div>
                  <select
                    value={localStatus}
                    onChange={(e) => setLocalStatus(e.target.value)}
                    className="px-3 py-2 bg-slate-900 border border-orange-600 rounded-md text-orange-300 font-semibold"
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="ON_HOLD">ON_HOLD</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setNoteText("")}
                    className="px-4 py-2 rounded-md bg-slate-800 border border-slate-700 text-sm text-slate-200"
                  >
                    Clear
                  </button>

                  <button
                    onClick={() => setConfirmOpen(true)}
                    disabled={sending}
                    className={`px-5 py-2 rounded-md font-extrabold ${sending ? "bg-amber-300 text-black" : "bg-orange-400 text-black"} text-sm`}
                  >
                    {sending ? "Saving…" : "Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* small toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 bg-slate-800 border border-slate-700 text-sm text-slate-200 px-4 py-2 rounded-md shadow">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}

  function AddCommentBox({ ticketId, onAdded }) {
    const [text, setText] = useState("");
    async function add() {
      if (!text.trim()) return;
      try {
        const res = await fetch(`${API_BASE}/${ticketId}`);
        if (!res.ok) throw new Error("fetch ticket failed");
        const t = await res.json();
        const comments = Array.isArray(t.comments) ? [...t.comments, { by: "You", text: text.trim(), time: new Date().toISOString() }] : [{ by: "You", text: text.trim(), time: new Date().toISOString() }];
        await updateTicket(ticketId, { comments: JSON.stringify(comments) });
        setText("");
        onAdded && onAdded();
      } catch (err) {
        alert("Add comment failed: " + (err.message || err));
      }
    }

    return (
      <div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Add internal note" rows={3} style={{ width: "100%", padding: 8, borderRadius: 8, background: "#071018", color: THEME.text, border: `1px solid ${THEME.border}` }} />
        <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
          <button onClick={add} style={{ background: THEME.accent, color: THEME.text, padding: "8px 12px", borderRadius: 8 }}>Add Comment</button>
          <button onClick={() => setText("")} style={{ padding: "8px 12px", borderRadius: 8, background: "transparent", color: THEME.text, border: `1px solid ${THEME.border}` }}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: THEME.background, color: THEME.text }}>
   <aside
   style={{
    width: 250,
    height: "100vh",
    background: "rgba(13, 17, 23, 0.85)",
    backdropFilter: "blur(8px)",
    padding: 22,
    borderRight: "1px solid rgba(255,255,255,0.06)",
    display: "flex",
    flexDirection: "column",
    gap: 30,
    boxShadow: "4px 0 20px rgba(0,0,0,0.25)",
  }}
>
  {/* HEADER / BRAND */}
  <div>
    <div
      style={{
        color: THEME.accent,
        fontSize: 22,
        fontWeight: 200,
        marginBottom: 5,
      }}
    >
      Ticket System
    </div>
    <div style={{ color: "#8b9bb5", fontSize: 13, opacity: 0.7 }}>
      Admin Panel
    </div>
  </div>

  {/* NAVIGATION */}
  <nav style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    {[
      { id: "raise", label:"Raise ticket" },
      { id: "dashboard", label: "Dashboard"},
      { id: "list", label:"All tickets" }, 
    ].map((item) => (
      <button
        key={item.id}
        onClick={() =>
          item.id === "create" ? openCreate() : setScreen(item.id)
        }
        style={{
          ...sideButton,
          ...(screen === item.id ? activeSideButton : {}),
        }}
      >
        <span style={{ fontSize: 18, marginRight: 10 }}>{item.icon}</span>
        {item.label}
      </button>
    ))}
  </nav>
</aside>


      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <header style={headerStyle}>
          {/* <div style={{ display: "flex", alignItems: "center", gap: 12 }}> */}
            {/* <div style={{ background: "rgba(255,255,255,0.04)", padding: "6px 8px", borderRadius: 6 }}>Menu</div> */}
            {/* <div style={{ fontWeight: 700 }}>Ticketing System</div> */}
          {/* </div> */}
        </header>

        <main style={{ flex: 1, overflow: "auto" }}>
          {error && <div style={{ padding: 12, color: "salmon" }}>Error: {error}</div>}

          {screen === "dashboard" && <DashboardPage />}
          {screen === "list" && <TicketsListPage
            tickets={tickets}
            setTickets={setTickets}
            setSelected={setSelected}   // pass outer state
            setScreen={setScreen}       // pass outer state
          />}
          {screen === "view" && <TicketViewPage />}
          {screen === "raise" &&
            <RaiseTicketForm
              form={form}
              handleFormChange={handleFormChange}
              submitForm={submitForm}
              isEditing={isEditing}
              setForm={setForm}
              emptyForm={emptyForm}
              setScreen={setScreen}
              setSelected={setSelected}
              cardStyle={cardStyle}
            />
          }
        </main>
      </div>

        <ConfirmPopup
        show={popup.show}
        message={popup.message}
        type={popup.type}
        onClose={() => setPopup({ ...popup, show: false })}
      />

    </div>
  );
}

export default React.memo(TicketUi);