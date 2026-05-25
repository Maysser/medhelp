/* eslint-disable */
import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import { Spinner, SpinnerSize } from "@fluentui/react";
import {
  BarChart2, Users, FileText, AlertTriangle, CheckCircle, Clock
} from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { KpiCard } from "../../Shared/KpiCard";
import { EmptyState } from "../../Shared/EmptyState";
import { SharePointService } from "../../../services/SharePointService";
import { IXRay, IAnomaly, ProcessingStatus, Priority } from "../../../models";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from "recharts";

export const GlobalDashboard: React.FC = () => {
  const { user } = useApp();
  const isDoctor = user.role === "Doctor";

  const [xrays, setXrays] = useState<IXRay[]>([]);
  const [anomalies, setAnomalies] = useState<IAnomaly[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setLoading(true);
      try {
        const xraysData = await SharePointService.getXRays("Doctor", 0);
        setXrays(xraysData);
        const anomaliesData = await SharePointService.getAllAnomalies();
        setAnomalies(anomaliesData);
      } catch (e) {
        console.error("[GlobalDashboard]", e);
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, []);

  // ============ KPIs ============
  const stats = useMemo(() => ({
    total:            xrays.length,
    completed:        xrays.filter(x => x.ProcessingStatus === ProcessingStatus.Completed).length,
    stillNotReviewed: xrays.filter(x => x.ProcessingStatus === ProcessingStatus.StillNotReviewed).length,
    critical:         xrays.filter(x => x.ProcessingStatus === ProcessingStatus.Critical).length,
    totalAnomalies:   anomalies.length,
    totalPatients:    new Set(xrays.map(x => x.AuthorId)).size,
  }), [xrays, anomalies]);

  // ============ DONUT GENRE H/F ============
  const genderData = useMemo(() => {
    const hommes = xrays.filter(x =>
      x.PatientSex === "Homme" || x.PatientSex === "Male" || x.PatientSex === "M"
    ).length;
    const femmes = xrays.filter(x =>
      x.PatientSex === "Femme" || x.PatientSex === "Female" || x.PatientSex === "F"
    ).length;
    const other = xrays.length - hommes - femmes;
    return [
      { name: "Homme", value: hommes, color: "#0078D4" },
      { name: "Femme", value: femmes, color: "#E3008C" },
      ...(other > 0 ? [{ name: "Autre", value: other, color: "#605E5C" }] : [])
    ].filter(d => d.value > 0);
  }, [xrays]);

  // ============ PYRAMIDE AGES ============
  const ageData = useMemo(() => {
    const groups = [
      { label: "0-20",  min: 0,  max: 20  },
      { label: "21-40", min: 21, max: 40  },
      { label: "41-60", min: 41, max: 60  },
      { label: "61-80", min: 61, max: 80  },
      { label: "80+",   min: 81, max: 999 },
    ];
    return groups.map(g => ({
      age: g.label,
      count: xrays.filter(x => x.PatientAge !== undefined && x.PatientAge >= g.min && x.PatientAge <= g.max).length
    }));
  }, [xrays]);

  // ============ ACTIVITY TREND (7 jours) ============
  const activityData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      const count = xrays.filter(x => new Date(x.Created).toISOString().split("T")[0] === dateStr).length;
      days.push({ date: dayName, count });
    }
    return days;
  }, [xrays]);

  // ============ ANOMALIES BY PRIORITY ============
  const priorityData = useMemo(() => [
    { name: "High",    value: anomalies.filter(a => a.Priority === Priority.High).length,    color: "#A4262C" },
    { name: "Medium",  value: anomalies.filter(a => a.Priority === Priority.Medium).length,  color: "#FFB900" },
    { name: "Low",     value: anomalies.filter(a => a.Priority === Priority.Low).length,     color: "#0078D4" },
    { name: "Routine", value: anomalies.filter(a => a.Priority === Priority.Routine).length, color: "#605E5C" },
  ].filter(d => d.value > 0), [anomalies]);

  // ============ STATUS DISTRIBUTION ============
  const statusData = useMemo(() => [
    { name: "Completed",        value: stats.completed,        color: "#107C10" },
    { name: "Still Not Review", value: stats.stillNotReviewed, color: "#FFB900" },
    { name: "Critical",         value: stats.critical,         color: "#A4262C" },
  ].filter(d => d.value > 0), [stats]);

  if (!isDoctor) return <EmptyState variant="error" title="Access Denied" message="Only doctors can access the Global Dashboard." />;

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", padding: "60px", backgroundColor: "white", borderRadius: "8px", boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)" }}>
      <Spinner size={SpinnerSize.large} label="Loading Global Dashboard..." />
    </div>
  );

  const cardStyle = {
    backgroundColor: "white", borderRadius: "8px", padding: "20px",
    boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)"
  };
  const titleStyle = {
    fontSize: "13px", fontWeight: 700 as const, color: "#605E5C",
    margin: "0 0 16px 0", textTransform: "uppercase" as const, letterSpacing: "0.05em"
  };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

      {/* HEADER */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#323130", margin: "0 0 4px 0", display: "flex", alignItems: "center", gap: "12px" }}>
          <BarChart2 size={28} color="#0078D4" />
          Global Dashboard
        </h1>
        <p style={{ fontSize: "14px", color: "#605E5C", margin: 0 }}>
          Global overview of all radiographies — {stats.total} X-rays analyzed
        </p>
      </div>

      {/* KPIs — 6 cartes */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "24px" }}>
        <KpiCard title="Total X-Rays"        value={stats.total}            icon={<FileText size={20} />}      color="primary"  />
        <KpiCard title="Total Patients"       value={stats.totalPatients}    icon={<Users size={20} />}         color="primary"  />
        <KpiCard title="Total Anomalies"      value={stats.totalAnomalies}   icon={<AlertTriangle size={20} />} color="warning"  />
        <KpiCard title="Completed"            value={stats.completed}        icon={<CheckCircle size={20} />}   color="success"  />
        <KpiCard title="Still Not Reviewed"   value={stats.stillNotReviewed} icon={<Clock size={20} />}         color="warning"  />
        <KpiCard title="Critical Cases"       value={stats.critical}         icon={<AlertTriangle size={20} />} color="danger"   />
      </div>

      {/* GRAPHIQUES LIGNE 1 : Activity Trend + Status Distribution */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>

        {/* Activity Trend */}
        <div style={cardStyle}>
          <h2 style={titleStyle}>Activity Trend (7 jours)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
              <XAxis dataKey="date" stroke="#605E5C" fontSize={11} />
              <YAxis stroke="#605E5C" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #E1DFDD", borderRadius: "4px", fontSize: "12px" }} />
              <Line type="monotone" dataKey="count" stroke="#0078D4" strokeWidth={2} dot={{ fill: "#0078D4", r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Status Distribution */}
        <div style={cardStyle}>
          <h2 style={titleStyle}>Status Distribution</h2>
          {statusData.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "220px", color: "#A19F9D", fontSize: "13px" }}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                  {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* GRAPHIQUES LIGNE 2 : Pyramide Ages + Donut Genre */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>

        {/* Pyramide Ages */}
        <div style={cardStyle}>
          <h2 style={titleStyle}>Répartition par Âge</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ageData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
              <XAxis type="number" stroke="#605E5C" fontSize={11} allowDecimals={false} />
              <YAxis type="category" dataKey="age" stroke="#605E5C" fontSize={11} width={45} />
              <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #E1DFDD", borderRadius: "4px", fontSize: "12px" }} />
              <Bar dataKey="count" fill="#0078D4" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Donut Genre H/F */}
        <div style={cardStyle}>
          <h2 style={titleStyle}>Répartition par Genre</h2>
          {genderData.length === 0 ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "220px", color: "#A19F9D", fontSize: "13px" }}>No gender data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={genderData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                  {genderData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* GRAPHIQUE LIGNE 3 : Anomalies by Priority (pleine largeur) */}
      <div style={cardStyle}>
        <h2 style={titleStyle}>Anomalies par Priorité</h2>
        {priorityData.length === 0 ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "220px", color: "#A19F9D", fontSize: "13px" }}>No anomalies yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {priorityData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  );
};

