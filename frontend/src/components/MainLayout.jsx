import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import ChatBot from "./ChatBot";
import toast from "react-hot-toast";

const navGroups = [
  {
    label: "Overview",
    items: [
      { path: "/dashboard", label: "Dashboard", icon: "ti-layout-dashboard" },
      { path: "/employees", label: "Employees", icon: "ti-users" },
    ],
  },
  {
    label: "Operations",
    items: [
      { path: "/attendance", label: "Attendance", icon: "ti-calendar" },
      { path: "/stock", label: "Stock", icon: "ti-package" },
    ],
  },
  {
    label: "Finance",
    items: [
      { path: "/billing", label: "Billing", icon: "ti-credit-card" },
      { path: "/invoices", label: "Invoices", icon: "ti-file-invoice" },
      { path: "/reports", label: "Reports", icon: "ti-chart-bar" },
    ],
  },
];

const pageTitles = {
  "/dashboard": "Dashboard",
  "/employees": "Employees",
  "/attendance": "Attendance",
  "/stock": "Stock",
  "/billing": "Billing",
  "/invoices": "Invoices",
  "/reports": "Reports",
};

const MainLayout = () => {
  const { owner, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const initials =
    owner?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "OW";

  const pageTitle = pageTitles[location.pathname] || "Page";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

        .biz-layout { display: flex; min-height: 100vh; font-family: 'DM Sans', sans-serif; }

        /* Sidebar */
        .biz-sidebar {
          width: 208px; flex-shrink: 0;
          background: #0f172a;
          display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh;
        }
        .biz-brand {
          padding: 20px 18px 16px;
          border-bottom: 0.5px solid rgba(255,255,255,0.07);
        }
        .biz-logo { display: flex; align-items: center; gap: 9px; }
        .biz-logo-mark {
          width: 30px; height: 30px; border-radius: 8px;
          background: #6366f1;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px; font-weight: 600; color: #fff; letter-spacing: -0.5px;
        }
        .biz-brand-name { font-size: 16px; font-weight: 600; color: #f8fafc; letter-spacing: -0.3px; }
        .biz-brand-sub { color: #64748b; font-size: 11px; margin-top: 3px; font-family: monospace; }

        /* Nav */
        .biz-nav { flex: 1; padding: 10px; overflow-y: auto; }
        .biz-nav-label {
          font-size: 10px; font-weight: 500; color: #475569;
          letter-spacing: 0.08em; text-transform: uppercase;
          padding: 8px 8px 4px; margin-top: 4px;
        }
        .biz-link {
          display: flex; align-items: center; gap: 10px;
          padding: 8px 10px; border-radius: 7px;
          color: #64748b; font-size: 13.5px;
          text-decoration: none; margin-bottom: 1px;
          position: relative; transition: background 0.12s, color 0.12s;
        }
        .biz-link:hover { background: rgba(255,255,255,0.05); color: #94a3b8; }
        .biz-link.active { background: rgba(99,102,241,0.15); color: #c7d2fe; }
        .biz-link.active::before {
          content: ''; position: absolute;
          left: 0; top: 50%; transform: translateY(-50%);
          width: 3px; height: 18px;
          background: #6366f1; border-radius: 0 3px 3px 0;
        }
        .biz-link i { font-size: 16px; width: 20px; text-align: center; flex-shrink: 0; }

        /* Footer */
        .biz-footer {
          padding: 12px 14px;
          border-top: 0.5px solid rgba(255,255,255,0.07);
        }
        .biz-user { display: flex; align-items: center; gap: 9px; margin-bottom: 10px; }
        .biz-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          background: rgba(99,102,241,0.25);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 600; color: #a5b4fc; flex-shrink: 0;
        }
        .biz-user-name { font-size: 12.5px; color: #94a3b8; font-weight: 500; }
        .biz-user-role { font-size: 11px; color: #475569; }
        .biz-logout {
          width: 100%;
          background: rgba(220,38,38,0.1); color: #fca5a5;
          border: 0.5px solid rgba(220,38,38,0.2);
          border-radius: 7px; padding: 7px 0; cursor: pointer;
          font-size: 12.5px; font-weight: 500; font-family: 'DM Sans', sans-serif;
          display: flex; align-items: center; justify-content: center; gap: 6px;
          transition: background 0.12s, color 0.12s;
        }
        .biz-logout:hover { background: rgba(220,38,38,0.18); color: #f87171; }

        /* Main */
        .biz-main { flex: 1; display: flex; flex-direction: column; background: #f8fafc; overflow: auto; }
        .biz-topbar {
          background: #fff; border-bottom: 0.5px solid #e2e8f0;
          padding: 0 24px; height: 52px;
          display: flex; align-items: center; justify-content: space-between;
          position: sticky; top: 0; z-index: 10; flex-shrink: 0;
        }
        .biz-breadcrumb { display: flex; align-items: center; gap: 6px; }
        .biz-breadcrumb-org { font-size: 13px; color: #94a3b8; }
        .biz-breadcrumb-sep { color: #cbd5e1; font-size: 13px; }
        .biz-page-title { font-size: 14px; font-weight: 600; color: #1e293b; }
        .biz-topbar-right { display: flex; align-items: center; gap: 6px; }
        .biz-topbar-btn {
          width: 32px; height: 32px; border-radius: 7px;
          border: 0.5px solid #e2e8f0; background: #fff;
          display: flex; align-items: center; justify-content: center;
          font-size: 15px; cursor: pointer; color: #64748b;
          transition: background 0.1s;
        }
        .biz-topbar-btn:hover { background: #f1f5f9; }
        .biz-content { flex: 1; padding: 24px 28px; }
      `}</style>

      <div className="biz-layout">
        <aside className="biz-sidebar">
          <div className="biz-brand">
            <div className="biz-logo">
              <div className="biz-logo-mark">B</div>
              <div>
                <div className="biz-brand-name">BizOS</div>
              </div>
            </div>
            <div className="biz-brand-sub">
              {owner?.businessName || "Business"}
            </div>
          </div>

          <nav className="biz-nav">
            {navGroups.map(({ label, items }) => (
              <div key={label}>
                <div className="biz-nav-label">{label}</div>
                {items.map(({ path, label: itemLabel, icon }) => (
                  <NavLink
                    key={path}
                    to={path}
                    className={({ isActive }) =>
                      `biz-link${isActive ? " active" : ""}`
                    }
                  >
                    <i className={`ti ${icon}`} aria-hidden="true" />
                    {itemLabel}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="biz-footer">
            <div className="biz-user">
              <div className="biz-avatar">{initials}</div>
              <div>
                <div className="biz-user-name">{owner?.name || "Owner"}</div>
                <div className="biz-user-role">Owner</div>
              </div>
            </div>
            <button className="biz-logout" onClick={handleLogout}>
              <i
                className="ti ti-logout"
                style={{ fontSize: 14 }}
                aria-hidden="true"
              />
              Sign out
            </button>
          </div>
        </aside>

        <main className="biz-main">
          <div className="biz-topbar">
            <div className="biz-breadcrumb">
              <span className="biz-breadcrumb-org">BizOS</span>
              <span className="biz-breadcrumb-sep">
                <i className="ti ti-chevron-right" aria-hidden="true" />
              </span>
              <span className="biz-page-title">{pageTitle}</span>
            </div>
            <div className="biz-topbar-right">
              <button className="biz-topbar-btn" aria-label="Search">
                <i className="ti ti-search" aria-hidden="true" />
              </button>
              <button className="biz-topbar-btn" aria-label="Notifications">
                <i className="ti ti-bell" aria-hidden="true" />
              </button>
              <button className="biz-topbar-btn" aria-label="Settings">
                <i className="ti ti-settings" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="biz-content">
            <Outlet />
          </div>
        </main>

        <ChatBot />
      </div>
    </>
  );
};

export default MainLayout;
