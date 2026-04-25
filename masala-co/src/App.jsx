import { useState, useEffect, useCallback, useRef } from "react";

// ─────────────────────────────────────────────
// GLOBAL CSS
// ─────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0c0c0b;
    --surface: #161614;
    --surface2: #1e1e1b;
    --surface3: #272724;
    --surface4: #313130;
    --border: rgba(255,255,255,0.06);
    --border2: rgba(255,255,255,0.11);
    --border3: rgba(255,255,255,0.18);
    --text: #ede8df;
    --text2: #8a8680;
    --text3: #4a4845;
    --accent: #d4943a;
    --accent2: #e8b46a;
    --accent-dim: rgba(212,148,58,0.12);
    --green: #4a9e72;
    --green-dim: rgba(74,158,114,0.12);
    --red: #c9524f;
    --red-dim: rgba(201,82,79,0.12);
    --blue: #4f85d4;
    --blue-dim: rgba(79,133,212,0.12);
    --purple: #8f76d6;
    --purple-dim: rgba(143,118,214,0.12);
    --font-display: 'Cormorant Garamond', Georgia, serif;
    --font: 'DM Sans', system-ui, sans-serif;
    --radius: 8px;
    --radius-lg: 14px;
    --radius-xl: 20px;
  }

  body { font-family: var(--font); background: var(--bg); color: var(--text); min-height: 100vh; }

  @keyframes fadeUp   { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes pulse    { 0%,100%{opacity:1} 50%{opacity:0.35} }
  @keyframes toastIn  { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes shimmer  { 0%{background-position:200% center} 100%{background-position:-200% center} }
  @keyframes spin     { to{transform:rotate(360deg)} }
  @keyframes modalIn  { from{opacity:0;transform:scale(0.96) translateY(8px)} to{opacity:1;transform:scale(1) translateY(0)} }
  @keyframes overlayIn{ from{opacity:0} to{opacity:1} }

  .fade-up  { animation: fadeUp  0.24s ease both; }
  .fade-in  { animation: fadeIn  0.18s ease both; }

  input, select, textarea {
    font-family: var(--font);
    background: var(--surface2);
    border: 1px solid var(--border2);
    color: var(--text);
    border-radius: var(--radius);
    padding: 10px 14px;
    font-size: 0.875rem;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    width: 100%;
  }
  input:focus, select:focus, textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-dim);
  }
  input::placeholder { color: var(--text3); }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--surface3); border-radius: 4px; }

  button { font-family: var(--font); }

  select option { background: var(--surface2); }
`;

// ─────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────
const USERS = [
  { id: 1, name: "Arjun Mehta",   role: "manager", pin: "1234", avatar: "AM" },
  { id: 2, name: "Priya Sharma",  role: "staff",   pin: "2222", avatar: "PS" },
  { id: 3, name: "Rahul Das",     role: "staff",   pin: "3333", avatar: "RD" },
  { id: 4, name: "Sneha Kapoor",  role: "staff",   pin: "4444", avatar: "SK" },
];

const MENU = [
  { id: 1, cat: "Starters",   name: "Paneer Tikka",        price: 340 },
  { id: 2, cat: "Starters",   name: "Chicken 65",          price: 320 },
  { id: 3, cat: "Starters",   name: "Veg Spring Rolls",    price: 220 },
  { id: 4, cat: "Starters",   name: "Prawn Koliwada",      price: 420 },
  { id: 5, cat: "Mains",      name: "Butter Chicken",      price: 380 },
  { id: 6, cat: "Mains",      name: "Dal Makhani",         price: 280 },
  { id: 7, cat: "Mains",      name: "Prawn Masala",        price: 680 },
  { id: 8, cat: "Mains",      name: "Fish Curry",          price: 520 },
  { id: 9, cat: "Mains",      name: "Veg Thali",           price: 350 },
  { id:10, cat: "Mains",      name: "Chicken Biryani",     price: 310 },
  { id:11, cat: "Breads",     name: "Butter Naan",         price: 60  },
  { id:12, cat: "Breads",     name: "Garlic Naan",         price: 80  },
  { id:13, cat: "Breads",     name: "Tandoori Roti",       price: 40  },
  { id:14, cat: "Breads",     name: "Appam",               price: 90  },
  { id:15, cat: "Rice",       name: "Jeera Rice",          price: 180 },
  { id:16, cat: "Rice",       name: "Veg Fried Rice",      price: 220 },
  { id:17, cat: "Drinks",     name: "Mango Lassi",         price: 120 },
  { id:18, cat: "Drinks",     name: "Filter Coffee",       price: 80  },
  { id:19, cat: "Drinks",     name: "Fresh Lime Soda",     price: 90  },
  { id:20, cat: "Drinks",     name: "Masala Chai",         price: 60  },
  { id:21, cat: "Desserts",   name: "Gulab Jamun",         price: 120 },
  { id:22, cat: "Desserts",   name: "Kulfi Falooda",       price: 180 },
  { id:23, cat: "Desserts",   name: "Rasgulla",            price: 100 },
];

const MENU_CATS = ["All", ...Array.from(new Set(MENU.map(m => m.cat)))];

const INITIAL_ORDERS = [
  { id: "#1042", table: 3,  items: "Butter Chicken, Garlic Naan ×2, Mango Lassi", amount: 680,  time: "7:12 PM", status: "preparing",
    itemList: [{ name:"Butter Chicken", price:380, qty:1 },{ name:"Garlic Naan", price:80, qty:2 },{ name:"Mango Lassi", price:120, qty:1 }] },
  { id: "#1041", table: 7,  items: "Paneer Tikka, Dal Makhani, Jeera Rice",        amount: 940,  time: "7:08 PM", status: "ready",
    itemList: [{ name:"Paneer Tikka", price:340, qty:1 },{ name:"Dal Makhani", price:280, qty:1 },{ name:"Jeera Rice", price:180, qty:1 },{ name:"Papad", price:40, qty:2 },{ name:"Water", price:40, qty:2 }] },
  { id: "#1040", table: 1,  items: "Biryani, Raita, Lassi",                        amount: 780,  time: "6:55 PM", status: "served",
    itemList: [{ name:"Chicken Biryani", price:310, qty:2 },{ name:"Mango Lassi", price:120, qty:1 }] },
  { id: "#1039", table: 5,  items: "Fish Curry, Roti ×3, Salad",                   amount: 860,  time: "6:50 PM", status: "served",
    itemList: [{ name:"Fish Curry", price:520, qty:1 },{ name:"Tandoori Roti", price:40, qty:3 },{ name:"Fresh Lime Soda", price:90, qty:1 }] },
  { id: "#1038", table: 10, items: "Masala Dosa, Filter Coffee ×2",                amount: 420,  time: "6:40 PM", status: "served",
    itemList: [{ name:"Veg Thali", price:350, qty:1 },{ name:"Filter Coffee", price:80, qty:2 }] },
  { id: "#1043", table: 2,  items: "Chicken Biryani ×2, Raita",                    amount: 760,  time: "7:18 PM", status: "pending",
    itemList: [{ name:"Chicken Biryani", price:310, qty:2 },{ name:"Gulab Jamun", price:120, qty:1 }] },
  { id: "#1044", table: 8,  items: "Veg Thali ×3",                                 amount: 1050, time: "7:20 PM", status: "pending",
    itemList: [{ name:"Veg Thali", price:350, qty:3 }] },
  { id: "#1045", table: 4,  items: "Prawn Masala, Appam ×2",                       amount: 920,  time: "7:22 PM", status: "preparing",
    itemList: [{ name:"Prawn Masala", price:680, qty:1 },{ name:"Appam", price:90, qty:2 },{ name:"Fresh Lime Soda", price:90, qty:1 }] },
  { id: "#1046", table: 11, items: "Tandoori Platter, Naan ×4, Ice Cream",         amount: 1380, time: "7:25 PM", status: "preparing",
    itemList: [{ name:"Prawn Koliwada", price:420, qty:1 },{ name:"Chicken 65", price:320, qty:1 },{ name:"Butter Naan", price:60, qty:4 },{ name:"Kulfi Falooda", price:180, qty:1 }] },
];

const INITIAL_TABLES = [
  { num:1,  seats:2, status:"available" },
  { num:2,  seats:4, status:"occupied",  guest:"Ms. Patel" },
  { num:3,  seats:4, status:"occupied",  guest:"Mr. Sharma" },
  { num:4,  seats:2, status:"occupied",  guest:"Table 4" },
  { num:5,  seats:6, status:"available" },
  { num:6,  seats:4, status:"reserved",  guest:"Mehta Party, 8:30 PM" },
  { num:7,  seats:2, status:"occupied",  guest:"Table 7" },
  { num:8,  seats:8, status:"occupied",  guest:"Group Booking" },
  { num:9,  seats:4, status:"available" },
  { num:10, seats:2, status:"available" },
  { num:11, seats:6, status:"occupied",  guest:"Table 11" },
  { num:12, seats:4, status:"reserved",  guest:"Singh Family, 9:00 PM" },
];

const HOURLY_REVENUE = [
  { h:"12pm",v:2200 },{ h:"1pm",v:3100 },{ h:"2pm",v:1800 },
  { h:"5pm",v:3800 },{ h:"6pm",v:4500 },{ h:"7pm",v:6200 },{ h:"8pm",v:5100 },
];

const STATUS_NEXT  = { pending:"preparing", preparing:"ready", ready:"served" };
const STATUS_LABEL = { pending:"Pending", preparing:"Preparing", ready:"Ready", served:"Served" };
const ACTION_LABEL = { pending:"Start Prep", preparing:"Mark Ready", ready:"Mark Served", served:"Completed" };

const STATUS_COLORS = {
  pending:   { bg:"var(--red-dim)",    color:"var(--red)"    },
  preparing: { bg:"var(--accent-dim)", color:"var(--accent)" },
  ready:     { bg:"var(--blue-dim)",   color:"var(--blue)"   },
  served:    { bg:"var(--green-dim)",  color:"var(--green)"  },
  occupied:  { bg:"var(--red-dim)",    color:"var(--red)"    },
  available: { bg:"var(--green-dim)",  color:"var(--green)"  },
  reserved:  { bg:"var(--purple-dim)", color:"var(--purple)" },
};

let orderCounter = 1047;
function nextOrderId() { return `#${orderCounter++}`; }
function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString("en-IN", { hour:"numeric", minute:"2-digit" });
}

// ─────────────────────────────────────────────
// SHARED UI
// ─────────────────────────────────────────────

function Badge({ status, small }) {
  const s = STATUS_COLORS[status] || {};
  return (
    <span style={{
      fontSize: small ? "0.65rem" : "0.68rem", fontWeight:600,
      padding: small ? "2px 7px" : "3px 10px",
      borderRadius:20, whiteSpace:"nowrap", textTransform:"uppercase",
      letterSpacing:"0.06em", background:s.bg, color:s.color,
    }}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}

function Btn({ children, onClick, variant="primary", disabled, style={}, size="md" }) {
  const pad = size === "sm" ? "6px 14px" : size === "lg" ? "12px 28px" : "8px 18px";
  const fs  = size === "sm" ? "0.78rem"  : size === "lg" ? "1rem"      : "0.875rem";
  const base = {
    padding:pad, borderRadius:"var(--radius)", fontSize:fs, fontWeight:500,
    cursor:disabled?"not-allowed":"pointer", border:"none", transition:"all 0.15s",
    opacity:disabled?0.4:1, ...style,
  };
  const variants = {
    primary:  { background:"var(--accent)", color:"#0c0c0b" },
    ghost:    { background:"transparent", color:"var(--text2)", border:"1px solid var(--border2)" },
    danger:   { background:"var(--red-dim)", color:"var(--red)", border:"1px solid rgba(201,82,79,0.25)" },
    success:  { background:"var(--green-dim)", color:"var(--green)", border:"1px solid rgba(74,158,114,0.25)" },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant] }}
      onMouseEnter={e => { if (!disabled && variant==="primary") e.currentTarget.style.background="var(--accent2)"; }}
      onMouseLeave={e => { if (!disabled && variant==="primary") e.currentTarget.style.background="var(--accent)"; }}
    >{children}</button>
  );
}

function Toast({ message, type="info" }) {
  if (!message) return null;
  const colors = { info:"var(--accent)", success:"var(--green)", error:"var(--red)" };
  return (
    <div style={{
      position:"fixed", bottom:"2rem", right:"2rem",
      background:"var(--surface2)", border:`1px solid ${colors[type] || colors.info}`,
      borderLeft:`3px solid ${colors[type] || colors.info}`,
      borderRadius:"var(--radius)", padding:"12px 20px",
      fontSize:"0.875rem", fontWeight:500, color:"var(--text)",
      zIndex:9999, animation:"toastIn 0.22s ease both",
      boxShadow:"0 8px 32px rgba(0,0,0,0.5)", maxWidth:320,
    }}>
      {message}
    </div>
  );
}

function Modal({ title, onClose, children, width=480 }) {
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);
  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(0,0,0,0.72)",
      zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center",
      padding:"1rem", animation:"overlayIn 0.18s ease both",
    }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        background:"var(--surface)", border:"1px solid var(--border2)",
        borderRadius:"var(--radius-xl)", padding:"1.75rem", width:"100%", maxWidth:width,
        maxHeight:"90vh", overflowY:"auto", animation:"modalIn 0.22s ease both",
        boxShadow:"0 24px 64px rgba(0,0,0,0.6)",
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1.5rem" }}>
          <h3 style={{ fontFamily:"var(--font-display)", fontSize:"1.4rem", fontWeight:500 }}>{title}</h3>
          <button onClick={onClose} style={{
            background:"transparent", border:"none", color:"var(--text3)",
            fontSize:"1.2rem", cursor:"pointer", padding:"4px 8px", borderRadius:4,
            transition:"color 0.15s",
          }} onMouseEnter={e=>e.target.style.color="var(--text)"}
             onMouseLeave={e=>e.target.style.color="var(--text3)"}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ textAlign:"center", padding:"4rem 2rem", color:"var(--text3)" }}>
      <div style={{ fontSize:"2.5rem", marginBottom:"1rem", opacity:0.4 }}>{icon}</div>
      <div style={{ fontSize:"1rem", fontWeight:500, color:"var(--text2)", marginBottom:"0.4rem" }}>{title}</div>
      <div style={{ fontSize:"0.8rem" }}>{sub}</div>
    </div>
  );
}

// ─────────────────────────────────────────────
// LOGIN PAGE
// ─────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [selected, setSelected] = useState(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handlePinKey(key) {
    if (key === "⌫") { setPin(p => p.slice(0,-1)); setError(""); return; }
    if (pin.length >= 4) return;
    const next = pin + key;
    setPin(next);
    if (next.length === 4) {
      setLoading(true);
      setTimeout(() => {
        if (selected.pin === next) {
          onLogin(selected);
        } else {
          setError("Incorrect PIN. Try again.");
          setPin("");
          setLoading(false);
        }
      }, 600);
    }
  }

  const KEYS = ["1","2","3","4","5","6","7","8","9","0","⌫"];

  return (
    <div style={{
      minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
      background:"var(--bg)", padding:"2rem", flexDirection:"column",
    }}>
      {/* Header */}
      <div style={{ textAlign:"center", marginBottom:"3rem" }}>
        <div style={{
          display:"inline-flex", alignItems:"center", gap:10, marginBottom:"0.75rem",
        }}>
          <div style={{
            width:40, height:40, borderRadius:10,
            background:"var(--accent)", display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:"1.2rem",
          }}>🌶</div>
          <span style={{ fontFamily:"var(--font-display)", fontSize:"1.9rem", color:"var(--accent)", letterSpacing:"0.02em" }}>
            Masala & Co
          </span>
        </div>
        <p style={{ color:"var(--text3)", fontSize:"0.8rem", letterSpacing:"0.08em", textTransform:"uppercase" }}>
          Restaurant Management System
        </p>
      </div>

      <div style={{
        background:"var(--surface)", border:"1px solid var(--border2)",
        borderRadius:"var(--radius-xl)", padding:"2.5rem", width:"100%", maxWidth:440,
        boxShadow:"0 24px 64px rgba(0,0,0,0.4)",
      }}>
        {!selected ? (
          <>
            <h2 style={{ fontFamily:"var(--font-display)", fontSize:"1.5rem", fontWeight:400, marginBottom:"0.4rem" }}>
              Who's working today?
            </h2>
            <p style={{ color:"var(--text2)", fontSize:"0.85rem", marginBottom:"1.75rem" }}>
              Select your profile to continue
            </p>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {USERS.map(u => (
                <div key={u.id} onClick={() => setSelected(u)} style={{
                  display:"flex", alignItems:"center", gap:14,
                  background:"var(--surface2)", border:"1px solid var(--border)",
                  borderRadius:"var(--radius-lg)", padding:"14px 16px",
                  cursor:"pointer", transition:"all 0.15s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor="var(--accent)"; e.currentTarget.style.background="var(--surface3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor="var(--border)"; e.currentTarget.style.background="var(--surface2)"; }}
                >
                  <div style={{
                    width:40, height:40, borderRadius:10,
                    background: u.role==="manager" ? "var(--accent-dim)" : "var(--surface3)",
                    border:`1px solid ${u.role==="manager" ? "rgba(212,148,58,0.3)" : "var(--border2)"}`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:"0.75rem", fontWeight:600, color: u.role==="manager" ? "var(--accent)" : "var(--text2)",
                    letterSpacing:"0.04em",
                  }}>{u.avatar}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:500 }}>{u.name}</div>
                    <div style={{ fontSize:"0.75rem", color:"var(--text3)", textTransform:"capitalize" }}>{u.role}</div>
                  </div>
                  <div style={{ fontSize:"0.7rem", color:"var(--text3)" }}>→</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <button onClick={() => { setSelected(null); setPin(""); setError(""); }} style={{
              background:"transparent", border:"none", color:"var(--text2)", cursor:"pointer",
              fontSize:"0.8rem", marginBottom:"1.5rem", padding:0, display:"flex", alignItems:"center", gap:6,
            }}>← Back</button>

            <div style={{ textAlign:"center", marginBottom:"2rem" }}>
              <div style={{
                width:56, height:56, borderRadius:14, margin:"0 auto 10px",
                background:"var(--accent-dim)", border:"1px solid rgba(212,148,58,0.3)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:"1rem", fontWeight:600, color:"var(--accent)",
              }}>{selected.avatar}</div>
              <div style={{ fontWeight:500, marginBottom:2 }}>{selected.name}</div>
              <div style={{ fontSize:"0.75rem", color:"var(--text3)", textTransform:"capitalize" }}>{selected.role}</div>
            </div>

            <p style={{ color:"var(--text2)", fontSize:"0.85rem", textAlign:"center", marginBottom:"1.25rem" }}>
              Enter your 4-digit PIN
            </p>

            {/* PIN dots */}
            <div style={{ display:"flex", gap:12, justifyContent:"center", marginBottom:"1.5rem" }}>
              {[0,1,2,3].map(i => (
                <div key={i} style={{
                  width:14, height:14, borderRadius:"50%",
                  background: i < pin.length ? "var(--accent)" : "var(--surface3)",
                  border:`1px solid ${i < pin.length ? "var(--accent)" : "var(--border2)"}`,
                  transition:"all 0.15s",
                  transform: i < pin.length ? "scale(1.15)" : "scale(1)",
                }} />
              ))}
            </div>

            {error && (
              <div style={{
                background:"var(--red-dim)", border:"1px solid rgba(201,82,79,0.25)",
                borderRadius:"var(--radius)", padding:"8px 14px",
                fontSize:"0.8rem", color:"var(--red)", textAlign:"center", marginBottom:"1rem",
              }}>{error}</div>
            )}

            {loading ? (
              <div style={{ textAlign:"center", padding:"1rem" }}>
                <div style={{
                  width:24, height:24, border:"2px solid var(--border2)",
                  borderTopColor:"var(--accent)", borderRadius:"50%",
                  animation:"spin 0.7s linear infinite", margin:"0 auto",
                }} />
              </div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
                {KEYS.map(k => (
                  <button key={k} onClick={() => handlePinKey(k)} style={{
                    padding:"14px", borderRadius:"var(--radius)", border:"1px solid var(--border2)",
                    background: k==="⌫" ? "var(--surface3)" : "var(--surface2)",
                    color:"var(--text)", fontSize: k==="⌫" ? "1.1rem" : "1.1rem",
                    fontWeight:500, cursor:"pointer", transition:"all 0.12s",
                    gridColumn: k==="0" ? "2" : "auto",
                  }}
                    onMouseEnter={e=>{ e.currentTarget.style.background="var(--surface3)"; e.currentTarget.style.borderColor="var(--border3)"; }}
                    onMouseLeave={e=>{ e.currentTarget.style.background=k==="⌫"?"var(--surface3)":"var(--surface2)"; e.currentTarget.style.borderColor="var(--border2)"; }}
                  >{k}</button>
                ))}
              </div>
            )}
            <p style={{ textAlign:"center", fontSize:"0.72rem", color:"var(--text3)", marginTop:"1.25rem" }}>
              Demo PINs: Manager 1234 · Staff 2222/3333/4444
            </p>
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────
function MetricCard({ label, value, sub, subType, accent }) {
  return (
    <div style={{
      background:"var(--surface)", border:"1px solid var(--border)",
      borderRadius:"var(--radius-lg)", padding:"1.25rem 1.5rem", position:"relative", overflow:"hidden",
    }}>
      <div style={{
        position:"absolute", top:0, left:0, right:0, height:2,
        background:accent,
      }} />
      <div style={{ fontSize:"0.68rem", color:"var(--text3)", textTransform:"uppercase", letterSpacing:"0.1em", marginBottom:"0.6rem" }}>
        {label}
      </div>
      <div style={{ fontFamily:"var(--font-display)", fontSize:"2.2rem", fontWeight:500, lineHeight:1, marginBottom:"0.4rem" }}>
        {value}
      </div>
      <div style={{ fontSize:"0.75rem", color: subType==="up"?"var(--green)":subType==="down"?"var(--red)":"var(--text2)" }}>
        {sub}
      </div>
    </div>
  );
}

function RevenueBar({ h, v, max }) {
  const pct = Math.round((v/max)*100);
  return (
    <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8, fontSize:"0.85rem" }}>
      <span style={{ minWidth:34, color:"var(--text2)", fontSize:"0.78rem" }}>{h}</span>
      <div style={{ flex:1, height:6, background:"var(--surface3)", borderRadius:3, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${pct}%`, background:`linear-gradient(90deg, var(--accent), var(--accent2))`, borderRadius:3, transition:"width 0.8s cubic-bezier(.4,0,.2,1)" }} />
      </div>
      <span style={{ minWidth:48, textAlign:"right", fontWeight:500, fontSize:"0.8rem" }}>₹{(v/1000).toFixed(1)}k</span>
    </div>
  );
}

function Dashboard({ orders, tables }) {
  const revenue      = orders.filter(o=>o.status==="served").reduce((s,o)=>s+o.amount,0);
  const pendingCount = orders.filter(o=>o.status==="pending"||o.status==="preparing").length;
  const activeCount  = tables.filter(t=>t.status==="occupied").length;
  const recent       = [...orders].reverse().slice(0,5);
  const maxRev       = Math.max(...HOURLY_REVENUE.map(r=>r.v));

  return (
    <div className="fade-up">
      <div style={{ marginBottom:"1.75rem" }}>
        <h2 style={{ fontFamily:"var(--font-display)", fontSize:"1.8rem", fontWeight:400, marginBottom:"0.25rem" }}>
          Good evening
        </h2>
        <p style={{ color:"var(--text2)", fontSize:"0.875rem" }}>
          Real-time snapshot · Masala & Co · Friday dinner service
        </p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:"1.75rem" }}>
        <MetricCard label="Revenue Tonight"  value={`₹${revenue.toLocaleString("en-IN")}`} sub="From served orders"    subType=""     accent="var(--accent)" />
        <MetricCard label="Total Orders"     value={orders.length}                           sub={`${pendingCount} active`} subType={pendingCount>0?"down":""} accent="var(--green)" />
        <MetricCard label="Tables Occupied"  value={`${activeCount} / ${tables.length}`}    sub="Right now"            subType=""     accent="var(--blue)"   />
        <MetricCard label="Need Attention"   value={pendingCount}                            sub={pendingCount>0?"Pending or preparing":"Kitchen is clear"} subType={pendingCount>3?"down":""} accent="var(--red)" />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"3fr 2fr", gap:"1.25rem" }}>
        {/* Recent orders */}
        <div style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--radius-lg)", padding:"1.25rem 1.5rem" }}>
          <div style={{ fontSize:"0.7rem", fontWeight:600, color:"var(--text3)", textTransform:"uppercase", letterSpacing:"0.09em", marginBottom:"1rem" }}>
            Recent Orders
          </div>
          {recent.length === 0 ? <EmptyState icon="📋" title="No orders yet" sub="New orders will appear here" /> : recent.map(o => (
            <div key={o.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:"1px solid var(--border)", fontSize:"0.875rem" }}>
              <span style={{ fontWeight:600, color:"var(--accent)", minWidth:52, fontFamily:"var(--font-display)", fontSize:"1rem" }}>{o.id}</span>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500 }}>Table {o.table}</div>
                <div style={{ color:"var(--text2)", fontSize:"0.75rem", marginTop:2 }}>{o.items.split(",")[0]}{o.items.includes(",")?"…":""}</div>
              </div>
              <span style={{ fontWeight:600, minWidth:60, textAlign:"right", fontSize:"0.875rem" }}>₹{o.amount}</span>
              <Badge status={o.status} small />
            </div>
          ))}
        </div>
        {/* Revenue */}
        <div style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--radius-lg)", padding:"1.25rem 1.5rem" }}>
          <div style={{ fontSize:"0.7rem", fontWeight:600, color:"var(--text3)", textTransform:"uppercase", letterSpacing:"0.09em", marginBottom:"1rem" }}>
            Hourly Revenue
          </div>
          {HOURLY_REVENUE.map(r => <RevenueBar key={r.h} {...r} max={maxRev} />)}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// NEW ORDER MODAL
// ─────────────────────────────────────────────
function NewOrderModal({ tables, onClose, onPlace }) {
  const [step, setStep] = useState(1); // 1=table, 2=menu, 3=confirm
  const [tableNum, setTableNum] = useState(null);
  const [guestName, setGuestName] = useState("");
  const [cart, setCart] = useState({});
  const [menuCat, setMenuCat] = useState("All");
  const [search, setSearch] = useState("");

  const availTables = tables.filter(t => t.status === "available" || t.status === "reserved");

  function addItem(item) {
    setCart(c => ({ ...c, [item.id]: { ...item, qty: (c[item.id]?.qty || 0) + 1 } }));
  }
  function removeItem(item) {
    setCart(c => {
      const qty = (c[item.id]?.qty || 0) - 1;
      if (qty <= 0) { const n = { ...c }; delete n[item.id]; return n; }
      return { ...c, [item.id]: { ...item, qty } };
    });
  }

  const cartItems = Object.values(cart);
  const total = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
  const filteredMenu = MENU.filter(m =>
    (menuCat === "All" || m.cat === menuCat) &&
    (!search || m.name.toLowerCase().includes(search.toLowerCase()))
  );

  function handlePlace() {
    const table = tables.find(t => t.num === tableNum);
    const itemList = cartItems.map(i => ({ name: i.name, price: i.price, qty: i.qty }));
    const itemStr = itemList.map(i => `${i.name}${i.qty>1?` ×${i.qty}`:""}`).join(", ");
    onPlace({
      id: nextOrderId(),
      table: tableNum,
      items: itemStr,
      amount: total,
      time: nowTime(),
      status: "pending",
      itemList,
      guestName: guestName || `Table ${tableNum}`,
    });
    onClose();
  }

  const stepLabel = ["", "Select Table", "Add Items", "Confirm Order"];

  return (
    <Modal title="New Order" onClose={onClose} width={600}>
      {/* Step indicator */}
      <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:"1.75rem" }}>
        {[1,2,3].map((s, idx) => (
          <div key={s} style={{ display:"flex", alignItems:"center", flex: idx < 2 ? 1 : "none" }}>
            <div style={{
              width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"0.75rem", fontWeight:600, transition:"all 0.2s",
              background: step > s ? "var(--green)" : step === s ? "var(--accent)" : "var(--surface3)",
              color: step >= s ? "#0c0c0b" : "var(--text3)",
              border: `1px solid ${step > s ? "var(--green)" : step === s ? "var(--accent)" : "var(--border2)"}`,
            }}>{step > s ? "✓" : s}</div>
            <div style={{ fontSize:"0.75rem", color: step===s?"var(--text)":"var(--text3)", marginLeft:8, marginRight:8, whiteSpace:"nowrap" }}>
              {stepLabel[s]}
            </div>
            {idx < 2 && <div style={{ flex:1, height:1, background:"var(--border2)", margin:"0 8px" }} />}
          </div>
        ))}
      </div>

      {/* Step 1: Table */}
      {step === 1 && (
        <div>
          <p style={{ color:"var(--text2)", fontSize:"0.85rem", marginBottom:"1rem" }}>
            Choose an available table
          </p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:"1rem" }}>
            {tables.map(t => {
              const isAvail = t.status === "available" || t.status === "reserved";
              const sel = tableNum === t.num;
              return (
                <div key={t.num} onClick={() => isAvail && setTableNum(t.num)} style={{
                  border:`1px solid ${sel ? "var(--accent)" : isAvail ? "var(--border2)" : "var(--border)"}`,
                  borderRadius:"var(--radius)", padding:"12px 10px", textAlign:"center",
                  cursor: isAvail ? "pointer" : "not-allowed",
                  opacity: isAvail ? 1 : 0.35,
                  background: sel ? "var(--accent-dim)" : "var(--surface2)",
                  transition:"all 0.15s",
                }}>
                  <div style={{ fontSize:"0.72rem", color:"var(--text3)", marginBottom:4 }}>T{t.num}</div>
                  <div style={{ fontSize:"0.8rem", fontWeight:500, color: sel ? "var(--accent)" : "var(--text)" }}>{t.seats} seats</div>
                  <div style={{ marginTop:4 }}><Badge status={t.status} small /></div>
                </div>
              );
            })}
          </div>
          <div style={{ marginBottom:"1rem" }}>
            <label style={{ fontSize:"0.78rem", color:"var(--text2)", display:"block", marginBottom:6 }}>Guest name (optional)</label>
            <input value={guestName} onChange={e=>setGuestName(e.target.value)} placeholder="e.g. Mr. Kapoor" />
          </div>
          <div style={{ display:"flex", justifyContent:"flex-end" }}>
            <Btn disabled={!tableNum} onClick={() => setStep(2)}>Continue →</Btn>
          </div>
        </div>
      )}

      {/* Step 2: Menu */}
      {step === 2 && (
        <div>
          <div style={{ display:"flex", gap:8, marginBottom:"1rem", flexWrap:"wrap" }}>
            {MENU_CATS.map(c => (
              <button key={c} onClick={() => setMenuCat(c)} style={{
                padding:"4px 12px", borderRadius:20, fontSize:"0.75rem", cursor:"pointer",
                border:`1px solid ${menuCat===c?"var(--accent)":"var(--border2)"}`,
                background: menuCat===c ? "var(--accent-dim)" : "transparent",
                color: menuCat===c ? "var(--accent)" : "var(--text2)",
                fontWeight: menuCat===c ? 600 : 400, transition:"all 0.12s",
              }}>{c}</button>
            ))}
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search items…"
              style={{ marginLeft:"auto", width:160, padding:"4px 12px", fontSize:"0.78rem" }} />
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, maxHeight:320, overflowY:"auto", marginBottom:"1rem" }}>
            {filteredMenu.map(item => {
              const qty = cart[item.id]?.qty || 0;
              return (
                <div key={item.id} style={{
                  background:"var(--surface2)", border:`1px solid ${qty>0?"var(--accent)":"var(--border)"}`,
                  borderRadius:"var(--radius)", padding:"10px 12px", display:"flex", alignItems:"center", justifyContent:"space-between",
                  transition:"border-color 0.15s",
                }}>
                  <div>
                    <div style={{ fontSize:"0.85rem", fontWeight:500 }}>{item.name}</div>
                    <div style={{ fontSize:"0.75rem", color:"var(--accent)" }}>₹{item.price}</div>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    {qty > 0 && (
                      <>
                        <button onClick={() => removeItem(item)} style={{
                          width:24, height:24, borderRadius:6, border:"1px solid var(--border2)",
                          background:"var(--surface3)", color:"var(--text)", cursor:"pointer", fontSize:"1rem",
                          display:"flex", alignItems:"center", justifyContent:"center",
                        }}>−</button>
                        <span style={{ fontSize:"0.85rem", fontWeight:600, minWidth:16, textAlign:"center" }}>{qty}</span>
                      </>
                    )}
                    <button onClick={() => addItem(item)} style={{
                      width:24, height:24, borderRadius:6, border:"none",
                      background:"var(--accent)", color:"#0c0c0b", cursor:"pointer", fontSize:"1rem",
                      display:"flex", alignItems:"center", justifyContent:"center", fontWeight:600,
                    }}>+</button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart summary */}
          <div style={{ background:"var(--surface2)", borderRadius:"var(--radius)", padding:"12px 14px", marginBottom:"1rem", minHeight:44 }}>
            {cartItems.length === 0
              ? <p style={{ color:"var(--text3)", fontSize:"0.8rem" }}>No items added yet</p>
              : <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <span style={{ fontSize:"0.8rem", color:"var(--text2)" }}>
                    {cartItems.reduce((s,i)=>s+i.qty,0)} items
                  </span>
                  <span style={{ fontWeight:600, color:"var(--accent)" }}>₹{total.toLocaleString("en-IN")}</span>
                </div>
            }
          </div>

          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <Btn variant="ghost" onClick={() => setStep(1)}>← Back</Btn>
            <Btn disabled={cartItems.length===0} onClick={() => setStep(3)}>Review Order →</Btn>
          </div>
        </div>
      )}

      {/* Step 3: Confirm */}
      {step === 3 && (
        <div>
          <div style={{ background:"var(--surface2)", borderRadius:"var(--radius-lg)", padding:"1.25rem", marginBottom:"1rem" }}>
            <div style={{ fontWeight:600, marginBottom:"0.5rem" }}>
              Table {tableNum} {guestName && `— ${guestName}`}
            </div>
            {cartItems.map(i => (
              <div key={i.id} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid var(--border)", fontSize:"0.875rem" }}>
                <span>{i.name} {i.qty>1 && <span style={{ color:"var(--text3)" }}>×{i.qty}</span>}</span>
                <span style={{ color:"var(--accent)", fontWeight:500 }}>₹{(i.price*i.qty).toLocaleString("en-IN")}</span>
              </div>
            ))}
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:"0.75rem", fontWeight:600 }}>
              <span>Total</span>
              <span style={{ color:"var(--accent)", fontFamily:"var(--font-display)", fontSize:"1.2rem" }}>₹{total.toLocaleString("en-IN")}</span>
            </div>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <Btn variant="ghost" onClick={() => setStep(2)}>← Edit</Btn>
            <Btn onClick={handlePlace} size="lg">Place Order</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

// ─────────────────────────────────────────────
// BILL MODAL
// ─────────────────────────────────────────────
function BillModal({ order, table, onClose, onSettle }) {
  const [method, setMethod] = useState("UPI");
  const subtotal = order.amount;
  const tax      = Math.round(subtotal * 0.05);
  const total    = subtotal + tax;

  return (
    <Modal title="Bill & Checkout" onClose={onClose} width={420}>
      <div style={{ background:"var(--surface2)", borderRadius:"var(--radius-lg)", padding:"1.25rem", marginBottom:"1rem" }}>
        <div style={{ fontSize:"0.7rem", color:"var(--text3)", textTransform:"uppercase", letterSpacing:"0.08em", marginBottom:"0.75rem" }}>
          {order.id} · Table {order.table} {table?.guest && `· ${table.guest.split(",")[0]}`}
        </div>
        {(order.itemList || []).map((i,idx) => (
          <div key={idx} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid var(--border)", fontSize:"0.875rem" }}>
            <span>{i.name} {i.qty>1 && <span style={{ color:"var(--text3)" }}>×{i.qty}</span>}</span>
            <span>₹{(i.price*i.qty).toLocaleString("en-IN")}</span>
          </div>
        ))}
        <div style={{ marginTop:"0.75rem", padding:"0.75rem 0 0", borderTop:"1px solid var(--border2)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:"0.8rem", color:"var(--text2)", marginBottom:4 }}>
            <span>Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:"0.8rem", color:"var(--text2)", marginBottom:8 }}>
            <span>GST (5%)</span><span>₹{tax.toLocaleString("en-IN")}</span>
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", fontWeight:600, fontSize:"1.05rem" }}>
            <span>Total</span>
            <span style={{ color:"var(--accent)", fontFamily:"var(--font-display)", fontSize:"1.3rem" }}>₹{total.toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>

      <div style={{ marginBottom:"1.25rem" }}>
        <label style={{ fontSize:"0.78rem", color:"var(--text2)", display:"block", marginBottom:8 }}>Payment Method</label>
        <div style={{ display:"flex", gap:8 }}>
          {["UPI","Cash","Card"].map(m => (
            <button key={m} onClick={() => setMethod(m)} style={{
              flex:1, padding:"10px", border:`1px solid ${method===m?"var(--accent)":"var(--border2)"}`,
              borderRadius:"var(--radius)", background: method===m?"var(--accent-dim)":"var(--surface2)",
              color: method===m?"var(--accent)":"var(--text2)", fontSize:"0.85rem",
              fontWeight: method===m?600:400, cursor:"pointer", transition:"all 0.15s",
            }}>{m}</button>
          ))}
        </div>
      </div>

      <Btn onClick={() => onSettle(method)} size="lg" style={{ width:"100%" }}>
        Settle Bill · ₹{total.toLocaleString("en-IN")}
      </Btn>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// ORDERS TAB
// ─────────────────────────────────────────────
const FILTERS = ["all","pending","preparing","ready","served"];
const tdS = { padding:"12px 12px", borderBottom:"1px solid var(--border)", fontSize:"0.85rem", verticalAlign:"middle" };
const thS = { textAlign:"left", fontSize:"0.67rem", fontWeight:600, color:"var(--text3)", textTransform:"uppercase", letterSpacing:"0.08em", padding:"10px 12px", borderBottom:"1px solid var(--border)" };

function Orders({ orders, onAdvance, onNewOrder, onBill, userRole }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const counts = {};
  FILTERS.forEach(f => counts[f] = f==="all" ? orders.length : orders.filter(o=>o.status===f).length);

  const filtered = orders.filter(o =>
    (filter==="all" || o.status===filter) &&
    (!search || o.id.includes(search) || String(o.table).includes(search) || o.items.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="fade-up">
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:"1.5rem", flexWrap:"wrap", gap:"1rem" }}>
        <div>
          <h2 style={{ fontFamily:"var(--font-display)", fontSize:"1.8rem", fontWeight:400, marginBottom:"0.25rem" }}>Orders</h2>
          <p style={{ color:"var(--text2)", fontSize:"0.875rem" }}>Track and manage the full order lifecycle.</p>
        </div>
        <Btn onClick={onNewOrder}>+ New Order</Btn>
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:"1.25rem", flexWrap:"wrap" }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding:"5px 14px", borderRadius:20, fontSize:"0.78rem", cursor:"pointer",
            border:`1px solid ${filter===f?"var(--accent)":"var(--border2)"}`,
            background: filter===f?"var(--accent-dim)":"transparent",
            color: filter===f?"var(--accent)":"var(--text2)",
            fontWeight: filter===f?600:400, transition:"all 0.12s", textTransform:"capitalize",
            display:"flex", alignItems:"center", gap:6,
          }}>
            {f}
            <span style={{ fontSize:"0.68rem", opacity:0.7 }}>{counts[f]}</span>
          </button>
        ))}
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search orders…"
          style={{ marginLeft:"auto", width:200, padding:"6px 12px", fontSize:"0.8rem" }} />
      </div>

      <div style={{ background:"var(--surface)", border:"1px solid var(--border)", borderRadius:"var(--radius-lg)", overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>
              {["Order","Table","Items","Amount","Time","Status","Action"].map(h => (
                <th key={h} style={thS}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7}><EmptyState icon="📋" title="No orders found" sub="Try adjusting the filter or search" /></td></tr>
            ) : filtered.map(o => (
              <tr key={o.id}
                onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.015)"}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                style={{ transition:"background 0.1s" }}
              >
                <td style={tdS}><strong style={{ color:"var(--accent)", fontFamily:"var(--font-display)", fontSize:"1rem" }}>{o.id}</strong></td>
                <td style={tdS}>Table {o.table}</td>
                <td style={{ ...tdS, maxWidth:200, color:"var(--text2)" }}>
                  <span style={{ display:"block", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{o.items}</span>
                </td>
                <td style={tdS}><strong>₹{o.amount.toLocaleString("en-IN")}</strong></td>
                <td style={{ ...tdS, color:"var(--text3)", fontSize:"0.78rem" }}>{o.time}</td>
                <td style={tdS}><Badge status={o.status} /></td>
                <td style={tdS}>
                  <div style={{ display:"flex", gap:6 }}>
                    {o.status !== "served" ? (
                      <Btn size="sm" variant="ghost" onClick={() => onAdvance(o.id)}>
                        {ACTION_LABEL[o.status]}
                      </Btn>
                    ) : (
                      <Btn size="sm" variant="success" onClick={() => onBill(o)}>Bill</Btn>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// TABLES TAB
// ─────────────────────────────────────────────
function TableIcon({ status, seats }) {
  const fillMap = { occupied:"rgba(201,82,79,0.18)", reserved:"rgba(143,118,214,0.18)", available:"rgba(74,158,114,0.15)" };
  return (
    <svg width="42" height="42" viewBox="0 0 44 44" fill="none" style={{ marginBottom:8 }}>
      <rect x="4" y="16" width="36" height="14" rx="3" fill={fillMap[status]||fillMap.available} />
      <rect x="11" y="30" width="4" height="9" rx="2" fill="var(--surface4)" />
      <rect x="29" y="30" width="4" height="9" rx="2" fill="var(--surface4)" />
      {seats>=2&&<><ellipse cx="8"  cy="16" rx="4" ry="4.5" fill="var(--surface4)"/><ellipse cx="36" cy="16" rx="4" ry="4.5" fill="var(--surface4)"/></>}
      {seats>=4&&<><ellipse cx="16" cy="11" rx="4" ry="3.5" fill="var(--surface4)"/><ellipse cx="28" cy="11" rx="4" ry="3.5" fill="var(--surface4)"/></>}
      {seats>=6&&<><ellipse cx="8"  cy="30" rx="4" ry="3.5" fill="var(--surface4)"/><ellipse cx="36" cy="30" rx="4" ry="3.5" fill="var(--surface4)"/></>}
    </svg>
  );
}

function TableCard({ table, isSelected, onClick }) {
  const borderMap = { occupied:"rgba(201,82,79,0.28)", reserved:"rgba(143,118,214,0.28)", available:"rgba(74,158,114,0.2)" };
  return (
    <div onClick={onClick} style={{
      background:"var(--surface)", border:`1px solid ${isSelected?"var(--accent)":borderMap[table.status]}`,
      boxShadow: isSelected?"0 0 0 1px var(--accent), 0 4px 20px rgba(212,148,58,0.1)":"none",
      borderRadius:"var(--radius-lg)", padding:"1.1rem", cursor:"pointer",
      transition:"all 0.18s",
    }}
      onMouseEnter={e=>{ if(!isSelected) { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 4px 16px rgba(0,0,0,0.3)"; }}}
      onMouseLeave={e=>{ e.currentTarget.style.transform="translateY(0)"; if(!isSelected) e.currentTarget.style.boxShadow="none"; }}
    >
      <TableIcon status={table.status} seats={table.seats} />
      <div style={{ fontFamily:"var(--font-display)", fontSize:"1.35rem", marginBottom:2 }}>Table {table.num}</div>
      <div style={{ fontSize:"0.72rem", color:"var(--text3)", marginBottom:8 }}>{table.seats} seats</div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <Badge status={table.status} small />
        {table.guest && <span style={{ fontSize:"0.7rem", color:"var(--text2)" }}>{table.guest.split(",")[0]}</span>}
      </div>
    </div>
  );
}

function TableDetailPanel({ tableNum, tables, orders, onAdvance, onBill, onSeat }) {
  const table = tables.find(t => t.num === tableNum);
  if (!table) return null;

  const activeOrder = orders.find(o => o.table === tableNum && o.status !== "served");
  const servedOrder = orders.find(o => o.table === tableNum && o.status === "served");

  if (table.status === "available") return (
    <div style={pStyle}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <p style={{ color:"var(--text2)", fontSize:"0.875rem" }}>Table {tableNum} is available.</p>
        <Btn size="sm" onClick={() => onSeat(tableNum)}>+ New Order</Btn>
      </div>
    </div>
  );

  if (table.status === "reserved") return (
    <div style={pStyle}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <div style={{ fontWeight:600, marginBottom:4 }}>Table {tableNum} — Reserved</div>
          <p style={{ color:"var(--text2)", fontSize:"0.875rem" }}>Reserved for: <strong style={{ color:"var(--text)" }}>{table.guest}</strong></p>
        </div>
        <Btn size="sm" onClick={() => onSeat(tableNum)}>Seat & Order</Btn>
      </div>
    </div>
  );

  const order = activeOrder || servedOrder;
  if (!order) return (
    <div style={pStyle}><p style={{ color:"var(--text2)" }}>No order data for this table.</p></div>
  );

  const subtotal = order.amount;
  const tax = Math.round(subtotal * 0.05);

  return (
    <div style={{ ...pStyle, animation:"fadeUp 0.2s ease both" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:"1.1rem" }}>
        <div>
          <div style={{ fontFamily:"var(--font-display)", fontSize:"1.2rem" }}>Table {tableNum} — {table.guest?.split(",")[0]}</div>
          <div style={{ fontSize:"0.75rem", color:"var(--text3)", marginTop:3 }}>{order.id} · {order.time}</div>
        </div>
        <Badge status={order.status} />
      </div>

      <div style={{ marginBottom:"1rem" }}>
        {(order.itemList || []).map((i, idx) => (
          <div key={idx} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid var(--border)", fontSize:"0.85rem" }}>
            <span>{i.name} {i.qty>1 && <span style={{ color:"var(--text3)" }}>×{i.qty}</span>}</span>
            <span style={{ color:"var(--accent)", fontWeight:500 }}>₹{(i.price*i.qty).toLocaleString("en-IN")}</span>
          </div>
        ))}
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:"0.6rem", padding:"0.5rem 0 0", borderTop:"1px solid var(--border2)", fontSize:"0.8rem", color:"var(--text2)" }}>
          <span>Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:"0.8rem", color:"var(--text2)", padding:"3px 0" }}>
          <span>GST 5%</span><span>₹{tax.toLocaleString("en-IN")}</span>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:"0.5rem", fontWeight:600, fontSize:"1rem" }}>
          <span>Total</span>
          <span style={{ color:"var(--accent)", fontFamily:"var(--font-display)", fontSize:"1.25rem" }}>₹{(subtotal+tax).toLocaleString("en-IN")}</span>
        </div>
      </div>

      <div style={{ display:"flex", gap:8 }}>
        {activeOrder && order.status !== "served" && (
          <Btn size="sm" variant="ghost" onClick={() => onAdvance(order.id)}>{ACTION_LABEL[order.status]}</Btn>
        )}
        {order.status === "served" && (
          <Btn size="sm" variant="success" onClick={() => onBill(order)}>Generate Bill</Btn>
        )}
      </div>
    </div>
  );
}
const pStyle = {
  background:"var(--surface)", border:"1px solid var(--border2)",
  borderRadius:"var(--radius-lg)", padding:"1.5rem", marginTop:"0.75rem",
};

function Tables({ orders, tables, onAdvance, onBill, onNewOrder, onSeat }) {
  const [selected, setSelected] = useState(null);

  // Deselect if table becomes served and panel is open
  useEffect(() => {
    if (selected) {
      const t = tables.find(t => t.num === selected);
      if (t?.status === "available" && !orders.find(o => o.table === selected && o.status !== "served")) {
        // keep selected to show "available" panel
      }
    }
  }, [tables, orders, selected]);

  return (
    <div className="fade-up">
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:"1.5rem", flexWrap:"wrap", gap:"1rem" }}>
        <div>
          <h2 style={{ fontFamily:"var(--font-display)", fontSize:"1.8rem", fontWeight:400, marginBottom:"0.25rem" }}>Tables</h2>
          <p style={{ color:"var(--text2)", fontSize:"0.875rem" }}>Click any table to view or manage its order.</p>
        </div>
        <div style={{ display:"flex", gap:16, alignItems:"center" }}>
          {[["var(--green)","Available"],["var(--red)","Occupied"],["var(--purple)","Reserved"]].map(([color,label]) => (
            <div key={label} style={{ display:"flex", alignItems:"center", gap:6, fontSize:"0.78rem", color:"var(--text2)" }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:color }} />{label}
            </div>
          ))}
          <Btn size="sm" onClick={onNewOrder}>+ New Order</Btn>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:"0.75rem" }}>
        {tables.map(t => (
          <TableCard key={t.num} table={t} isSelected={selected===t.num} onClick={() => setSelected(p => p===t.num ? null : t.num)} />
        ))}
      </div>

      {selected && (
        <TableDetailPanel tableNum={selected} tables={tables} orders={orders}
          onAdvance={onAdvance} onBill={onBill} onSeat={onSeat} />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────
function Navbar({ activeTab, setTab, user, onLogout, pendingCount }) {
  const tabs = ["Dashboard","Orders","Tables"];
  return (
    <nav style={{
      display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"0 1.75rem", height:56, background:"var(--surface)",
      borderBottom:"1px solid var(--border)", position:"sticky", top:0, zIndex:100,
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ fontSize:"1.1rem" }}>🌶</div>
        <span style={{ fontFamily:"var(--font-display)", fontSize:"1.25rem", color:"var(--accent)", letterSpacing:"0.02em" }}>
          Masala & Co
        </span>
        <span style={{ fontFamily:"var(--font)", fontSize:"0.72rem", color:"var(--text3)", marginLeft:2, textTransform:"capitalize" }}>
          · {user.role}
        </span>
      </div>

      <div style={{ display:"flex", gap:2 }}>
        {tabs.map(t => {
          const hasBadge = t==="Orders" && pendingCount > 0;
          return (
            <button key={t} onClick={()=>setTab(t)} style={{
              padding:"5px 16px", borderRadius:6, border:"none",
              fontSize:"0.85rem", fontWeight:500, cursor:"pointer", transition:"all 0.15s",
              background: activeTab===t?"var(--accent-dim)":"transparent",
              color: activeTab===t?"var(--accent)":"var(--text2)",
              position:"relative",
            }}>
              {t}
              {hasBadge && (
                <span style={{
                  position:"absolute", top:2, right:2, width:7, height:7,
                  borderRadius:"50%", background:"var(--red)", border:"1px solid var(--surface)",
                }} />
              )}
            </button>
          );
        })}
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:"0.75rem", color:"var(--text3)" }}>
          <span style={{ display:"inline-block", width:6, height:6, borderRadius:"50%", background:"var(--green)", animation:"pulse 2s infinite" }} />
          Live
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <div style={{
            width:30, height:30, borderRadius:8,
            background:"var(--accent-dim)", border:"1px solid rgba(212,148,58,0.25)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:"0.68rem", fontWeight:600, color:"var(--accent)",
          }}>{user.avatar}</div>
          <div>
            <div style={{ fontSize:"0.78rem", fontWeight:500, lineHeight:1 }}>{user.name}</div>
            <div style={{ fontSize:"0.68rem", color:"var(--text3)", textTransform:"capitalize" }}>{user.role}</div>
          </div>
          <button onClick={onLogout} style={{
            background:"transparent", border:"1px solid var(--border2)", borderRadius:6,
            color:"var(--text3)", fontSize:"0.72rem", cursor:"pointer", padding:"3px 10px",
            transition:"all 0.15s",
          }}
            onMouseEnter={e=>{e.target.style.color="var(--red)";e.target.style.borderColor="var(--red)";}}
            onMouseLeave={e=>{e.target.style.color="var(--text3)";e.target.style.borderColor="var(--border2)";}}
          >Sign out</button>
        </div>
      </div>
    </nav>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
export default function App() {
  const [user, setUser]     = useState(null);
  const [tab, setTab]       = useState("Dashboard");
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [tables, setTables] = useState(INITIAL_TABLES);
  const [toast, setToast]   = useState({ msg:"", type:"info" });
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [billOrder, setBillOrder]       = useState(null);
  const [newOrderTable, setNewOrderTable] = useState(null);

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  useEffect(() => {
    if (!toast.msg) return;
    const t = setTimeout(() => setToast({ msg:"", type:"info" }), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  function showToast(msg, type="info") { setToast({ msg, type }); }

  const handleAdvance = useCallback((orderId) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== orderId) return o;
      const next = STATUS_NEXT[o.status];
      if (!next) return o;
      showToast(`${o.id} → ${STATUS_LABEL[next]}`, "info");
      return { ...o, status: next };
    }));
  }, []);

  const handlePlaceOrder = useCallback((order) => {
    setOrders(prev => [order, ...prev]);
    setTables(prev => prev.map(t =>
      t.num === order.table
        ? { ...t, status:"occupied", guest: order.guestName || `Table ${order.table}` }
        : t
    ));
    showToast(`Order ${order.id} placed for Table ${order.table}`, "success");
  }, []);

  const handleBill = useCallback((order) => {
    setBillOrder(order);
  }, []);

  const handleSettle = useCallback((method) => {
    if (!billOrder) return;
    setOrders(prev => prev.map(o => o.id === billOrder.id ? { ...o, status:"served" } : o));
    setTables(prev => prev.map(t => t.num === billOrder.table ? { ...t, status:"available", guest:undefined } : t));
    showToast(`Table ${billOrder.table} settled via ${method} ✓`, "success");
    setBillOrder(null);
  }, [billOrder]);

  const handleSeat = useCallback((tableNum) => {
    setNewOrderTable(tableNum);
    setShowNewOrder(true);
  }, []);

  const pendingCount = orders.filter(o => o.status==="pending"||o.status==="preparing").length;

  if (!user) return <LoginPage onLogin={setUser} />;

  return (
    <>
      <Navbar activeTab={tab} setTab={setTab} user={user} onLogout={() => setUser(null)} pendingCount={pendingCount} />
      <main style={{ padding:"1.75rem 2rem", maxWidth:1320, margin:"0 auto" }}>
        {tab==="Dashboard" && <Dashboard orders={orders} tables={tables} />}
        {tab==="Orders"    && <Orders orders={orders} onAdvance={handleAdvance} onNewOrder={() => setShowNewOrder(true)} onBill={handleBill} userRole={user.role} />}
        {tab==="Tables"    && <Tables orders={orders} tables={tables} onAdvance={handleAdvance} onBill={handleBill} onNewOrder={() => setShowNewOrder(true)} onSeat={handleSeat} />}
      </main>

      {showNewOrder && (
        <NewOrderModal
          tables={tables}
          initialTable={newOrderTable}
          onClose={() => { setShowNewOrder(false); setNewOrderTable(null); }}
          onPlace={handlePlaceOrder}
        />
      )}

      {billOrder && (
        <BillModal
          order={billOrder}
          table={tables.find(t => t.num === billOrder.table)}
          onClose={() => setBillOrder(null)}
          onSettle={handleSettle}
        />
      )}

      <Toast message={toast.msg} type={toast.type} />
    </>
  );
}
