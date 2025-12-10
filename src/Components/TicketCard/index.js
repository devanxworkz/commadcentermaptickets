// // src/App.js
// import React, { useState, useEffect, useMemo, createContext, useContext } from "react";
// import {
//   BrowserRouter as Router,
//   Routes,
//   Route,
//   Link,
//   useNavigate,
//   useParams,
// } from "react-router-dom";
// import axios from "axios";

// /*
//  Single-file MNC-style Ticket UI (Black + Orange theme)
//  All API calls target: http://localhost:8084/api/tickets
// */

// // --------- Config ----------
// const API_BASE = "http://localhost:8084/api/tickets";
// const THEME = {
//   background: "#0D0D0D",
//   card: "#121212",
//   accent: "#FF7A00",
//   textLight: "#FFFFFF",
//   muted: "#9CA3AF",
// };

// // --------- Helper: convert file to blob append to FormData safely (backend expects multipart/form-data)
// async function appendFormDataForTicket(formData, payload) {
//   // payload keys could be: vinnumber, username, phonenum, issuedescription, priority, image, techteamtouser, techteamtomember, status
//   for (const key of Object.keys(payload)) {
//     const val = payload[key];
//     if (val === undefined || val === null) continue;
//     if (key === "image" && val instanceof File) {
//       formData.append("image", val);
//     } else {
//       formData.append(key, String(val));
//     }
//   }
//   return formData;
// }

// // --------- Tickets Context (in-memory + optional sync with API)
// const TicketsContext = createContext(null);
// function TicketsProvider({ children }) {
//   const [tickets, setTickets] = useState([]);
//   const [loading, setLoading] = useState(false);

//   // Load tickets from API
//   async function loadTickets() {
//     setLoading(true);
//     try {
//       const res = await axios.get(API_BASE);
//       // If API returns object or array, handle it
//       setTickets(Array.isArray(res.data) ? res.data : []);
//     } catch (err) {
//       console.error("Failed to load tickets:", err.message || err);
//       // fallback to empty array
//       setTickets([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadTickets();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // CREATE (multipart/form-data)
//   async function createTicket(payload) {
//     try {
//       const fd = new FormData();
//       await appendFormDataForTicket(fd, payload);
//       const res = await axios.post(`${API_BASE}/create`, fd, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       // Assume backend returns created ticket
//       const created = res.data;
//       setTickets((t) => [created, ...t]);
//       return created;
//     } catch (err) {
//       console.error("Create ticket error:", err);
//       throw err;
//     }
//   }

//   // UPDATE (multipart/form-data)
//   async function updateTicket(id, payload) {
//     try {
//       const fd = new FormData();
//       await appendFormDataForTicket(fd, payload);
//       const res = await axios.put(`${API_BASE}/${id}`, fd, {
//         headers: { "Content-Type": "multipart/form-data" },
//       });
//       const updated = res.data;
//       setTickets((t) => t.map((tk) => (tk.id === updated.id ? updated : tk)));
//       return updated;
//     } catch (err) {
//       console.error("Update ticket error:", err);
//       throw err;
//     }
//   }

//   // DELETE
//   async function deleteTicket(id) {
//     try {
//       await axios.delete(`${API_BASE}/${id}`);
//       setTickets((t) => t.filter((tk) => tk.id !== id));
//       return true;
//     } catch (err) {
//       console.error("Delete ticket error:", err);
//       throw err;
//     }
//   }

//   // get one by id (local if present else fetch)
//   async function getTicketById(id) {
//     const local = tickets.find((t) => String(t.id) === String(id));
//     if (local) return local;
//     try {
//       const res = await axios.get(`${API_BASE}/${id}`);
//       return res.data;
//     } catch (err) {
//       console.error("Get by id error:", err);
//       return null;
//     }
//   }

//   // add comment locally (frontend-only patch)
//   function addCommentLocal(id, comment) {
//     setTickets((t) => t.map((tk) => (tk.id === id ? { ...tk, comments: [...(tk.comments || []), comment] } : tk)));
//   }

//   const value = {
//     tickets,
//     loading,
//     loadTickets,
//     createTicket,
//     updateTicket,
//     deleteTicket,
//     getTicketById,
//     addCommentLocal,
//   };

//   return <TicketsContext.Provider value={value}>{children}</TicketsContext.Provider>;
// }
// function useTickets() {
//   const ctx = useContext(TicketsContext);
//   if (!ctx) throw new Error("useTickets must be used inside TicketsProvider");
//   return ctx;
// }

// // --------- Layout components (single-file, themed styles inline)
// function Sidebar() {
//   return (
//     <aside
//       style={{
//         width: 260,
//         background: THEME.card,
//         borderRight: `1px solid rgba(255,122,0,0.08)`,
//         minHeight: "100vh",
//         padding: 20,
//         color: THEME.textLight,
//       }}
//     >
//       <div style={{ marginBottom: 18 }}>
//         <h1 style={{ fontSize: 20, color: THEME.accent, margin: 0, fontWeight: 700 }}>⚡ HelpDesk</h1>
//         <p style={{ margin: "6px 0 0 0", color: THEME.muted, fontSize: 13 }}>Enterprise Ticket System</p>
//       </div>

//       <nav style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 8 }}>
//         <NavItem to="/" label="Dashboard" />
//         <NavItem to="/tickets" label="All Tickets" />
//         <NavItem to="/tickets/mine" label="My Tickets" />
//         <NavItem to="/raise" label="Raise Ticket" />
//         <div style={{ borderTop: "1px solid rgba(255,122,0,0.06)", paddingTop: 12, marginTop: 12 }}>
//           <NavItem to="/settings" label="Settings" />
//         </div>
//       </nav>
//     </aside>
//   );
// }
// function NavItem({ to, label }) {
//   return (
//     <Link to={to} style={{ color: THEME.textLight, textDecoration: "none", padding: "8px 10px", borderRadius: 6 }}>
//       {label}
//     </Link>
//   );
// }
// function Header() {
//   return (
//     <header
//       style={{
//         background: THEME.card,
//         borderBottom: `1px solid rgba(255,122,0,0.06)`,
//         padding: "12px 18px",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "space-between",
//         color: THEME.textLight,
//       }}
//     >
//       <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
//         <button style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.04)", color: THEME.muted, padding: "6px 8px", borderRadius: 6 }}>
//           Menu
//         </button>
//         <h2 style={{ margin: 0, fontSize: 16 }}>Ticketing System</h2>
//       </div>

//       <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
//         <div style={{ fontSize: 13, color: THEME.muted }}>hanuman@example.com</div>
//         <div style={{ width: 36, height: 36, borderRadius: 18, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
//           H
//         </div>
//       </div>
//     </header>
//   );
// }

// // --------- Small UI pieces
// function MetricCard({ title, value }) {
//   return (
//     <div style={{ background: THEME.card, padding: 14, borderRadius: 10, border: "1px solid rgba(255,122,0,0.04)" }}>
//       <div style={{ fontSize: 12, color: THEME.muted }}>{title}</div>
//       <div style={{ fontSize: 20, fontWeight: 700, marginTop: 6 }}>{value}</div>
//     </div>
//   );
// }
// function PlaceholderChart() {
//   return (
//     <div style={{ width: "100%", height: 160, display: "flex", alignItems: "center", justifyContent: "center", color: THEME.muted, borderRadius: 10, border: "1px solid rgba(255,122,0,0.04)" }}>
//       Chart placeholder
//     </div>
//   );
// }
// function StatusBadge({ status }) {
//   const map = {
//     Open: { bg: "#FFF7ED", color: "#92400E" },
//     "In Progress": { bg: "#EEF2FF", color: "#3730A3" },
//     Closed: { bg: "#ECFDF5", color: "#065F46" },
//   };
//   const s = map[status] || { bg: "#F3F4F6", color: "#374151" };
//   return <span style={{ background: s.bg, color: s.color, padding: "4px 8px", borderRadius: 6, fontSize: 12 }}>{status}</span>;
// }
// function PriorityBadge({ priority }) {
//   const map = {
//     High: { bg: "#FFF1F0", color: "#7F1D1D" },
//     Medium: { bg: "#FFF7ED", color: "#92400E" },
//     Low: { bg: "#ECFDF5", color: "#065F46" },
//   };
//   const p = map[priority] || { bg: "#F3F4F6", color: "#374151" };
//   return <span style={{ background: p.bg, color: p.color, padding: "4px 8px", borderRadius: 6, fontSize: 12 }}>{priority}</span>;
// }

// // --------- Pages (Dashboard, Tickets List, Raise, Details, Settings)
// function Dashboard() {
//   const { tickets } = useTickets();
//   const totals = useMemo(() => {
//     const total = tickets.length;
//     const open = tickets.filter((t) => t.status === "Open").length;
//     const inProgress = tickets.filter((t) => t.status === "In Progress").length;
//     const closed = tickets.filter((t) => t.status === "Closed").length;
//     const high = tickets.filter((t) => t.priority === "High").length;
//     return { total, open, inProgress, closed, high };
//   }, [tickets]);

//   return (
//     <div style={{ padding: 18 }}>
//       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
//         <h3 style={{ margin: 0, color: THEME.textLight }}>Dashboard</h3>
//       </div>

//       <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 18 }}>
//         <MetricCard title="Total" value={totals.total} />
//         <MetricCard title="Open" value={totals.open} />
//         <MetricCard title="In Progress" value={totals.inProgress} />
//         <MetricCard title="Closed" value={totals.closed} />
//       </div>

//       <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
//         <div style={{ background: THEME.card, padding: 14, borderRadius: 10 }}>
//           <h4 style={{ marginTop: 0, color: THEME.textLight }}>Ticket Trend (last 7 days)</h4>
//           <PlaceholderChart />
//         </div>

//         <div style={{ background: THEME.card, padding: 14, borderRadius: 10 }}>
//           <h4 style={{ marginTop: 0, color: THEME.textLight }}>SLA Risk</h4>
//           <div style={{ marginTop: 8 }}>
//             <div style={{ color: THEME.muted, fontSize: 13 }}>High priority tickets</div>
//             <div style={{ fontSize: 24, fontWeight: 700, color: "#FF6A00", marginTop: 8 }}>{totals.high}</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// function TicketsList({ mineOnly = false }) {
//   const { tickets, loading, loadTickets } = useTickets();
//   const list = mineOnly ? tickets.filter((t) => t.assignedTo === "Ravi") : tickets;

//   return (
//     <div style={{ padding: 18 }}>
//       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
//         <h3 style={{ margin: 0, color: THEME.textLight }}>{mineOnly ? "My Tickets" : "All Tickets"}</h3>
//         <Link to="/raise" style={{ background: THEME.accent, color: THEME.textLight, padding: "8px 12px", borderRadius: 8, textDecoration: "none" }}>
//           Raise Ticket
//         </Link>
//       </div>

//       <div style={{ background: THEME.card, borderRadius: 10, padding: 12, border: "1px solid rgba(255,122,0,0.04)" }}>
//         <div style={{ overflowX: "auto" }}>
//           <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
//             <thead>
//               <tr style={{ color: THEME.muted, textAlign: "left", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
//                 <th style={{ padding: 12, width: 120 }}>ID</th>
//                 <th style={{ padding: 12 }}>Subject</th>
//                 <th style={{ padding: 12, width: 140 }}>Status</th>
//                 <th style={{ padding: 12, width: 120 }}>Priority</th>
//                 <th style={{ padding: 12, width: 160 }}>Assigned</th>
//                 <th style={{ padding: 12, width: 160 }}>SLA Left</th>
//                 <th style={{ padding: 12, width: 160 }}>Actions</th>
//               </tr>
//             </thead>
//             <tbody>
//               {loading ? (
//                 <tr><td colSpan={7} style={{ padding: 18, color: THEME.muted }}>Loading tickets...</td></tr>
//               ) : list.length === 0 ? (
//                 <tr><td colSpan={7} style={{ padding: 18, color: THEME.muted }}>No tickets found.</td></tr>
//               ) : (
//                 list.map((t) => (
//                   <tr key={t.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.02)" }}>
//                     <td style={{ padding: 12 }}>{t.id}</td>
//                     <td style={{ padding: 12, maxWidth: 320, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.subject}</td>
//                     <td style={{ padding: 12 }}><StatusBadge status={t.status} /></td>
//                     <td style={{ padding: 12 }}><PriorityBadge priority={t.priority} /></td>
//                     <td style={{ padding: 12 }}>{t.assignedTo || "-"}</td>
//                     <td style={{ padding: 12 }}>{t.slaDue ? `${Math.max(0, Math.floor((new Date(t.slaDue) - new Date()) / (1000*60*60)))}h` : "-"}</td>
//                     <td style={{ padding: 12 }}>
//                       <div style={{ display: "flex", gap: 8 }}>
//                         <Link to={`/ticket/${t.id}`} style={{ padding: "6px 8px", background: "rgba(255,255,255,0.03)", borderRadius: 6, color: THEME.textLight, textDecoration: "none" }}>View</Link>
//                         {/* Delete and Assign could be added here */}
//                       </div>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       <div style={{ marginTop: 12 }}>
//         <button onClick={loadTickets} style={{ background: "transparent", border: "1px solid rgba(255,122,0,0.12)", padding: "8px 12px", borderRadius: 8, color: THEME.textLight }}>Refresh</button>
//       </div>
//     </div>
//   );
// }

// function TicketDetailsPage() {
//   const { id } = useParams();
//   const { getTicketById, updateTicket, addCommentLocal, deleteTicket } = useTickets();
//   const [ticket, setTicket] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [note, setNote] = useState("");
//   const [editMode, setEditMode] = useState(false);
//   const [form, setForm] = useState({}); // for edit
//   const navigate = useNavigate();

//   useEffect(() => {
//     let mounted = true;
//     (async () => {
//       setLoading(true);
//       const t = await getTicketById(id);
//       if (mounted) {
//         setTicket(t);
//         setForm({
//           vinnumber: t?.vinnumber || "",
//           username: t?.username || "",
//           phonenum: t?.phonenum || "",
//           issuedescription: t?.issuedescription || "",
//           priority: t?.priority || "Low",
//           techteamtouser: t?.techteamtouser || "",
//           techteamtomember: t?.techteamtomember || "",
//           status: t?.status || "Open",
//           image: null,
//         });
//         setLoading(false);
//       }
//     })();
//     return () => (mounted = false);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [id]);

//   if (loading) return <div style={{ padding: 18, color: THEME.muted }}>Loading ticket...</div>;
//   if (!ticket) return <div style={{ padding: 18, color: THEME.muted }}>Ticket not found.</div>;

//   async function handleSaveEdit(e) {
//     e.preventDefault();
//     try {
//       const payload = { ...form }; // may include image File
//       const updated = await updateTicket(id, payload);
//       setTicket(updated);
//       setEditMode(false);
//       alert("Ticket updated.");
//     } catch (err) {
//       alert("Failed to update ticket: " + (err.message || err));
//     }
//   }

//   async function handleDelete() {
//     if (!window.confirm("Delete this ticket?")) return;
//     try {
//       await deleteTicket(id);
//       alert("Deleted");
//       navigate("/tickets");
//     } catch (err) {
//       alert("Delete failed: " + (err.message || err));
//     }
//   }

//   function handleFormChange(e) {
//     const { name, value, files } = e.target;
//     setForm((p) => ({ ...p, [name]: files ? files[0] : value }));
//   }

//   function handleAddComment() {
//     if (!note.trim()) return;
//     const comment = { by: "You", text: note.trim(), time: new Date().toISOString() };
//     addCommentLocal(ticket.id, comment);
//     setNote("");
//     setTicket((t) => ({ ...t, comments: [...(t.comments || []), comment] }));
//   }

//   return (
//     <div style={{ padding: 18 }}>
//       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
//         <div>
//           <h3 style={{ margin: 0, color: THEME.textLight }}>{ticket.subject || `Ticket #${ticket.id}`}</h3>
//           <div style={{ fontSize: 13, color: THEME.muted }}>{ticket.id} • {ticket.category || "-"} • Created: {ticket.ticketraisedtime ? new Date(ticket.ticketraisedtime).toLocaleString() : (ticket.createdAt ? new Date(ticket.createdAt).toLocaleString() : "-")}</div>
//         </div>

//         <div style={{ display: "flex", gap: 8 }}>
//           <select name="status" value={form.status} onChange={handleFormChange} style={{ padding: "8px 10px", borderRadius: 8 }}>
//             <option>Open</option>
//             <option>In Progress</option>
//             <option>Closed</option>
//           </select>
//           <button onClick={() => navigate(-1)} style={{ padding: "8px 10px", borderRadius: 8, background: "transparent", color: THEME.textLight }}>Back</button>
//           <button onClick={handleDelete} style={{ padding: "8px 10px", borderRadius: 8, background: "rgba(255,0,0,0.08)", color: "#FF6A6A" }}>Delete</button>
//         </div>
//       </div>

//       <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12 }}>
//         <div style={{ background: THEME.card, padding: 14, borderRadius: 10 }}>
//           {!editMode ? (
//             <>
//               <h4 style={{ marginTop: 0, color: THEME.textLight }}>Description</h4>
//               <div style={{ color: THEME.muted, marginBottom: 12, whiteSpace: "pre-wrap" }}>{ticket.issuedescription || ticket.description}</div>

//               <h4 style={{ color: THEME.textLight }}>Activity</h4>
//               <div style={{ display: "grid", gap: 8 }}>
//                 {(ticket.comments || []).map((c, i) => (
//                   <div key={i} style={{ background: "#0f1724", padding: 10, borderRadius: 8 }}>
//                     <div style={{ fontSize: 13, color: THEME.textLight, fontWeight: 700 }}>{c.by} <span style={{ color: THEME.muted, fontWeight: 400, fontSize: 12 }}>• {new Date(c.time).toLocaleString()}</span></div>
//                     <div style={{ color: THEME.muted }}>{c.text}</div>
//                   </div>
//                 ))}
//               </div>

//               <div style={{ marginTop: 12 }}>
//                 <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add internal note or comment" style={{ width: "100%", minHeight: 80, padding: 10, borderRadius: 8, background: "#0b1220", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />
//                 <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
//                   <button onClick={handleAddComment} style={{ background: THEME.accent, color: THEME.textLight, padding: "8px 12px", borderRadius: 8 }}>Add Comment</button>
//                   <button onClick={() => setNote("")} style={{ padding: "8px 12px", borderRadius: 8, background: "transparent", color: THEME.textLight }}>Cancel</button>
//                 </div>
//               </div>

//               <div style={{ marginTop: 12 }}>
//                 <button onClick={() => setEditMode(true)} style={{ padding: "8px 12px", borderRadius: 8, background: "transparent", color: THEME.accent, border: "1px solid rgba(255,122,0,0.12)" }}>Edit Ticket</button>
//               </div>
//             </>
//           ) : (
//             <form onSubmit={handleSaveEdit}>
//               <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
//                 <input name="vinnumber" value={form.vinnumber} onChange={handleFormChange} placeholder="VIN Number" style={{ padding: 8, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />
//                 <input name="username" value={form.username} onChange={handleFormChange} placeholder="User Name" style={{ padding: 8, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />
//                 <input name="phonenum" value={form.phonenum} onChange={handleFormChange} placeholder="Phone" style={{ padding: 8, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />
//                 <select name="priority" value={form.priority} onChange={handleFormChange} style={{ padding: 8, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }}>
//                   <option>Low</option>
//                   <option>Medium</option>
//                   <option>High</option>
//                   <option>Critical</option>
//                 </select>
//                 <input name="techteamtouser" value={form.techteamtouser} onChange={handleFormChange} placeholder="Tech Team → User" style={{ padding: 8, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />
//                 <input name="techteamtomember" value={form.techteamtomember} onChange={handleFormChange} placeholder="Tech Team → Member" style={{ padding: 8, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />
//               </div>

//               <textarea name="issuedescription" value={form.issuedescription} onChange={handleFormChange} placeholder="Description" style={{ width: "100%", minHeight: 120, padding: 10, marginTop: 8, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//               <div style={{ marginTop: 10 }}>
//                 <input type="file" name="image" onChange={handleFormChange} />
//               </div>

//               <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
//                 <button type="submit" style={{ background: THEME.accent, color: THEME.textLight, padding: "8px 12px", borderRadius: 8 }}>Save</button>
//                 <button onClick={() => setEditMode(false)} type="button" style={{ background: "transparent", color: THEME.textLight, padding: "8px 12px", borderRadius: 8 }}>Cancel</button>
//               </div>
//             </form>
//           )}
//         </div>

//         <div style={{ background: THEME.card, padding: 14, borderRadius: 10 }}>
//           <h4 style={{ marginTop: 0, color: THEME.textLight }}>Ticket Info</h4>
//           <div style={{ color: THEME.muted, fontSize: 13, marginBottom: 6 }}>Customer</div>
//           <div style={{ marginBottom: 12 }}>{ticket.username || "-"}</div>

//           <div style={{ color: THEME.muted, fontSize: 13, marginBottom: 6 }}>Assigned To</div>
//           <div style={{ marginBottom: 12 }}>{ticket.assignedTo || "-"}</div>

//           <div style={{ color: THEME.muted, fontSize: 13, marginBottom: 6 }}>SLA Left</div>
//           <div style={{ marginBottom: 12 }}>{ticket.ticketmodifiedtime || ticket.ticketraisedtime ? (ticket.ticketmodifiedtime ? new Date(ticket.ticketmodifiedtime).toLocaleString() : new Date(ticket.ticketraisedtime).toLocaleString()) : "-"}</div>

//           <div style={{ color: THEME.muted, fontSize: 13, marginBottom: 6 }}>Priority</div>
//           <div style={{ marginBottom: 12 }}><PriorityBadge priority={ticket.priority} /></div>

//           {ticket.image && (
//             <img src={`data:image/jpeg;base64,${ticket.image}`} alt="ticket" style={{ width: "100%", marginTop: 8, borderRadius: 8 }} />
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// function RaiseTicketPage() {
//   const { createTicket } = useTickets();
//   const [subject, setSubject] = useState("");
//   const [description, setDescription] = useState("");
//   const [category, setCategory] = useState("Software");
//   const [priority, setPriority] = useState("Medium");
//   const [customer, setCustomer] = useState("");
//   const [vinnumber, setVinNumber] = useState("");
//   const [phonenum, setPhoneNum] = useState("");
//   const [techteamtouser, setTechTeamToUser] = useState("");
//   const [techteamtomember, setTechTeamToMember] = useState("");
//   const [imageFile, setImageFile] = useState(null);
//   const navigate = useNavigate();

//   async function submit(e) {
//     e.preventDefault();
//     if (!subject.trim() || !description.trim() || !customer.trim()) {
//       alert("Please fill subject, description and customer");
//       return;
//     }

//     try {
//       const payload = {
//         vinnumber,
//         username: customer,
//         phonenum,
//         issuedescription: description,
//         priority,
//         techteamtouser,
//         techteamtomember,
//         image: imageFile,
//       };
//       const created = await createTicket(payload);
//       // navigate to ticket detail if id exists
//       const id = created?.id || created?.ticketId || created?.id;
//       if (id) navigate(`/ticket/${id}`);
//       else navigate("/tickets");
//     } catch (err) {
//       alert("Failed to create ticket: " + (err.message || err));
//     }
//   }

//   return (
//     <div style={{ padding: 18 }}>
//       <h3 style={{ color: THEME.textLight }}>Raise Ticket</h3>

//       <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, marginTop: 12 }}>
//         <div style={{ background: THEME.card, padding: 14, borderRadius: 10 }}>
//           <label style={{ display: "block", marginBottom: 6, color: THEME.muted }}>Subject *</label>
//           <input value={subject} onChange={(e) => setSubject(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>Description *</label>
//           <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>Attachments (optional)</label>
//           <input type="file" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
//         </div>

//         <div style={{ background: THEME.card, padding: 14, borderRadius: 10 }}>
//           <label style={{ display: "block", marginBottom: 6, color: THEME.muted }}>Customer Name *</label>
//           <input value={customer} onChange={(e) => setCustomer(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>VIN Number</label>
//           <input value={vinnumber} onChange={(e) => setVinNumber(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>Phone Number</label>
//           <input value={phonenum} onChange={(e) => setPhoneNum(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>Category</label>
//           <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }}>
//             <option>Software</option>
//             <option>Hardware</option>
//             <option>Network</option>
//             <option>Access</option>
//             <option>Billing</option>
//           </select>

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>Priority</label>
//           <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }}>
//             <option>Low</option>
//             <option>Medium</option>
//             <option>High</option>
//             <option>Critical</option>
//           </select>

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>Tech Team → User</label>
//           <input value={techteamtouser} onChange={(e) => setTechTeamToUser(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//           <label style={{ display: "block", marginTop: 10, marginBottom: 6, color: THEME.muted }}>Tech Team → Member</label>
//           <input value={techteamtomember} onChange={(e) => setTechTeamToMember(e.target.value)} style={{ width: "100%", padding: 10, borderRadius: 8, background: "#071018", color: THEME.textLight, border: "1px solid rgba(255,255,255,0.04)" }} />

//           <div style={{ marginTop: 12 }}>
//             <button type="submit" style={{ width: "100%", padding: "10px 12px", borderRadius: 8, background: THEME.accent, color: THEME.textLight }}>Create Ticket</button>
//           </div>
//         </div>
//       </form>
//     </div>
//   );
// }

// function SettingsPage() {
//   return (
//     <div style={{ padding: 18 }}>
//       <h3 style={{ marginTop: 0, color: THEME.textLight }}>Settings</h3>
//       <div style={{ background: THEME.card, padding: 14, borderRadius: 10 }}>
//         <p style={{ color: THEME.muted }}>SLA, priorities, users and categories configuration will be here. Use this page to manage the system.</p>
//       </div>
//     </div>
//   );
// }

// // --------- App Root
// export default function App() {
//   return (
//     <Router>
//       <TicketsProvider>
//         <div style={{ display: "flex", minHeight: "100vh", background: THEME.background, color: THEME.textLight }}>
//           <Sidebar />
//           <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
//             <Header />
//             <main style={{ flex: 1, overflow: "auto" }}>
//               <Routes>
//                 <Route path="/" element={<Dashboard />} />
//                 <Route path="/tickets" element={<TicketsList />} />
//                 <Route path="/tickets/mine" element={<TicketsList mineOnly />} />
//                 <Route path="/ticket/:id" element={<TicketDetailsPage />} />
//                 <Route path="/raise" element={<RaiseTicketPage />} />
//                 <Route path="/settings" element={<SettingsPage />} />
//                 <Route path="*" element={<div style={{ padding: 18 }}>Not found</div>} />
//               </Routes>
//             </main>
//           </div>
//         </div>
//       </TicketsProvider>
//     </Router>
//   );
// }
