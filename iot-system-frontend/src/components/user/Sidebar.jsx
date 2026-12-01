import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaBell,
  FaMicrochip,
  FaSignOutAlt,
  FaTimes,
  FaUser,
  FaRegLightbulb,
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { useTranslation } from "react-i18next";
import { LogoutAccount } from "../../api/common/authApi";
import "../../css/user/Layout.css";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { Portal } from "../common/Portal";

const MENU_ITEMS = [
  {
    key: "dashboard",
    icon: <MdDashboard size={18} />,
    path: "/user-frame-layout/dashboard-user",
  },
  {
    key: "device_notifications",
    icon: <FaBell size={16} />,
    path: "/user-frame-layout/device-notifications",
  },
  {
    key: "waiting_for_connection",
    icon: <FaMicrochip size={16} />,
    path: "/user-frame-layout/waiting-connection",
  },
  {
    key: "profile",
    icon: <FaUser size={16} />,
    path: "/user-frame-layout/profile",
  },
];

export function Sidebar({
  collapsed,
  setCollapsed,
  unreadCount = 0,
  pendingDeviceCount = 0,
}) {
  const [_error, setError] = useState("");
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showSensorInfo, setShowSensorInfo] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation("user_sidebar");

  useEffect(() => {
    if (!showSensorInfo) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setShowSensorInfo(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showSensorInfo]);

  const isActive = (path) => location.pathname === path;

  const LogoutAction = async () => {
    setShowLogoutDialog(false);
    try {
      const response = await LogoutAccount();
      response.data ? navigate("/") : setError(t("logout_error"));
    } catch (err) {
      console.log("error:", err?.message || err);
      setError(t("logout_error"));
    }
  };

  return (
    <>
      <ConfirmDialog
        open={showLogoutDialog}
        title={t("logout_confirm_title")}
        message={t("logout_confirm_message")}
        cancelLabel={t("logout_cancel")}
        confirmLabel={t("logout_confirm")}
        onCancel={() => setShowLogoutDialog(false)}
        onConfirm={LogoutAction}
      />
      {showSensorInfo && (
        <Portal>
          <div
            className="sensor-info-backdrop"
            onMouseDown={() => setShowSensorInfo(false)}
          >
            <section
              className="sensor-info-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sensor-info-title"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="sensor-info-close"
                aria-label={t("sensor_info_close")}
                onClick={() => setShowSensorInfo(false)}
              >
                <FaTimes />
              </button>
              <div className="sensor-info-eyebrow">{t("sensor_info_eyebrow")}</div>
              <h2 id="sensor-info-title">{t("sensor_info_title")}</h2>
              <p className="sensor-info-intro">{t("sensor_info_intro")}</p>

              <div className="sensor-info-section">
                <h3>{t("sensor_info_temperature_title")}</h3>
                <p>{t("sensor_info_temperature_description")}</p>
                <ul>
                  <li>{t("sensor_info_temperature_normal")}</li>
                  <li>{t("sensor_info_temperature_alert")}</li>
                </ul>
              </div>

              <div className="sensor-info-section">
                <h3>{t("sensor_info_humidity_title")}</h3>
                <p>{t("sensor_info_humidity_description")}</p>
                <ul>
                  <li>{t("sensor_info_humidity_low")}</li>
                  <li>{t("sensor_info_humidity_comfort")}</li>
                  <li>{t("sensor_info_humidity_high")}</li>
                </ul>
              </div>

              <p className="sensor-info-note">{t("sensor_info_note")}</p>
              <button
                type="button"
                className="sensor-info-done"
                onClick={() => setShowSensorInfo(false)}
              >
                {t("sensor_info_done")}
              </button>
            </section>
          </div>
        </Portal>
      )}
      <button
        type="button"
        className={`mobile-sidebar-backdrop ${collapsed ? "" : "is-open"}`}
        aria-label="Close navigation menu"
        onClick={() => setCollapsed(true)}
      />
      <aside className={`user-sidebar ${collapsed ? "collapsed" : ""}`}>
        <div className="user-sidebar-brand">
          {!collapsed && (
            <div className="user-sidebar-logo">
              <FaMicrochip size={20} />
              <span>DTECH</span>
            </div>
          )}
          <button
            type="button"
            className="user-sidebar-toggle"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? t("expand") : t("collapse")}
          >
            {collapsed ? <FaBars size={16} /> : <FaTimes size={16} />}
          </button>
        </div>

        {!collapsed && (
          <div className="user-sidebar-badge">
            <FaUser size={14} />
            <div>
              <p>{t("user")}</p>
              <span>{t("device_access")}</span>
            </div>
          </div>
        )}

        <nav className="user-sidebar-nav">
          {MENU_ITEMS.map((item) => (
            <button
              type="button"
              key={item.key}
              className={`user-sidebar-link ${
                isActive(item.path) ? "active" : ""
              }`}
              onClick={() => {
                navigate(item.path);
                if (window.innerWidth <= 767) setCollapsed(true);
              }}
              title={collapsed ? t(item.key) : ""}
            >
              <span
                className={`user-sidebar-icon ${
                  item.key === "device_notifications" && unreadCount > 0
                    ? "has-unread"
                    : ""
                }`}
              >
                {item.icon}
                {item.key === "device_notifications" && unreadCount > 0 && (
                  <span className="notification-count-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
                {item.key === "waiting_for_connection" &&
                  pendingDeviceCount > 0 && (
                    <span className="notification-count-badge">
                      {pendingDeviceCount > 99 ? "99+" : pendingDeviceCount}
                    </span>
                  )}
              </span>
              {!collapsed && <span>{t(item.key)}</span>}
            </button>
          ))}
          {!collapsed && (
            <button
              type="button"
              className="user-sidebar-sensor-info"
              onClick={() => setShowSensorInfo(true)}
            >
              <FaRegLightbulb size={13} aria-hidden="true" />
              <span>{t("sensor_info_link")}</span>
            </button>
          )}
        </nav>

        <div className="user-sidebar-footer">
          <button
            type="button"
            className="user-sidebar-logout"
            onClick={() => setShowLogoutDialog(true)}
          >
            <FaSignOutAlt size={16} />
            {!collapsed && <span>{t("logout")}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
