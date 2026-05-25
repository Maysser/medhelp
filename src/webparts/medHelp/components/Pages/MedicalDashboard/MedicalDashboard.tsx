/* eslint-disable */
import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import { Spinner, SpinnerSize } from "@fluentui/react";
import { Activity, Brain, MapPin, Stethoscope, Users, TrendingUp } from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { EmptyState } from "../../Shared/EmptyState";
import { SharePointService } from "../../../services/SharePointService";
import { IAnomaly, IXRay, ReviewStatus } from "../../../models";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend
} from "recharts";

export const MedicalDashboard: React.FC = () => {
  const { user } = useApp();
  const isDoctor = user.role === "Doctor";

  const [anomalies, setAnomalies] = useState<IAnomaly[]>([]);
  const [xrays, setXrays] = useState<IXRay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setLoading(true);
      try {
        const [anomaliesData, xraysData] = await Promise.all([
          SharePointService.getAllAnomalies(),
          SharePointService.getXRays("Doctor", 0)
        ]);
        setAnomalies(anomaliesData);
        setXrays(xraysData);
      } catch (e) {
        console.error("[MedicalDashboard]", e);
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  }, []);

  // ============ SECTION 1 : AI Performance ============
  const iaPerf = useMemo(() => {
    const total = anomalies.length;
    const confirmed = anomalies.filter(a => a.ReviewStatus === ReviewStatus.Confirmed).length;
    const rejected = anomalies.filter(a => a.ReviewStatus === ReviewStatus.Rejected).length;
    const pending = anomalies.filter(a => a.ReviewStatus === ReviewStatus.PendingReview).length;
    const confirmationRate = total > 0 ? Math.round((confirmed / total) * 100) : 0;
    const errorRate = total > 0 ? Math.round((rejected / total) * 100) : 0;
    const avgConfidence = total > 0
      ? Math.round(anomalies.reduce((sum, a) => sum + (a.ConfidenceScore || 0), 0) / total)
      : 0;
    const validationData = [
      { name: "Confirmed", value: confirmed, color: "#107C10" },
      { name: "Rejected",  value: rejected,  color: "#A4262C" },
      { name: "Pending",   value: pending,   color: "#FFB900" }
    ].filter(d => d.value > 0);
    return { total, confirmed, rejected, pending, confirmationRate, errorRate, avgConfidence, validationData };
  }, [anomalies]);

  // ============ SECTION 2 : Top AI Observations ============
  const topObservations = useMemo(() => {
    const counts: { [key: string]: number } = {};
    anomalies.forEach(a => {
      const key = a.Title || "Unknown";
      const shortTitle = key.length > 45 ? key.substring(0, 45) + "..." : key;
      counts[shortTitle] = (counts[shortTitle] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
  }, [anomalies]);

  // ============ SECTION 3 : Epidemiology ============
  const epidemio = useMemo(() => {
    const ageGroups = ["0-20", "21-40", "41-60", "61-80", "80+"];
    const getAgeGroup = (age?: number): string => {
      if (!age) return "Unknown";
      if (age <= 20) return "0-20";
      if (age <= 40) return "21-40";
      if (age <= 60) return "41-60";
      if (age <= 80) return "61-80";
      return "80+";
    };
    const xrayMap: { [id: number]: IXRay } = {};
    xrays.forEach(x => { xrayMap[x.Id] = x; });

    const heatmap: { [diag: string]: { [age: string]: number } } = {};
    anomalies.forEach(a => {
      const xray = xrayMap[a.RelatedXRayId];
      const ageGroup = getAgeGroup(xray?.PatientAge);
      const diag = a.Title ? (a.Title.length > 20 ? a.Title.substring(0, 20) + "..." : a.Title) : "Unknown";
      if (!heatmap[diag]) heatmap[diag] = {};
      heatmap[diag][ageGroup] = (heatmap[diag][ageGroup] || 0) + 1;
    });

    const topDiags = Object.entries(heatmap)
      .sort((a, b) => Object.values(b[1]).reduce((s, v) => s + v, 0) - Object.values(a[1]).reduce((s, v) => s + v, 0))
      .slice(0, 5)
      .map(([diag, ages]) => ({
        diag,
        ...ageGroups.reduce((acc, ag) => ({ ...acc, [ag]: ages[ag] || 0 }), {})
      }));

    const hommes = xrays.filter(x => x.PatientSex === "Homme" || x.PatientSex === "Male").length;
    const femmes = xrays.filter(x => x.PatientSex === "Femme" || x.PatientSex === "Female").length;
    const genderData = [
      { name: "Male",   value: hommes, color: "#0078D4" },
      { name: "Female", value: femmes, color: "#E3008C" }
    ].filter(d => d.value > 0);

    return { topDiags, ageGroups, genderData };
  }, [anomalies, xrays]);

  // ============ SECTION 4 : Anatomical ============
  const anatomical = useMemo(() => {
    const locCounts: { [key: string]: number } = {};
    anomalies.forEach(a => {
      const loc = a.LocationAnomalie || "Unspecified";
      locCounts[loc] = (locCounts[loc] || 0) + 1;
    });
    const locations = Object.entries(locCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }));
    const COLORS = ["#0078D4","#107C10","#FFB900","#A4262C","#E3008C","#605E5C","#00BCF2","#D83B01"];
    const donutData = locations.map((l, i) => ({ name: l.name, value: l.count, color: COLORS[i % COLORS.length] }));
    return { locations, donutData };
  }, [anomalies]);

  // ============ SECTION 5 : Clinical ============
  const clinical = useMemo(() => {
    const symptomCounts: { [key: string]: number } = {};
    xrays.forEach(x => {
      if (x.Symptoms) {
        const symptoms = x.Symptoms.split(/[,;]/).map(s => s.trim()).filter(s => s.length > 0);
        symptoms.forEach(s => {
          const short = s.length > 35 ? s.substring(0, 35) + "..." : s;
          symptomCounts[short] = (symptomCounts[short] || 0) + 1;
        });
      }
    });
    return Object.entries(symptomCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));
  }, [xrays]);

  if (!isDoctor) return <EmptyState variant="error" title="Access Denied" message="Only doctors can access the Medical Dashboard." />;

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", padding: "60px", backgroundColor: "white", borderRadius: "8px", boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)" }}>
      <Spinner size={SpinnerSize.large} label="Loading Medical Dashboard..." />
    </div>
  );

  const cardStyle = { backgroundColor: "white", borderRadius: "8px", padding: "20px", boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)", marginBottom: "16px" };
  const titleStyle: React.CSSProperties = { fontSize: "13px", fontWeight: 700, color: "#605E5C", margin: "0 0 16px 0", textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: "8px" };
  const sectionHeaderStyle: React.CSSProperties = { fontSize: "17px", fontWeight: 700, color: "#323130", margin: "24px 0 12px 0", display: "flex", alignItems: "center", gap: "10px", paddingBottom: "8px", borderBottom: "2px solid #0078D4" };
  const noDataStyle = { textAlign: "center" as const, color: "#A19F9D", padding: "40px", fontSize: "13px" };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

      {/* HEADER */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#323130", margin: "0 0 4px 0", display: "flex", alignItems: "center", gap: "12px" }}>
          <Activity size={28} color="#0078D4" />
          Medical Dashboard
        </h1>
        <p style={{ fontSize: "14px", color: "#605E5C", margin: 0 }}>
          {"In-depth clinical analytics — " + anomalies.length + " anomalies · " + xrays.length + " X-rays"}
        </p>
      </div>

      {/* ================================================ */}
      {/* SECTION 1 — AI Performance                       */}
      {/* ================================================ */}
      <div style={sectionHeaderStyle}>
        <Brain size={20} color="#0078D4" />
        Section 1 — AI Performance
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "16px" }}>
        {[
          { label: "Total Anomalies",      value: iaPerf.total,                     color: "#0078D4" },
          { label: "Confirmation Rate",    value: iaPerf.confirmationRate + "%",    color: "#107C10" },
          { label: "AI Error Rate",        value: iaPerf.errorRate + "%",           color: "#A4262C" },
          { label: "Avg AI Confidence",    value: iaPerf.avgConfidence + "%",       color: "#FFB900" }
        ].map((kpi, i) => (
          <div key={i} style={{ backgroundColor: "white", borderRadius: "8px", padding: "16px", boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)" }}>
            <div style={{ fontSize: "11px", color: "#605E5C", fontWeight: 500, marginBottom: "6px" }}>{kpi.label}</div>
            <div style={{ fontSize: "28px", fontWeight: 700, color: kpi.color }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <div style={cardStyle}>
        <div style={titleStyle}><Brain size={14} />Medical Validation Distribution</div>
        {iaPerf.validationData.length === 0 ? (
          <div style={noDataStyle}>No data available</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={iaPerf.validationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis fontSize={12} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {iaPerf.validationData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ================================================ */}
      {/* SECTION 2 — Top AI Observations                  */}
      {/* ================================================ */}
      <div style={sectionHeaderStyle}>
        <Stethoscope size={20} color="#0078D4" />
        Section 2 — Top AI Observations
      </div>

      <div style={cardStyle}>
        <div style={titleStyle}><TrendingUp size={14} />Top 10 most frequent AI-detected observations</div>
        {topObservations.length === 0 ? (
          <div style={noDataStyle}>No data available</div>
        ) : (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={topObservations} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
              <XAxis type="number" fontSize={11} allowDecimals={false} />
              <YAxis type="category" dataKey="name" fontSize={10} width={200} />
              <Tooltip />
              <Bar dataKey="count" fill="#0078D4" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ================================================ */}
      {/* SECTION 3 — Epidemiology                         */}
      {/* ================================================ */}
      <div style={sectionHeaderStyle}>
        <Users size={20} color="#0078D4" />
        Section 3 — Epidemiology
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div style={cardStyle}>
          <div style={titleStyle}><Brain size={14} />Observations by Age Group</div>
          {epidemio.topDiags.length === 0 ? (
            <div style={noDataStyle}>No age data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={epidemio.topDiags}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
                <XAxis dataKey="diag" fontSize={9} />
                <YAxis fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                {epidemio.ageGroups.map((ag, i) => (
                  <Bar key={ag} dataKey={ag} stackId="a" fill={["#0078D4","#107C10","#FFB900","#A4262C","#E3008C"][i]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div style={cardStyle}>
          <div style={titleStyle}><Users size={14} />Gender Distribution</div>
          {epidemio.genderData.length === 0 ? (
            <div style={noDataStyle}>No gender data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={epidemio.genderData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                  {epidemio.genderData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ================================================ */}
      {/* SECTION 4 — Anatomical                           */}
      {/* ================================================ */}
      <div style={sectionHeaderStyle}>
        <MapPin size={20} color="#0078D4" />
        Section 4 — Anatomical
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
        <div style={cardStyle}>
          <div style={titleStyle}><MapPin size={14} />Most frequent locations</div>
          {anatomical.locations.length === 0 ? (
            <div style={noDataStyle}>No location data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={anatomical.locations} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
                <XAxis type="number" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" fontSize={10} width={120} />
                <Tooltip />
                <Bar dataKey="count" fill="#107C10" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div style={cardStyle}>
          <div style={titleStyle}><MapPin size={14} />Anomaly distribution by zone</div>
          {anatomical.donutData.length === 0 ? (
            <div style={noDataStyle}>No location data available</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={anatomical.donutData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                  {anatomical.donutData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ================================================ */}
      {/* SECTION 5 — Clinical                             */}
      {/* ================================================ */}
      <div style={sectionHeaderStyle}>
        <Stethoscope size={20} color="#0078D4" />
        Section 5 — Clinical
      </div>

      <div style={cardStyle}>
        <div style={titleStyle}><TrendingUp size={14} />Most frequent symptoms</div>
        {clinical.length === 0 ? (
          <div style={noDataStyle}>No symptom data available</div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={clinical} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F2F1" />
              <XAxis type="number" fontSize={11} allowDecimals={false} />
              <YAxis type="category" dataKey="name" fontSize={10} width={160} />
              <Tooltip />
              <Bar dataKey="count" fill="#E3008C" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

    </div>
  );
};
