import * as React from "react";
import { useApp } from "../../context/AppContext";
import { NewAnalysis } from "../Pages/NewAnalysis/NewAnalysis";
import { XRayList } from "../Pages/XRayList/XRayList";
import { XRayDetails } from "../Pages/XRayDetails/XRayDetails";
import { Dashboard } from "../Pages/Dashboard/Dashboard";
import { MySchedule } from "../Pages/MySchedule/MySchedule";
import { GlobalDashboard } from "../Pages/GlobalDashboard/GlobalDashboard";
import { MedicalDashboard } from "../Pages/MedicalDashboard/MedicalDashboard";

// =====================================================
// ROUTER - TOUTES les pages sont reelles ! 
// =====================================================

const Placeholder: React.FC<{ title: string; description?: string }> = ({ title, description }) => (
  <div style={{ backgroundColor: "white", borderRadius: "8px", boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)", padding: "32px", textAlign: "center", fontFamily: "Segoe UI, sans-serif" }}>
    <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚧</div>
    <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#323130", marginBottom: "8px" }}>{title}</h2>
    <p style={{ color: "#605E5C" }}>{description || "Page en cours de developpement..."}</p>
  </div>
);

const AccessDenied: React.FC = () => (
  <div style={{ backgroundColor: "white", borderRadius: "8px", boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)", padding: "32px", textAlign: "center", fontFamily: "Segoe UI, sans-serif" }}>
    <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚫</div>
    <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#A4262C", marginBottom: "8px" }}>Access Denied</h2>
    <p style={{ color: "#605E5C" }}>This page is reserved for medical staff.</p>
  </div>
);

export const Router: React.FC = () => {
  const { user, currentPage } = useApp();
  const isDoctor = user.role === "Doctor";

  switch (currentPage) {
    case "new-analysis":
      return <NewAnalysis />;

    case "my-xrays":
    case "all-xrays":
      return <XRayList />;

    case "xray-details":
      return <XRayDetails />;

    case "dashboard":
      if (isDoctor) return <AccessDenied />;
      return <Dashboard />;

    case "my-schedule":
      return isDoctor ? <MySchedule /> : <AccessDenied />;
    case "global-dashboard":
      return isDoctor ? <GlobalDashboard /> : <AccessDenied />;
    case "medical-dashboard":
      return isDoctor ? <MedicalDashboard /> : <AccessDenied />;


    default:
      return <Placeholder title="Welcome" description="Select a page from the sidebar" />;
  }
};










