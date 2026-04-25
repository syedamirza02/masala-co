import { useState, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────
// STYLES (injected once via useEffect)
// ─────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0f0f0e;
    --surface: #1a1a18;
    --surface2: #232320;
    --surface3: #2c2c28;
    --border: rgba(255,255,255,0.07);
    --border2: rgba(255,255,255,0.13);
    --text: #f0ede6;
    --text2: #9b9890;
    --text3: #5c5a55;
    --accent: #e8a84c;
    --green: #4caf7d;
    --red: #e85858;
    --blue: #5b9cf6;
    --purple: #a78bfa;
    --font-display: 'DM Serif Display', Georgia, serif;
    --font: 'DM Sans', system-ui, sans-serif;
    --radius: 10px;
    --radius-lg: 16px;
  }

  body {
    font-family: var(--font);
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.4; }
  }
  @keyframes toastIn {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .fade-up { animation: fadeUp 0.22s ease both; }

  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--surface3); border-radius: 3px; }
`;

// ─────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────
const INITIAL_ORDERS = [
  { id: "#1042", table: 3,  items: "Butter Chicken, Garlic Naan ×2, Mango Lassi", amount: 680,  time: "7:12 PM", status: "preparing" },
  { id: "#1041", table: 7,  items: "Paneer Tikka, Dal Makhani, Jeera Rice",        amount: 940,  time: "7:08 PM", status: "ready"     },
  { id: "#1040", table: 1,  items: "Biryani, Raita, Lassi",                         amount: 780,  time: "6:55 PM", status: "served"    },
  { id: "#1039", table: 5,  items: "Fish Curry, Roti ×3, Salad",                    amount: 860,  time: "6:50 PM", status: "served"    },
  { id: "#1038", table: 10, items: "Masala Dosa, Filter Coffee ×2",                 amount: 420,  time: "6:40 PM", status: "served"    },
  { id: "#1043", table: 2,  items: "Chicken Biryani ×2, Raita",                     amount: 760,  time: "7:18 PM", status: "pending"   },
  { id: "#1044", table: 8,  items: "Veg Thali ×3",                                  amount: 1050, time: "7:20 PM", status: "pending"   },
  { id: "#1045", table: 4,  items: "Prawn Masala, Appam ×2",                        amount: 920,  time: "7:22 PM", status: "preparing" },
  { id: "#1046", table: 11, items: "Tandoori Platter, Naan ×4, Ice Cream",          amount: 1380, time: "7:25 PM", status: "preparing" },
];

const INITIAL_TABLES = [
  { num: 1,  seats: 2, status: "available" },
  { num: 2,  seats: 4, status: "occupied",  guest: "Ms. Patel"         },
  { num: 3,  seats: 4, status: "occupied",  guest: "Mr. Sharma"        },
  { num: 4,  seats: 2, status: "occupied",  guest: "Table 4"           },
  { num: 5,  seats: 6, status: "available" },
  { num: 6,  seats: 4, status: "reserved",  guest: "Mehta Party, 8:30 PM" },
  { num: 7,  seats: 2, status: "occupied",  guest: "Table 7"           },
  { num: 8,  seats: 8, status: "occupied",  guest: "Group Booking"     },
  { num: 9,  seats: 4, status: "available" },
  { num: 10, seats: 2, status: "available" },
  { num: 11, seats: 6, status: "occupied",  guest: "Table 11"          },
  { num: 12, seats: 4, status: "reserved",  guest: "Singh Family, 9:00 PM" },
];

const ORDER_DETAILS = {
  3:  { items: [["Butter Chicken","₹380"],["Garlic Naan ×2","₹180"],["Mango Lassi","₹120"]], total: "₹680"  },
  7:  { items: [["Paneer Tikka","₹340"],["Dal Makhani","₹280"],["Jeera Rice","₹180"],["Papad ×2","₹60"],["Water","₹80"]], total: "₹940" },
  2:  { items: [["Chicken Biryani ×2","₹620"],["Raita","₹80"],["Gulab Jamun ×2","₹60"]], total: "₹760" },
  8:  { items: [["Veg Thali ×3","₹1050"]], total: "₹1050" },
  4:  { items: [["Prawn Masala","₹680"],["Appam ×2","₹180"],["Coconut Water ×2","₹120"]], total: "₹980"  },
  11: { items: [["Tandoori Mix Platter","₹780"],["Butter Naan ×4","₹280"],["Mint Chutney","₹40"],["Coke ×2","₹120"],["Ice Cream","₹160"]], total: "₹1380" },
};

const HOURLY_REVENUE = [
  { h: "12pm", v: 2200 }, { h: "1pm", v: 3100 }, { h: "2pm", v: 1800 },
  { h: "5pm",  v: 3800 }, { h: "6pm", v: 4500 }, { h: "7pm", v: 6200 }, { h: "8pm", v: 5100 },
];

const STATUS_NEXT  = { pending: "preparing", preparing: "ready", ready: "served" };
const STATUS_LABEL = { pending: "Pending", preparing: "Preparing", ready: "Ready", served: "Served" };
const ACTION_LABEL = { pending: "Start Prep", preparing: "Mark Ready", ready: "Mark Served", served: "—" };

const STATUS_COLORS = {
  pending:   { bg: "rgba(232,88,88,0.12)",   color: "#e85858" },
  preparing: { bg: "rgba(232,168,76,0.14)",  color: "#e8a84c" },
  ready:     { bg: "rgba(91,156,246,0.14)",  color: "#5b9cf6" },
  served:    { bg: "rgba(76,175,125,0.14)",  color: "#4caf7d" },
  occupied:  { bg: "rgba(232,88,88,0.12)",   color: "#e85858" },
  available: { bg: "rgba(76,175,125,0.14)",  color: "#4caf7d" },
  reserved:  { bg: "rgba(167,139,250,0.14)", color: "#a78bfa" },
};

// ─────────────────────────────────────────────
// SHARED UI COMPONENTS
// ─────────────────────────────────────────────

/** Pill badge for order/table status */
function Badge({ status }) {
  const s = STATUS_COLORS[status] || {};
  return (
    <span style={{
      fontSize: "0.7rem", fontWeight: 600, padding: "3px 9px",
      borderRadius: 20, whiteSpace: "nowrap", textTransform: "uppercase",
      letterSpacing: "0.05em", background: s.bg, color: s.color,
    }}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

/** Advance-status action button */
function ActionBtn({ status, onClick, style = {} }) {
  const done = status === "served";
  return (
    <button onClick={onClick} disabled={done} style={{
      padding: "5px 13px", borderRadius: 6, fontFamily: "var(--font)",
      fontSize: "0.78rem", fontWeight: 500, cursor: done ? "not-allowed" : "pointer",
      border: "1px solid var(--border2)", background: "transparent",
      color: done ? "var(--text3)" : "var(--text2)", transition: "all 0.15s",
      opacity: done ? 0.35 : 1, ...style,
    }}
      onMouseEnter={e => { if (!done) { e.target.style.borderColor = "var(--accent)"; e.target.style.color = "var(--accent)"; }}}
      onMouseLeave={e => { e.target.style.borderColor = "var(--border2)"; e.target.style.color = done ? "var(--text3)" : "var(--text2)"; }}
    >
      {ACTION_LABEL[status]}
    </button>
  );
}

/** Floating toast notification */
function Toast({ message }) {
  if (!message) return null;
  return (
    <div style={{
      position: "fixed", bottom: "2rem", right: "2rem",
      background: "var(--surface3)", border: "1px solid var(--border2)",
      borderRadius: "var(--radius)", padding: "11px 18px",
      fontSize: "0.875rem", fontWeight: 500, color: "var(--text)",
      zIndex: 9999, animation: "toastIn 0.2s ease both",
      boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
    }}>
      {message}
    </div>
  );
}

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────

function MetricCard({ label, value, sub, subType, accentColor }) {
  return (
    <div style={{
      background: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)", padding: "1.25rem 1.5rem",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 3,
        background: accentColor, borderRadius: "var(--radius-lg) var(--radius-lg) 0 0",
      }} />
      <div style={{ fontSize: "0.72rem", color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "0.5rem" }}>
        {label}
      </div>
      <div style={{ fontSize: "1.9rem", fontWeight: 600, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: "0.78rem", marginTop: "0.4rem", color: subType === "up" ? "var(--green)" : subType === "down" ? "var(--red)" : "var(--text2)" }}>
        {sub}
      </div>
    </div>
  );
}

function RevenueBar({ h, v, max }) {
  const pct = Math.round((v / max) * 100);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, fontSize: "0.875rem" }}>
      <span style={{ minWidth: 32, color: "var(--text2)" }}>{h}</span>
      <div style={{ flex: 1, height: 8, background: "var(--surface3)", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: "var(--accent)", borderRadius: 4, transition: "width 0.6s cubic-bezier(.4,0,.2,1)" }} />
      </div>
      <span style={{ minWidth: 52, textAlign: "right", fontWeight: 600 }}>₹{(v / 1000).toFixed(1)}k</span>
    </div>
  );
}

function Dashboard({ orders }) {
  const revenue      = orders.reduce((s, o) => s + o.amount, 0);
  const pendingCount = orders.filter(o => o.status === "pending" || o.status === "preparing").length;
  const activeCount  = INITIAL_TABLES.filter(t => t.status === "occupied").length;
  const recent       = [...orders].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 5);
  const maxRev       = Math.max(...HOURLY_REVENUE.map(r => r.v));

  return (
    <div className="fade-up">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 400, marginBottom: "0.2rem" }}>
        Good evening, Manager
      </h2>
      <p style={{ color: "var(--text2)", fontSize: "0.875rem", marginBottom: "1.75rem" }}>
        Real-time snapshot · Masala & Co · Friday dinner service
      </p>

      {/* Metric Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: "2rem" }}>
        <MetricCard label="Total Revenue"   value={`₹${revenue.toLocaleString("en-IN")}`} sub="↑ +18% vs yesterday" subType="up"   accentColor="var(--accent)" />
        <MetricCard label="Total Orders"    value={orders.length}                           sub="↑ 6 new in last hour" subType="up"   accentColor="var(--green)"  />
        <MetricCard label="Active Tables"   value={`${activeCount} / 12`}                  sub="Tables occupied"      subType=""     accentColor="var(--blue)"   />
        <MetricCard label="Pending Orders"  value={pendingCount}                            sub={pendingCount > 0 ? "Needs attention" : "All clear"} subType={pendingCount > 0 ? "down" : ""} accentColor="var(--red)" />
      </div>

      {/* Bottom grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        {/* Recent orders */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.25rem 1.5rem" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text2)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "1rem" }}>Recent Orders</div>
          {recent.map(o => (
            <div key={o.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: "0.875rem" }}>
              <span style={{ fontWeight: 600, color: "var(--accent)", minWidth: 50 }}>{o.id}</span>
              <div style={{ flex: 1 }}>
                <div>Table {o.table}</div>
                <div style={{ color: "var(--text2)", fontSize: "0.78rem", marginTop: 2 }}>{o.items.split(",")[0]}…</div>
              </div>
              <span style={{ fontWeight: 600, minWidth: 60, textAlign: "right" }}>₹{o.amount}</span>
              <Badge status={o.status} />
            </div>
          ))}
        </div>

        {/* Revenue bars */}
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.25rem 1.5rem" }}>
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--text2)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "1rem" }}>Hourly Revenue</div>
          {HOURLY_REVENUE.map(r => <RevenueBar key={r.h} {...r} max={maxRev} />)}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────

const FILTERS = ["all", "pending", "preparing", "ready", "served"];

function OrderRow({ order, onAdvance }) {
  return (
    <tr style={{ transition: "background 0.1s" }}
      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}
    >
      <td style={tdStyle}><strong style={{ color: "var(--accent)" }}>{order.id}</strong></td>
      <td style={tdStyle}>Table {order.table}</td>
      <td style={{ ...tdStyle, maxWidth: 220, color: "var(--text2)" }}>{order.items}</td>
      <td style={tdStyle}><strong>₹{order.amount}</strong></td>
      <td style={{ ...tdStyle, color: "var(--text3)" }}>{order.time}</td>
      <td style={tdStyle}><Badge status={order.status} /></td>
      <td style={tdStyle}><ActionBtn status={order.status} onClick={() => onAdvance(order.id)} /></td>
    </tr>
  );
}
const tdStyle = { padding: "14px 12px", borderBottom: "1px solid var(--border)", fontSize: "0.875rem", verticalAlign: "middle" };
const thStyle = { textAlign: "left", fontSize: "0.72rem", fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: "0.07em", padding: "10px 12px", borderBottom: "1px solid var(--border)" };

function Orders({ orders, onAdvance }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="fade-up">
      <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 400, marginBottom: "0.2rem" }}>Orders</h2>
      <p style={{ color: "var(--text2)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>Track and manage the full order lifecycle — from kitchen to table.</p>

      {/* Filter toolbar */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1.5rem", flexWrap: "wrap" }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "6px 14px", borderRadius: 20, fontFamily: "var(--font)", fontSize: "0.8rem", cursor: "pointer",
            border: `1px solid ${filter === f ? "var(--accent)" : "var(--border2)"}`,
            background: filter === f ? "var(--accent)" : "transparent",
            color: filter === f ? "#0f0f0e" : "var(--text2)", fontWeight: filter === f ? 600 : 400,
            transition: "all 0.15s", textTransform: "capitalize",
          }}>
            {f}
          </button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: "0.8rem", color: "var(--text3)" }}>
          {filtered.length} order{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {["Order ID","Table","Items","Amount","Time","Status","Action"].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <OrderRow key={o.id} order={o} onAdvance={onAdvance} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// TABLES
// ─────────────────────────────────────────────

/** SVG table icon illustrating seat count */
function TableIcon({ status, seats }) {
  const fillMap = { occupied: "rgba(232,88,88,0.2)", reserved: "rgba(167,139,250,0.2)", available: "rgba(76,175,125,0.15)" };
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" style={{ marginBottom: 10 }}>
      <rect x="4" y="16" width="36" height="14" rx="3" fill={fillMap[status] || fillMap.available} />
      <rect x="11" y="30" width="4" height="10" rx="2" fill="var(--surface3)" />
      <rect x="29" y="30" width="4" height="10" rx="2" fill="var(--surface3)" />
      {seats >= 2 && <><ellipse cx="8"  cy="16" rx="4" ry="5" fill="var(--surface3)" /><ellipse cx="36" cy="16" rx="4" ry="5" fill="var(--surface3)" /></>}
      {seats >= 4 && <><ellipse cx="16" cy="11" rx="4" ry="4" fill="var(--surface3)" /><ellipse cx="28" cy="11" rx="4" ry="4" fill="var(--surface3)" /></>}
      {seats >= 6 && <><ellipse cx="8"  cy="30" rx="4" ry="4" fill="var(--surface3)" /><ellipse cx="36" cy="30" rx="4" ry="4" fill="var(--surface3)" /></>}
    </svg>
  );
}

function TableCard({ table, isSelected, onClick }) {
  const borderMap = { occupied: "rgba(232,88,88,0.3)", reserved: "rgba(167,139,250,0.3)", available: "rgba(76,175,125,0.2)" };
  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--surface)",
        border: `1px solid ${isSelected ? "var(--accent)" : borderMap[table.status]}`,
        boxShadow: isSelected ? "0 0 0 1px var(--accent)" : "none",
        borderRadius: "var(--radius-lg)", padding: "1.25rem",
        cursor: "pointer", transition: "all 0.18s",
      }}
      onMouseEnter={e => { if (!isSelected) e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}
    >
      <TableIcon status={table.status} seats={table.seats} />
      <div style={{ fontFamily: "var(--font-display)", fontSize: "1.45rem", marginBottom: 4 }}>Table {table.num}</div>
      <div style={{ fontSize: "0.78rem", color: "var(--text3)", marginBottom: 8 }}>{table.seats} seats</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Badge status={table.status} />
        {table.guest && <span style={{ fontSize: "0.78rem", color: "var(--text2)" }}>{table.guest.split(",")[0]}</span>}
      </div>
    </div>
  );
}

function OrderDetailPanel({ tableNum, tables, orders, onAdvance }) {
  const table = tables.find(t => t.num === tableNum);
  if (!table) return null;

  if (table.status === "available") return (
    <div style={panelStyle}>
      <p style={{ color: "var(--text2)", fontSize: "0.875rem" }}>Table {tableNum} is currently available — no active order.</p>
    </div>
  );

  if (table.status === "reserved") return (
    <div style={panelStyle}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Table {tableNum} — Reserved</div>
      <p style={{ color: "var(--text2)", fontSize: "0.875rem" }}>Reserved for: <strong style={{ color: "var(--text)" }}>{table.guest}</strong></p>
    </div>
  );

  const od = ORDER_DETAILS[tableNum];
  const activeOrder = orders.find(o => o.table === tableNum && o.status !== "served");
  const anyOrder    = orders.find(o => o.table === tableNum);
  const status = activeOrder ? activeOrder.status : "served";

  if (!od) return (
    <div style={panelStyle}><p style={{ color: "var(--text2)" }}>No order details available.</p></div>
  );

  return (
    <div style={{ ...panelStyle, animation: "fadeUp 0.2s ease both" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>Table {tableNum} — {table.guest?.split(",")[0]}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--text3)", marginTop: 4 }}>Order {anyOrder?.id}</div>
        </div>
        <Badge status={status} />
      </div>
      <ul style={{ listStyle: "none" }}>
        {od.items.map(([name, price], i) => (
          <li key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: "0.875rem" }}>
            <span>{name}</span>
            <span style={{ color: "var(--accent)", fontWeight: 600 }}>{price}</span>
          </li>
        ))}
      </ul>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem", paddingTop: "1rem", borderTop: "1px solid var(--border2)", fontWeight: 600 }}>
        <span>Total</span>
        <span style={{ color: "var(--accent)" }}>{od.total}</span>
      </div>
      {activeOrder && status !== "served" && (
        <div style={{ marginTop: "1rem" }}>
          <ActionBtn status={status} onClick={() => onAdvance(activeOrder.id)} style={{ padding: "8px 20px", fontSize: "0.875rem" }} />
        </div>
      )}
    </div>
  );
}
const panelStyle = {
  background: "var(--surface)", border: "1px solid var(--border)",
  borderRadius: "var(--radius-lg)", padding: "1.5rem", marginTop: "0.5rem",
};

function Tables({ orders, tables, onAdvance }) {
  const [selected, setSelected] = useState(null);
  const toggle = (num) => setSelected(prev => prev === num ? null : num);

  return (
    <div className="fade-up">
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.6rem", fontWeight: 400, marginBottom: "0.2rem" }}>Tables</h2>
          <p style={{ color: "var(--text2)", fontSize: "0.875rem" }}>Click a table to view its current order.</p>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {[["var(--green)","Available"],["var(--red)","Occupied"],["var(--purple)","Reserved"]].map(([color, label]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", color: "var(--text2)" }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: "1rem" }}>
        {tables.map(t => (
          <TableCard key={t.num} table={t} isSelected={selected === t.num} onClick={() => toggle(t.num)} />
        ))}
      </div>

      {/* Detail panel */}
      {selected && (
        <OrderDetailPanel tableNum={selected} tables={tables} orders={orders} onAdvance={onAdvance} />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────

function Navbar({ activeTab, setTab }) {
  const tabs = ["Dashboard", "Orders", "Tables"];
  return (
    <nav style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 2rem", height: 60, background: "var(--surface)",
      borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 100,
    }}>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", color: "var(--accent)" }}>
        Masala & Co <span style={{ fontFamily: "var(--font)", fontSize: "0.78rem", color: "var(--text2)", fontWeight: 400, marginLeft: 8 }}>Restaurant Manager</span>
      </div>
      <div style={{ display: "flex", gap: 4 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "6px 16px", borderRadius: 6, border: "none", fontFamily: "var(--font)",
            fontSize: "0.875rem", fontWeight: 500, cursor: "pointer", transition: "all 0.15s",
            background: activeTab === t ? "var(--accent)" : "transparent",
            color: activeTab === t ? "#0f0f0e" : "var(--text2)",
          }}>
            {t}
          </button>
        ))}
      </div>
      <div style={{ fontSize: "0.78rem", color: "var(--text3)" }}>
        <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: "var(--green)", marginRight: 6, animation: "pulse 2s infinite" }} />
        Live · Masala & Co
      </div>
    </nav>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────

export default function App() {
  const [tab, setTab]       = useState("Dashboard");
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [tables, setTables] = useState(INITIAL_TABLES);
  const [toast, setToast]   = useState("");

  // Inject global CSS once
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  /** Advance an order by its ID; if served, free the table */
  const handleAdvance = useCallback((orderId) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      const next = STATUS_NEXT[o.status];
      if (!next) return o;
      if (next === "served") {
        setTables(tabs => tabs.map(t => t.num === o.table ? { ...t, status: "available", guest: undefined } : t));
      }
      setToast(`Order ${o.id} → ${STATUS_LABEL[next]}`);
      return { ...o, status: next };
    }));
  }, []);

  const pageStyle = {
    padding: "2rem", maxWidth: 1280, margin: "0 auto", width: "100%",
  };

  return (
    <>
      <Navbar activeTab={tab} setTab={setTab} />
      <main style={pageStyle}>
        {tab === "Dashboard" && <Dashboard orders={orders} />}
        {tab === "Orders"    && <Orders    orders={orders} onAdvance={handleAdvance} />}
        {tab === "Tables"    && <Tables    orders={orders} tables={tables} onAdvance={handleAdvance} />}
      </main>
      <Toast message={toast} />
    </>
  );
}
