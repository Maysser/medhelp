/* eslint-disable */
import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import { Spinner, SpinnerSize } from "@fluentui/react";
import {
  LayoutDashboard, FileText, AlertTriangle, CheckCircle,
  Clock, Target
} from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { KpiCard } from "../../Shared/KpiCard";
import { XRayCard } from "../../Shared/XRayCard";
import { EmptyState } from "../../Shared/EmptyState";
import { SharePointService } from "../../../services/SharePointService";
import { IXRay, IAnomaly, ProcessingStatus, Priority } from "../../../models";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from "recharts";

// =====================================================
// Dashboard - VERSION FINALE
// =====================================================
// Tableau de bord avec :
//   - 4 KPIs (Total, Critical, Completed, Still Not Reviewed)
//   - 2 graphiques (Activity Trend, Anomalies by Priority)
//   - Critical Cases (radios avec anomalie High Priority)
//   - Recent X-Rays (5 dernières)
// =====================================================

export const Dashboard: React.FC = () => {

  const { user, navigate } = useApp();
  const isDoctor = user.role === "Doctor";

  // STATE
  const [xrays, setXrays] = useState<IXRay[]>([]);
  const [anomalies, setAnomalies] = useState<IAnomaly[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // ===================================================
  // CHARGEMENT
  // ===================================================
  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setLoading(true);
      try {
        const xraysData = await SharePointService.getXRays(user.role, user.Id);
        setXrays(xraysData);
        const anomaliesData = await SharePointService.getAllAnomalies();
        setAnomalies(anomaliesData);
        console.log("[Dashboard] Loaded", xraysData.length, "xrays,", anomaliesData.length, "anomalies");
      } catch (error) {
        console.error("[Dashboard] Error:", error);
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, [user.Id, user.role]);

  // ===================================================
  // CALCUL DES 4 KPIs
  // ===================================================
  const stats = useMemo(() => {
    const total = xrays.length;

    // Critical = ProcessingStatus.Critical
    const critical = (xrays || []).filter(
      x => x.ProcessingStatus === ProcessingStatus.Critical
    ).length;

    // Completed
    const completed = (xrays || []).filter(
      x => x.ProcessingStatus === ProcessingStatus.Completed
    ).length;

    // Still Not Reviewed (remplace Pending)
    const stillNotReviewed = (xrays || []).filter(
      x => x.ProcessingStatus === ProcessingStatus.StillNotReviewed
    ).length;

    return { total, critical, completed, stillNotReviewed };
  }, [xrays]);

  // ===================================================
  // GRAPHIQUE 1 : Activity Trend (7 derniers jours)
  // ===================================================
  const activityData = useMemo(() => {
    const days: { date: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const count = xrays.filter(x => {
        const xrayDate = new Date(x.Created).toISOString().split("T")[0];
        return xrayDate === dateStr;
      }).length;
      days.push({ date: dayName, count });
    }
    return days;
  }, [xrays]);

  // ===================================================
  // GRAPHIQUE 2 : Anomalies by Priority (Pie)
  // ===================================================
  const priorityData = useMemo(() => {
    const high    = anomalies.filter(a => a.Priority === Priority.High).length;
    const medium  = anomalies.filter(a => a.Priority === Priority.Medium).length;
    const low     = anomalies.filter(a => a.Priority === Priority.Low).length;
    const routine = anomalies.filter(a => a.Priority === Priority.Routine).length;

    return [
      { name: "High",    value: high,    color: "#A4262C" },
      { name: "Medium",  value: medium,  color: "#FFB900" },
      { name: "Low",     value: low,     color: "#0078D4" },
      { name: "Routine", value: routine, color: "#605E5C" }
    ].filter(item => item.value > 0);
  }, [anomalies]);

  // ===================================================
  // CRITICAL CASES
  // → Radios ayant au moins une anomalie High Priority
  // ===================================================
  const criticalCases = useMemo(() => {
    // IDs des radios avec anomalie High Priority
    const criticalXRayIds = new Set(
      anomalies
        .filter(a => a.Priority === Priority.High)
        .map(a => a.RelatedXRayId)
    );

    return xrays
      .filter(x => criticalXRayIds.has(x.Id))
      .sort((a, b) => new Date(b.Created).getTime() - new Date(a.Created).getTime())
      .slice(0, 3);
  }, [xrays, anomalies]);

  // ===================================================
  // 5 DERNIERES RADIOS
  // ===================================================
  const recentXRays = useMemo(() => {
    return [...xrays]
      .sort((a, b) => new Date(b.Created).getTime() - new Date(a.Created).getTime())
      .slice(0, 5);
  }, [xrays]);

  // ===================================================
  // LOADING
  // ===================================================
  if (loading) {
    return (
      <div style={{
        display: "flex", justifyContent: "center", padding: "60px",
        backgroundColor: "white", borderRadius: "8px",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)"
      }}>
        <Spinner size={SpinnerSize.large} label="Loading dashboard..." />
      </div>
    );
  }

  // ===================================================
  // RENDER
  // ===================================================
  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

      {/* ============================================ */}
      {/* HEADER                                       */}
      {/* ============================================ */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{
          fontSize: "24px", fontWeight: 700, color: "#323130",
          margin: "0 0 4px 0",
          display: "flex", alignItems: "center", gap: "12px"
        }}>
          <LayoutDashboard size={28} color="#0078D4" />
          My Dashboard
        </h1>
        <p style={{ fontSize: "14px", color: "#605E5C", margin: 0 }}>
          {"Welcome, " + user.Title + ". Track your X-ray analyses."}
        </p>
      </div>

      {/* ============================================ */}
      {/* SECTION 1 : 4 KPIs                          */}
      {/* ============================================ */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
        gap: "12px", marginBottom: "24px"
      }}>
        <KpiCard
          title="Total X-Rays"
          value={stats.total}
          icon={<FileText size={20} />}
          color="primary"
        />
        <KpiCard
          title="Critical Cases"
          value={stats.critical}
          icon={<AlertTriangle size={20} />}
          color="danger"
        />
        <KpiCard
          title="Completed"
          value={stats.completed}
          icon={<CheckCircle size={20} />}
          color="success"
        />
        <KpiCard
          title="Still Not Reviewed"
          value={stats.stillNotReviewed}
          icon={<Clock size={20} />}
          color="warning"
        />
      </div>

      {/* ============================================ */}
      {/* SECTION 2 : 2 GRAPHIQUES                    */}
      {/* ============================================ */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr",
        gap: "16px", marginBottom: "24px"
      }}>

        {/* GRAPHIQUE 1 : Activity Trend */}
        <div style={{
          backgroundColor: "white", borderRadius: "8px", padding: "20px",
          boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)"
        }}>
          <h2 style={{
            fontSize: "13px", fontWeight: 700, color: "#605E5C",
            margin: "0 0 16px 0", textTransform: "uppercase", letterSpacing: "0.05em"
          }}>
            Activity Trend (7 days)
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
              <XAxis dataKey="date" stroke="#605E5C" fontSize={11} />
              <YAxis stroke="#605E5C" fontSize={11} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E1DFDD",
                  borderRadius: "4px",
                  fontSize: "12px"
                }}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#0078D4"
                strokeWidth={2}
                dot={{ fill: "#0078D4", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* GRAPHIQUE 2 : Anomalies by Priority */}
        <div style={{
          backgroundColor: "white", borderRadius: "8px", padding: "20px",
          boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)"
        }}>
          <h2 style={{
            fontSize: "13px", fontWeight: 700, color: "#605E5C",
            margin: "0 0 16px 0", textTransform: "uppercase", letterSpacing: "0.05em"
          }}>
            Anomalies by Priority
          </h2>
          {priorityData.length === 0 ? (
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              height: "220px", color: "#A19F9D", fontSize: "13px"
            }}>
              No anomalies yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%" cy="50%"
                  innerRadius={45} outerRadius={75}
                  paddingAngle={3} dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={"cell-" + index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend
                  verticalAlign="bottom" height={36}
                  iconSize={10} wrapperStyle={{ fontSize: "11px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ============================================ */}
      {/* SECTION 3 : CRITICAL CASES                  */}
      {/* Radios avec anomalie High Priority            */}
      {/* ============================================ */}
      {criticalCases.length > 0 && (
        <div style={{ marginBottom: "24px" }}>
          <h2 style={{
            fontSize: "16px", fontWeight: 600, color: "#A4262C",
            margin: "0 0 12px 0",
            display: "flex", alignItems: "center", gap: "8px"
          }}>
            <AlertTriangle size={20} />
            Critical Cases — High Priority Anomalies
          </h2>
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px"
          }}>
            {criticalCases.map(xray => (
              <XRayCard
                key={xray.Id}
                xray={xray}
                isDoctor={isDoctor}
                onClick={() => navigate("xray-details", xray.Id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ============================================ */}
      {/* SECTION 4 : RECENT X-RAYS                   */}
      {/* ============================================ */}
      <div>
        <h2 style={{
          fontSize: "16px", fontWeight: 600, color: "#323130",
          margin: "0 0 12px 0",
          display: "flex", alignItems: "center", gap: "8px"
        }}>
          <Target size={20} color="#0078D4" />
          Recent X-Rays
        </h2>
        {recentXRays.length === 0 ? (
          <EmptyState
            variant="empty"
            title="No X-rays yet"
            message="Upload your first X-ray to see it appear here."
            actionLabel="New Analysis"
            onAction={() => navigate("new-analysis")}
          />
        ) : (
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px"
          }}>
            {recentXRays.map(xray => (
              <XRayCard
                key={xray.Id}
                xray={xray}
                isDoctor={isDoctor}
                onClick={() => navigate("xray-details", xray.Id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};



