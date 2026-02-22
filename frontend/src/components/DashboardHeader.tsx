"use client";

import ThemeSelector from "./ThemeSelector";

interface DashboardHeaderProps {
  total: number;
  done: number;
  pending: number;
}

export default function DashboardHeader({ total, done, pending }: DashboardHeaderProps) {
  return (
    <>
      <ThemeSelector />
      <header className="dashboard-header">
        <h1 className="dashboard-title">
          <span className="plane-icon">✈️</span>
          Todo Dashboard
        </h1>
        <div className="dashboard-divider" />
        <p className="dashboard-subtitle">Flight Operations Control</p>
      </header>

      <div className="status-bar">
        <span className="status-bar-item">
          Total <span className="status-bar-value">{total}</span>
        </span>
        <span className="status-bar-dot">·</span>
        <span className="status-bar-item">
          Done <span className="status-bar-value">{done}</span>
        </span>
        <span className="status-bar-dot">·</span>
        <span className="status-bar-item">
          Pending <span className="status-bar-value">{pending}</span>
        </span>
      </div>
    </>
  );
}
