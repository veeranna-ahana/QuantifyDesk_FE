import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import Cookies from "js-cookie";
import { useDispatch, useSelector } from "react-redux";
import { releaseAllTabLeases } from "@/hooks/useSingleActiveTab";

import { Avatar } from "@/components/ui/Avatar";
import { logoutUser } from "@/store/slices/authSlice";

import styles from "./AppHeader.module.css";

// Where the user lands after signing out (same portal the session-expired screen uses).
const PORTAL_URL = import.meta.env.VITE_MYAHANA_PORTAL_URL || "/";

export function AppHeader() {
  const dispatch = useDispatch();
  const reduxUser = useSelector((state) => state.auth?.user);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  let user = reduxUser;
  if (!user) {
    try {
      user = JSON.parse(Cookies.get("user") || "null");
    } catch {
      user = null;
    }
  }
  const uName =
    user?.emp_name || localStorage.getItem("userName") || "Kusum G G";
  const uEmpId = user?.emp_id || localStorage.getItem("emp_id") || "AS03363";
  const uRole = user?.role || localStorage.getItem("role") || "";

  // Close the menu on outside click or Escape
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = () => {
    setOpen(false);
    try {
      localStorage.removeItem("role");
      localStorage.removeItem("userName");
      localStorage.removeItem("selectedRole");
    } catch {
      // storage unavailable — the reducer below still clears the rest
    }
    // Clears cookie + token + redux state (reducer also tries window.close())
    dispatch(logoutUser());
    // Fallback for tabs the browser won't let us close: go back to the portal
    releaseAllTabLeases();
    window.location.href = PORTAL_URL;
  };

  return (
    <header className={styles.header}>
      <div ref={menuRef} style={{ position: "relative" }}>
        <button
          type="button"
          className={styles.account}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            padding: 0,
          }}
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <Avatar size="lg" className={styles.avatar} />
          <span className={styles.accountText}>
            <span className={styles.name}>{uName}</span>
            <span className={styles.employeeId}>{uEmpId}</span>
          </span>
          <ChevronDown
            className={styles.accountChevron}
            style={{
              transition: "transform 0.2s ease",
              transform: open ? "rotate(180deg)" : "none",
            }}
            aria-hidden="true"
          />
        </button>

        {open && (
          <div className="app-header-dropdown" role="menu">
            <div className="app-header-dropdown-header">
              <div className="app-header-dropdown-name">{uName}</div>
              <div className="app-header-dropdown-emp-id">{uEmpId}</div>
              {uRole && <div className="app-header-dropdown-role">{uRole}</div>}
            </div>
            <button
              type="button"
              role="menuitem"
              className="app-header-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default AppHeader;
