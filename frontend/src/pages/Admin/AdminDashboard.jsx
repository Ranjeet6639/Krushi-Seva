import "./AdminDashboard.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import { getStoredUser } from "../../lib/session";

/* ───────── small helpers ───────── */

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—");
const fmtMoney = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// loads one admin list and reloads when the params change
function useAdminData(path, params) {
  const [state, setState] = useState({ loading: true, error: "", data: null });
  const key = JSON.stringify(params);

  useEffect(() => {
    let cancelled = false;
    api
      .get(path, { params: JSON.parse(key) })
      .then((res) => !cancelled && setState({ loading: false, error: "", data: res.data }))
      .catch((err) =>
        !cancelled &&
        setState({ loading: false, error: err.response?.data?.message || "Could not load data", data: null })
      );
    return () => {
      cancelled = true;
    };
  }, [path, key]);

  return state;
}

function useDebounced(value, ms = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

function Status({ value }) {
  return <span className={`adm-badge adm-${String(value).toLowerCase()}`}>{value}</span>;
}

function Pager({ pagination, page, setPage }) {
  if (!pagination) return null;
  const pages = Math.max(1, Math.ceil(pagination.total / pagination.limit));
  return (
    <div className="adm-pager">
      <span>{pagination.total} total</span>
      <button disabled={page <= 1} onClick={() => setPage(page - 1)}>← Prev</button>
      <span>Page {page} of {pages}</span>
      <button disabled={!pagination.hasMore} onClick={() => setPage(page + 1)}>Next →</button>
    </div>
  );
}

function Table({ state, columns, rows, onRowClick, empty }) {
  if (state.loading) return <p className="adm-note">Loading…</p>;
  if (state.error) return <p className="adm-error">{state.error}</p>;
  if (rows.length === 0) return <p className="adm-note">{empty}</p>;
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>{columns.map((c) => <th key={c.label}>{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id || row.id} className={onRowClick ? "clickable" : ""} onClick={() => onRowClick?.(row)}>
              {columns.map((c) => <td key={c.label}>{c.render(row)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────── overview ───────── */

function Overview() {
  const { loading, error, data } = useAdminData("/admin/stats", {});
  if (loading) return <p className="adm-note">Loading…</p>;
  if (error) return <p className="adm-error">{error}</p>;

  const cards = [
    ["Total users", data.users.total, `${data.users.newThisWeek} new this week`],
    ["Farmers", data.users.farmers, ""],
    ["Traders", data.users.traders, ""],
    ["Crops listed", data.crops.total, `${data.crops.active} active · ${data.crops.sold} sold`],
    ["Offers", data.offers.total, `${data.offers.pending} pending`],
    ["Accepted offers", data.offers.accepted, `${data.offers.rejected} rejected`]
  ];

  return (
    <div className="adm-cards">
      {cards.map(([label, value, sub]) => (
        <div className="adm-card" key={label}>
          <div className="adm-card-label">{label}</div>
          <div className="adm-card-value">{value}</div>
          <div className="adm-card-sub">{sub || "\u00A0"}</div>
        </div>
      ))}
    </div>
  );
}

/* ───────── users + one user's full details ───────── */

function Detail({ label, value }) {
  return (
    <div className="adm-detail">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

function UserDetails({ userId, onClose }) {
  const { loading, error, data } = useAdminData(`/admin/users/${userId}`, {});
  const u = data?.user;

  const cropCols = [
    { label: "Crop", render: (c) => c.name },
    { label: "Category", render: (c) => c.category },
    { label: "Qty (KG)", render: (c) => c.quantity },
    { label: "Price", render: (c) => fmtMoney(c.price) },
    { label: "Status", render: (c) => <Status value={c.status} /> },
    { label: "Listed", render: (c) => fmtDate(c.createdAt) }
  ];

  const offerCols = [
    { label: "Crop", render: (o) => o.cropName },
    { label: u?.role === "farmer" ? "From trader" : "To farmer", render: (o) => (u?.role === "farmer" ? `${o.traderName} (${o.traderCode || "—"})` : `${o.farmerName || "—"} (${o.farmerId})`) },
    { label: "Offer", render: (o) => `${fmtMoney(o.offerPrice)} × ${o.quantity} KG` },
    { label: "Status", render: (o) => <Status value={o.status} /> },
    { label: "Date", render: (o) => fmtDate(o.createdAt) }
  ];

  return (
    <div className="adm-overlay" onClick={onClose}>
      <div className="adm-drawer" onClick={(e) => e.stopPropagation()}>
        <button className="adm-close" onClick={onClose} aria-label="Close">✕</button>

        {loading && <p className="adm-note">Loading…</p>}
        {error && <p className="adm-error">{error}</p>}

        {u && (
          <>
            <h2>{u.name} <Status value={u.role} /></h2>
            <p className="adm-sub">{u.userCode} · joined {fmtDate(u.joinedAt)}</p>

            <h3>Contact</h3>
            <div className="adm-grid">
              <Detail label="Email" value={u.email} />
              <Detail label="Mobile" value={u.mobile ? `${u.mobile}${u.mobileVerified ? " ✓ verified" : " (not verified)"}` : ""} />
              <Detail label="Sign-up method" value={u.signupMethod} />
            </div>

            <h3>Personal</h3>
            <div className="adm-grid">
              <Detail label="Gender" value={u.gender} />
              <Detail label="Date of birth" value={u.dob} />
              {u.role === "farmer" && <Detail label="Ration card" value={u.rationCard} />}
            </div>

            <h3>Address</h3>
            <div className="adm-grid">
              <Detail label="Address" value={u.address} />
              {u.role === "farmer" && <Detail label="Village" value={u.village} />}
              {u.role === "farmer" && <Detail label="Taluka" value={u.taluka} />}
              <Detail label="District" value={u.district} />
              <Detail label="State" value={u.state} />
              <Detail label="Pincode" value={u.pincode} />
            </div>

            {u.role === "farmer" && (
              <>
                <h3>Crops listed ({data.crops.length})</h3>
                <Table state={{}} columns={cropCols} rows={data.crops} empty="No crops listed." />
              </>
            )}

            <h3>{u.role === "farmer" ? "Offers received" : "Offers made"} ({data.offers.length})</h3>
            <Table state={{}} columns={offerCols} rows={data.offers} empty="No offers." />
          </>
        )}
      </div>
    </div>
  );
}

function UsersTab() {
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const q = useDebounced(search);

  const state = useAdminData("/admin/users", { role, q, page, limit: 15 });
  const rows = state.data?.users || [];

  const columns = [
    { label: "ID", render: (u) => u.userCode },
    { label: "Name", render: (u) => u.name },
    { label: "Role", render: (u) => <Status value={u.role} /> },
    { label: "Email", render: (u) => u.email },
    { label: "Mobile", render: (u) => u.mobile || "—" },
    { label: "District", render: (u) => u.district || "—" },
    { label: "Joined", render: (u) => fmtDate(u.joinedAt) }
  ];

  return (
    <>
      <div className="adm-toolbar">
        <input
          placeholder="Search name, email, mobile, ID, district…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All roles</option>
          <option value="farmer">Farmers</option>
          <option value="trader">Traders</option>
        </select>
      </div>

      <Table state={state} columns={columns} rows={rows} onRowClick={(u) => setOpenId(u.id)} empty="No users found." />
      <Pager pagination={state.data?.pagination} page={page} setPage={setPage} />

      {openId && <UserDetails userId={openId} onClose={() => setOpenId(null)} />}
    </>
  );
}

/* ───────── all crops / all offers ───────── */

function CropsTab() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const state = useAdminData("/admin/crops", { status, q, page, limit: 15 });

  const columns = [
    { label: "Crop", render: (c) => c.name },
    { label: "Category", render: (c) => c.category },
    { label: "Farmer", render: (c) => `${c.farmerName || "—"} (${c.farmerId})` },
    { label: "Village", render: (c) => c.farmerVillage || "—" },
    { label: "Qty (KG)", render: (c) => c.quantity },
    { label: "Price", render: (c) => fmtMoney(c.price) },
    { label: "Status", render: (c) => <Status value={c.status} /> },
    { label: "Listed", render: (c) => fmtDate(c.createdAt) }
  ];

  return (
    <>
      <div className="adm-toolbar">
        <input placeholder="Search crop, farmer, ID…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Sold">Sold</option>
        </select>
      </div>
      <Table state={state} columns={columns} rows={state.data?.crops || []} empty="No crops found." />
      <Pager pagination={state.data?.pagination} page={page} setPage={setPage} />
    </>
  );
}

function OffersTab() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);
  const state = useAdminData("/admin/offers", { status, q, page, limit: 15 });

  const columns = [
    { label: "Crop", render: (o) => o.cropName },
    { label: "Trader", render: (o) => `${o.traderName} (${o.traderCode || "—"})` },
    { label: "Farmer", render: (o) => `${o.farmerName || "—"} (${o.farmerId})` },
    { label: "Offer", render: (o) => `${fmtMoney(o.offerPrice)} × ${o.quantity} KG` },
    { label: "Status", render: (o) => <Status value={o.status} /> },
    { label: "Date", render: (o) => fmtDate(o.createdAt) }
  ];

  return (
    <>
      <div className="adm-toolbar">
        <input placeholder="Search crop, trader, farmer, ID…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>
      <Table state={state} columns={columns} rows={state.data?.offers || []} empty="No offers found." />
      <Pager pagination={state.data?.pagination} page={page} setPage={setPage} />
    </>
  );
}

/* ───────── page shell ───────── */

const TABS = [
  ["overview", "Overview"],
  ["users", "Users"],
  ["crops", "Crops"],
  ["offers", "Offers"]
];

function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [admin] = useState(() => getStoredUser());
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="adm-page notranslate" translate="no">
      <aside className="adm-sidebar">
        <h2>🌱 Krushi Seva</h2>
        <p className="adm-role">Admin panel</p>

        <nav>
          {TABS.map(([id, label]) => (
            <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>

        <button className="adm-logout" onClick={logout}>Logout</button>
        <div className="adm-id">{admin?.userCode || "ADMIN"}</div>
      </aside>

      <main className="adm-main">
        <h1>{TABS.find(([id]) => id === tab)[1]}</h1>
        {tab === "overview" && <Overview />}
        {tab === "users" && <UsersTab />}
        {tab === "crops" && <CropsTab />}
        {tab === "offers" && <OffersTab />}
      </main>
    </div>
  );
}

export default AdminDashboard;
