/* eslint-disable */
import * as React from "react";
import { useState, useEffect } from "react";
import {
  DefaultButton, PrimaryButton, Spinner, SpinnerSize,
  Modal, TextField, MessageBar, MessageBarType
} from "@fluentui/react";
import {
  ArrowLeft, Calendar, User, Activity, Download, FileImage,
  AlertTriangle, Stethoscope, CheckCircle, XCircle, ShieldCheck, X, ZoomIn
} from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { StatusBadge } from "../../Shared/StatusBadge";
import { AnomalyCard } from "../../Shared/AnomalyCard";
import { MedicalDisclaimer } from "../../Shared/MedicalDisclaimer";
import { EmptyState } from "../../Shared/EmptyState";
import { PriorityBadge } from "../../Shared/PriorityBadge";
import { SharePointService } from "../../../services/SharePointService";
import { IXRay, IAnomaly, ProcessingStatus, ReviewStatus } from "../../../models";
import { formatDateTime } from "../../../utils/dateFormat";

export const XRayDetails: React.FC = () => {

  const { user, selectedXRayId, navigate } = useApp();
  const isDoctor = user.role === "Doctor";

  const [xray, setXray] = useState<IXRay | null>(null);
  const [anomalies, setAnomalies] = useState<IAnomaly[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [requesting, setRequesting] = useState<boolean>(false);
  const [reviewRequested, setReviewRequested] = useState<boolean>(false);
  const [isImageZoomed, setIsImageZoomed] = useState<boolean>(false);
  const [doctorNote, setDoctorNote] = useState<string>("");
  const [decisions, setDecisions] = useState<{ [key: number]: ReviewStatus }>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);
  const [reportUrl, setReportUrl] = useState<string | undefined>(undefined);
  const [message, setMessage] = useState<{ text: string; type: MessageBarType } | null>(null);

  useEffect(() => {
    const loadData = async (): Promise<void> => {
      setLoading(true);
      try {
        const xrayData = await SharePointService.getXRayById(selectedXRayId);
        setXray(xrayData);
        if (xrayData) {
          setReviewRequested(xrayData?.ReviewRequested || false);
        const anomaliesData = await SharePointService.getAnomalies(selectedXRayId);
          const existingReportUrl = await SharePointService.getReportUrl(selectedXRayId);
          setReportUrl(existingReportUrl);
          setAnomalies(anomaliesData);
          const init: { [key: number]: ReviewStatus } = {};
          anomaliesData.forEach((a) => { init[a.Id] = ReviewStatus.Confirmed; });
          setDecisions(init);
        }
      } catch (_err) {
        console.error("[XRayDetails]", _err);
      } finally {
        setLoading(false);
      }
    };
    if (selectedXRayId) { void loadData(); }
  }, [selectedXRayId]);

  const handleBack = (): void => navigate(isDoctor ? "all-xrays" : "my-xrays");

  const handleGenerateReport = async (): Promise<void> => {
    if (reportUrl) {
      window.open(reportUrl, "_blank");
      return;
    }
    setGeneratingReport(true);
    setMessage(null);
    try {
      const success = await SharePointService.generateReport(selectedXRayId);
      if (success) {
        setMessage({ text: "Report generated successfully! It will be available shortly.", type: MessageBarType.success });
        setTimeout(async () => {
          const url = await SharePointService.getReportUrl(selectedXRayId);
          setReportUrl(url);
        }, 5000);
      } else {
        setMessage({ text: "Report generation failed. Please try again.", type: MessageBarType.error });
      }
    } catch (_e) {
      setMessage({ text: "An error occurred.", type: MessageBarType.error });
    } finally {
      setGeneratingReport(false);
    }
  };

  const openVerifyModal = (): void => {
    const init: { [key: number]: ReviewStatus } = {};
    anomalies.forEach((a) => { init[a.Id] = ReviewStatus.Confirmed; });
    setDecisions(init);
    setDoctorNote("");
    setIsModalOpen(true);
  };

  const closeModal = (): void => {
    setIsImageZoomed(false);
    setIsModalOpen(false);
    setDoctorNote("");
  };

  const toggleDecision = (id: number, d: ReviewStatus): void => {
    setDecisions((prev) => ({ ...prev, [id]: d }));
  };

  // Demande de verification par le patient
  const handleRequestReview = async (): Promise<void> => {
    if (!xray) return;
    setRequesting(true);
    try {
      const success = await SharePointService.requestReview(xray.Id);
      if (success) {
        setReviewRequested(true);
        setMessage({ text: "Review requested successfully ! The doctor will be notified.", type: MessageBarType.success });
      } else {
        setMessage({ text: "Failed to request review.", type: MessageBarType.error });
      }
    } catch (_error) {
      setMessage({ text: "An error occurred.", type: MessageBarType.error });
    } finally {
      setRequesting(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleValidate = async (): Promise<void> => {
    if (!xray) return;
    setSubmitting(true);
    try {
      const anomalyDecisions = Object.keys(decisions).map((k) => ({
        anomalyId: parseInt(k),
        decision: decisions[parseInt(k)]
      }));
      const success = await SharePointService.markAsReviewed(xray.Id, doctorNote, anomalyDecisions, user.Id);
      if (success) {
        setMessage({ text: "Verification validated successfully!", type: MessageBarType.success });
        closeModal();
        const updated = await SharePointService.getXRayById(selectedXRayId);
        setXray(updated);
        const updatedAnomalies = await SharePointService.getAnomalies(selectedXRayId);
        setAnomalies(updatedAnomalies);
      } else {
        setMessage({ text: "Validation failed. Please try again.", type: MessageBarType.error });
      }
    } catch (_err) {
      setMessage({ text: "An error occurred.", type: MessageBarType.error });
    } finally {
      setSubmitting(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const getPriorityBorder = (p: string): string => {
    if (p === "High") return "#A4262C";
    if (p === "Medium") return "#FFB900";
    return "#E1DFDD";
  };

  if (loading) {
    return (
      <div style={{
        backgroundColor: "white", borderRadius: "8px", padding: "60px",
        display: "flex", flexDirection: "column", alignItems: "center",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)", fontFamily: "Segoe UI, sans-serif"
      }}>
        <Spinner size={SpinnerSize.large} label="Loading X-ray from SharePoint..." />
      </div>
    );
  }

  if (!xray) {
    return (
      <EmptyState variant="error" title="X-Ray not found"
        message="The selected X-ray could not be loaded."
        actionLabel="Back to list" onAction={handleBack} />
    );
  }

  const isStillNotReviewed = xray.ProcessingStatus === ProcessingStatus.StillNotReviewed;
  const isCompleted = xray.ProcessingStatus === ProcessingStatus.Completed;

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

      {/* ================================================ */}
      {/* ZOOM IMAGE — AU DESSUS DE TOUT (z-index max)     */}
      {/* ================================================ */}
      {isImageZoomed && xray.ThumbnailUrl && (
        <div
          onClick={() => setIsImageZoomed(false)}
          style={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(0,0,0,0.95)",
            zIndex: 1000000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "zoom-out"
          }}
        >
          {/* Bouton fermer */}
          <button
            onClick={(e) => { e.stopPropagation(); setIsImageZoomed(false); }}
            style={{
              position: "fixed",
              top: "24px", right: "24px",
              background: "rgba(255,255,255,0.15)",
              border: "2px solid rgba(255,255,255,0.3)",
              borderRadius: "50%",
              width: "48px", height: "48px",
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "white", zIndex: 1000001
            }}
          >
            <X size={24} />
          </button>

          {/* Image centrée */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "relative",
              maxWidth: "92vw", maxHeight: "92vh",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}
          >
            <img
              src={xray.ThumbnailUrl}
              alt={xray.Name}
              style={{
                maxWidth: "92vw",
                maxHeight: "88vh",
                objectFit: "contain",
                borderRadius: "8px",
                boxShadow: "0 0 60px rgba(0,0,0,0.5)"
              }}
            />
          </div>

          {/* Nom du fichier en bas */}
          <div style={{
            position: "fixed",
            bottom: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "rgba(0,0,0,0.7)",
            color: "white",
            padding: "10px 24px",
            borderRadius: "20px",
            fontSize: "13px",
            whiteSpace: "nowrap"
          }}>
            {xray.Name}
          </div>

          {/* Hint click to close */}
          <div style={{
            position: "fixed",
            top: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "rgba(0,0,0,0.5)",
            color: "rgba(255,255,255,0.7)",
            padding: "6px 16px",
            borderRadius: "12px",
            fontSize: "12px"
          }}>
            Click anywhere to close
          </div>
        </div>
      )}

      {/* ================================================ */}
      {/* POPUP VERIFICATION MEDECIN                       */}
      {/* ================================================ */}
      <Modal
        isOpen={isModalOpen}
        onDismiss={closeModal}
        isBlocking={false}
        styles={{
          main: {
            borderRadius: "12px",
            overflow: "hidden",
            minWidth: "560px",
            maxWidth: "660px",
            maxHeight: "88vh",
            boxShadow: "0 8px 40px rgba(0,0,0,0.25)"
          },
          scrollableContent: {
            maxHeight: "88vh",
            overflowY: "auto"
          }
        }}
      >
        <div style={{ fontFamily: "Segoe UI, sans-serif", position: "relative" }}>

          {/* ZOOM IMAGE DANS LE MODAL - AU DESSUS DU CONTENU */}
          {isImageZoomed && xray.ThumbnailUrl && (
            <div
              onClick={() => setIsImageZoomed(false)}
              style={{
                position: "absolute",
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: "rgba(0,0,0,0.95)",
                zIndex: 9999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "zoom-out",
                borderRadius: "12px"
              }}
            >
              {/* Bouton fermer */}
              <button
                onClick={(e) => { e.stopPropagation(); setIsImageZoomed(false); }}
                style={{
                  position: "absolute",
                  top: "16px", right: "16px",
                  background: "rgba(255,255,255,0.2)",
                  border: "2px solid rgba(255,255,255,0.4)",
                  borderRadius: "50%",
                  width: "40px", height: "40px",
                  cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white", zIndex: 10000
                }}
              >
                <X size={20} />
              </button>

              {/* Image plein modal */}
              <img
                src={xray.ThumbnailUrl}
                alt={xray.Name}
                onClick={(e) => e.stopPropagation()}
                style={{
                  maxWidth: "95%",
                  maxHeight: "85%",
                  objectFit: "contain",
                  borderRadius: "6px"
                }}
              />

              {/* Hint fermer */}
              <div style={{
                position: "absolute",
                bottom: "16px",
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "rgba(255,255,255,0.15)",
                color: "rgba(255,255,255,0.8)",
                padding: "6px 16px",
                borderRadius: "12px",
                fontSize: "12px",
                whiteSpace: "nowrap"
              }}>
                Click anywhere to close
              </div>
            </div>
          )}

          {/* HEADER BLEU */}
          <div style={{
            backgroundColor: "#0078D4", padding: "20px 24px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            position: "sticky", top: 0, zIndex: 10
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <ShieldCheck size={22} color="white" />
              <div>
                <h2 style={{ fontSize: "16px", fontWeight: 700, color: "white", margin: 0 }}>
                  Doctor Verification
                </h2>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.8)", margin: 0 }}>
                  {xray.Name}
                </p>
              </div>
            </div>
            <button
              onClick={closeModal}
              style={{
                background: "rgba(255,255,255,0.2)", border: "none",
                borderRadius: "50%", width: "34px", height: "34px",
                cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", color: "white"
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* BODY */}
          <div style={{ padding: "24px" }}>

            {/* IMAGE RADIO MINIATURE CLIQUABLE */}
            {xray.ThumbnailUrl && (
              <div style={{ marginBottom: "20px" }}>
                <p style={{
                  fontSize: "11px", color: "#605E5C",
                  margin: "0 0 8px 0",
                  textTransform: "uppercase", fontWeight: 600,
                  letterSpacing: "0.05em",
                  display: "flex", alignItems: "center", gap: "6px"
                }}>
                  <ZoomIn size={12} />
                  X-Ray Image — Click to zoom
                </p>
                <div
                  onClick={() => { setIsImageZoomed(true); }}
                  style={{
                    backgroundColor: "#0D0D0D",
                    borderRadius: "8px",
                    overflow: "hidden",
                    cursor: "zoom-in",
                    height: "180px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                    border: "2px solid #2D2D2D",
                    transition: "border-color 0.15s"
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "#0078D4";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.borderColor = "#2D2D2D";
                  }}
                >
                  <img
                    src={xray.ThumbnailUrl}
                    alt={xray.Name}
                    style={{
                      maxWidth: "100%",
                      height: "100%",
                      objectFit: "contain"
                    }}
                  />
                  {/* Overlay zoom hint */}
                  <div style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(0,0,0,0)",
                    transition: "background-color 0.2s"
                  }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(0,120,212,0.15)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLDivElement).style.backgroundColor = "rgba(0,0,0,0)";
                    }}
                  >
                    <div style={{
                      backgroundColor: "rgba(0,120,212,0.85)",
                      borderRadius: "8px",
                      padding: "10px 20px",
                      color: "white",
                      fontSize: "13px",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      opacity: 0,
                      transition: "opacity 0.2s"
                    }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.opacity = "1";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.opacity = "0";
                      }}
                    >
                      <ZoomIn size={16} />
                      Click to zoom
                    </div>
                  </div>

                  {/* Badge permanent coin bas droit */}
                  <div style={{
                    position: "absolute",
                    bottom: "8px", right: "8px",
                    backgroundColor: "rgba(0,0,0,0.65)",
                    borderRadius: "4px",
                    padding: "3px 10px",
                    color: "white",
                    fontSize: "11px",
                    display: "flex", alignItems: "center", gap: "4px"
                  }}>
                    <ZoomIn size={10} />
                    Zoom
                  </div>
                </div>
              </div>
            )}

            {/* ANOMALIES */}
            <h3 style={{
              fontSize: "13px", fontWeight: 700, color: "#605E5C",
              textTransform: "uppercase", letterSpacing: "0.05em",
              margin: "0 0 14px 0",
              display: "flex", alignItems: "center", gap: "8px"
            }}>
              <AlertTriangle size={14} />
              {"AI IA Diagnostics (" + anomalies.length + ")"}
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
              {anomalies.map((anomaly) => (
                <div key={anomaly.Id} style={{
                  borderRadius: "8px",
                  border: "1px solid #E1DFDD",
                  borderLeft: "4px solid " + getPriorityBorder(anomaly.Priority),
                  overflow: "hidden", backgroundColor: "white"
                }}>
                  {/* Info anomalie */}
                  <div style={{ padding: "12px 16px", backgroundColor: "#FAFAFA" }}>
                    <div style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "flex-start", marginBottom: "6px"
                    }}>
                      <div style={{ flex: 1, marginRight: "8px" }}>
                        <p style={{ fontSize: "13px", fontWeight: 600, color: "#201F1E", margin: "0 0 2px 0" }}>
                          {anomaly.Anomaly || anomaly.Title}
                        </p>
                        <p style={{ fontSize: "11px", color: "#605E5C", margin: 0 }}>
                          {"AI Confidence: " + anomaly.ConfidenceScore + "%"}
                          {anomaly.LocationAnomalie ? " | " + anomaly.LocationAnomalie : ""}
                        </p>
                      </div>
                      <PriorityBadge priority={anomaly.Priority} />
                    </div>
                    {anomaly.Explanation && (
                      <p style={{ fontSize: "12px", color: "#323130", margin: "6px 0 0 0", lineHeight: "1.4" }}>
                        {anomaly.Explanation}
                      </p>
                    )}
                  </div>

                  {/* Accept / Reject */}
                  <div style={{
                    padding: "10px 16px", backgroundColor: "white",
                    display: "flex", gap: "8px", borderTop: "1px solid #F3F2F1",
                    alignItems: "center"
                  }}>
                    <button
                      onClick={() => toggleDecision(anomaly.Id, ReviewStatus.Confirmed)}
                      style={{
                        display: "flex", alignItems: "center", gap: "6px",
                        padding: "6px 18px", borderRadius: "4px",
                        border: "1.5px solid",
                        borderColor: decisions[anomaly.Id] === ReviewStatus.Confirmed ? "#107C10" : "#E1DFDD",
                        backgroundColor: decisions[anomaly.Id] === ReviewStatus.Confirmed ? "#DFF6DD" : "white",
                        color: decisions[anomaly.Id] === ReviewStatus.Confirmed ? "#107C10" : "#605E5C",
                        cursor: "pointer", fontSize: "12px", fontWeight: 600
                      }}
                    >
                      <CheckCircle size={14} />
                      Accept
                    </button>
                    <button
                      onClick={() => toggleDecision(anomaly.Id, ReviewStatus.Rejected)}
                      style={{
                        display: "flex", alignItems: "center", gap: "6px",
                        padding: "6px 18px", borderRadius: "4px",
                        border: "1.5px solid",
                        borderColor: decisions[anomaly.Id] === ReviewStatus.Rejected ? "#A4262C" : "#E1DFDD",
                        backgroundColor: decisions[anomaly.Id] === ReviewStatus.Rejected ? "#FDE7E9" : "white",
                        color: decisions[anomaly.Id] === ReviewStatus.Rejected ? "#A4262C" : "#605E5C",
                        cursor: "pointer", fontSize: "12px", fontWeight: 600
                      }}
                    >
                      <XCircle size={14} />
                      Reject
                    </button>
                    {/* Indicateur decision actuelle */}
                    <span style={{
                      marginLeft: "auto",
                      fontSize: "11px",
                      fontWeight: 600,
                      color: decisions[anomaly.Id] === ReviewStatus.Confirmed ? "#107C10" : "#A4262C"
                    }}>
                      {decisions[anomaly.Id] === ReviewStatus.Confirmed ? "✓ Accepted" : "✗ Rejected"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* AVIS MEDECIN */}
            <h3 style={{
              fontSize: "13px", fontWeight: 700, color: "#605E5C",
              textTransform: "uppercase", letterSpacing: "0.05em",
              margin: "0 0 12px 0",
              display: "flex", alignItems: "center", gap: "8px"
            }}>
              <Stethoscope size={14} />
              {"Doctor's Opinion"}
            </h3>
            <TextField
              multiline rows={4}
              value={doctorNote}
              onChange={(_, val) => setDoctorNote(val || "")}
              placeholder="Write your medical assessment, recommendations, or notes... (optional)"
              styles={{ fieldGroup: { borderRadius: "6px" } }}
            />
          </div>

          {/* FOOTER */}
          <div style={{
            padding: "16px 24px",
            borderTop: "1px solid #F3F2F1",
            display: "flex", gap: "8px", justifyContent: "flex-end",
            backgroundColor: "#FAFAFA",
            position: "sticky", bottom: 0, zIndex: 10
          }}>
            <DefaultButton onClick={closeModal} disabled={submitting} text="Cancel" />
            <PrimaryButton
              onClick={handleValidate}
              disabled={submitting}
              styles={{ root: { backgroundColor: "#107C10", borderColor: "#107C10" } }}
              onRenderText={() => (
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {submitting ? <Spinner size={SpinnerSize.xSmall} /> : <ShieldCheck size={14} />}
                  Validate Verification
                </span>
              )}
            />
          </div>
        </div>
      </Modal>

      {/* ================================================ */}
      {/* PAGE PRINCIPALE                                  */}
      {/* ================================================ */}

      {/* MESSAGE */}
      {message && (
        <div style={{ marginBottom: "16px" }}>
          <MessageBar messageBarType={message.type}>{message.text}</MessageBar>
        </div>
      )}

      {/* HEADER */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px"
      }}>
        <DefaultButton
          onClick={handleBack}
          styles={{ root: { borderRadius: "4px", height: "36px" } }}
          onRenderText={() => (
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <ArrowLeft size={16} />
              Back to list
            </span>
          )}
        />
        <div style={{ display: "flex", gap: "8px" }}>
          {isDoctor && isStillNotReviewed && (
            <PrimaryButton
              onClick={openVerifyModal}
              styles={{ root: { backgroundColor: "#0078D4", borderColor: "#0078D4", height: "36px" } }}
              onRenderText={() => (
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <ShieldCheck size={16} />
                  Verify Analysis
                </span>
              )}
            />
          )}
          {/* BOUTON REQUEST REVIEW - Patient seulement */}
          {!isDoctor && isStillNotReviewed && !reviewRequested && (
            <DefaultButton
              onClick={handleRequestReview}
              disabled={requesting}
              styles={{ root: { borderColor: "#0078D4", color: "#0078D4", height: "36px" } }}
              onRenderText={() => (
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {requesting ? <Spinner size={SpinnerSize.xSmall} /> : <span>🔔</span>}
                  Request Doctor Review
                </span>
              )}
            />
          )}
          {/* BADGE REVIEW DEJA DEMANDE */}
          {!isDoctor && reviewRequested && (
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              padding: "6px 14px", borderRadius: "4px",
              backgroundColor: "#FDE7E9", color: "#A4262C",
              fontSize: "13px", fontWeight: 600, height: "36px"
            }}>
              🔔 Review Requested
            </span>
          )}

          <DefaultButton
            onClick={() => { void handleGenerateReport(); }}
            disabled={!isCompleted || generatingReport}
            styles={{
              root: {
                borderRadius: "4px", height: "36px",
                backgroundColor: reportUrl ? "#107C10" : isCompleted ? "#0078D4" : "#F3F2F1",
                color: reportUrl ? "white" : isCompleted ? "white" : "#A19F9D",
                border: "none",
                opacity: (!isCompleted && !reportUrl) ? 0.6 : 1
              }
            }}
            title={!isCompleted ? "Waiting for medical validation" : reportUrl ? "Download report" : "Generate PDF report"}
            onRenderText={() => (
              <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <Download size={16} />
                {generatingReport ? "Generating..." : reportUrl ? "Download Report" : isCompleted ? "Generate Report" : "Report Pending"}
              </span>
            )}
          />
        </div>
      </div>

      {/* TITRE + BADGES */}
      <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px", flexWrap: "wrap" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#323130", margin: 0 }}>{xray.Name}</h1>
        <StatusBadge status={xray.ProcessingStatus} />
        
      </div>

      <p style={{ fontSize: "13px", color: "#605E5C", margin: "0 0 24px 0" }}>
        {"Analyzed on " + formatDateTime(xray.Created)}
      </p>

      {/* BANNER STILL NOT REVIEWED */}
      {isStillNotReviewed && (
        <div style={{
          marginBottom: "20px", padding: "14px 20px",
          backgroundColor: "#FFF4CE", borderRadius: "8px",
          borderLeft: "4px solid #FFB900",
          display: "flex", alignItems: "center", gap: "12px"
        }}>
          <AlertTriangle size={20} color="#8E6A00" />
          <div>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "#8E6A00", margin: "0 0 2px 0" }}>
              {isDoctor
                ? "This analysis has not been reviewed yet. Please verify the AI results."
                : "This analysis is waiting for doctor review."}
            </p>
            <p style={{ fontSize: "12px", color: "#797673", margin: 0 }}>
              {isDoctor
                ? "Click 'Verify Analysis' to validate or reject the AI-detected anomalies."
                : "The doctor will review and validate the AI results shortly."}
            </p>
          </div>
        </div>
      )}

      {/* BANNER COMPLETED */}
      {isCompleted && (
        <div style={{
          marginBottom: "20px", padding: "14px 20px",
          backgroundColor: "#DFF6DD", borderRadius: "8px",
          borderLeft: "4px solid #107C10",
          display: "flex", alignItems: "center", gap: "12px"
        }}>
          <CheckCircle size={20} color="#107C10" />
          <div>
            <p style={{ fontSize: "14px", fontWeight: 600, color: "#107C10", margin: "0 0 2px 0" }}>
              Analysis verified by doctor
            </p>
            {xray.AdditionalNotes && (
              <p style={{ fontSize: "12px", color: "#323130", margin: 0 }}>
                {"Doctor note: " + xray.AdditionalNotes}
              </p>
            )}
          </div>
        </div>
      )}

      {/* GRID 2 COLONNES */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>

        {/* COLONNE GAUCHE : IMAGE PRINCIPALE */}
        <div style={{
          backgroundColor: "white", borderRadius: "8px", padding: "24px",
          boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)"
        }}>
          <h2 style={{
            fontSize: "14px", fontWeight: 700, color: "#605E5C",
            margin: "0 0 16px 0", textTransform: "uppercase", letterSpacing: "0.05em",
            display: "flex", alignItems: "center", gap: "8px"
          }}>
            <FileImage size={16} />
            Radiograph Image
          </h2>
          <div
            onClick={() => xray.ThumbnailUrl && setIsImageZoomed(true)}
            style={{
              backgroundColor: "#1B1B1B", borderRadius: "8px",
              minHeight: "400px",
              display: "flex", alignItems: "center", justifyContent: "center",
              overflow: "hidden", position: "relative",
              cursor: xray.ThumbnailUrl ? "zoom-in" : "default"
            }}
          >
            {xray.ThumbnailUrl ? (
              <React.Fragment>
                <img
                  src={xray.ThumbnailUrl}
                  alt={xray.Name}
                  style={{ maxWidth: "100%", maxHeight: "500px", objectFit: "contain" }}
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
                <div style={{
                  position: "absolute", bottom: "12px", right: "12px",
                  backgroundColor: "rgba(0,120,212,0.85)",
                  borderRadius: "6px", padding: "6px 14px",
                  color: "white", fontSize: "12px",
                  display: "flex", alignItems: "center", gap: "6px"
                }}>
                  <ZoomIn size={13} />
                  Click to zoom
                </div>
              </React.Fragment>
            ) : (
              <div style={{ textAlign: "center", color: "#FFFFFF80" }}>
                <FileImage size={64} style={{ margin: "0 auto 12px" }} />
                <p style={{ fontSize: "13px", margin: 0 }}>X-Ray image preview</p>
              </div>
            )}
          </div>
        </div>

        {/* COLONNE DROITE */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* INFOS PATIENT */}
          <div style={{
            backgroundColor: "white", borderRadius: "8px", padding: "20px",
            boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)"
          }}>
            <h2 style={{
              fontSize: "14px", fontWeight: 700, color: "#605E5C",
              margin: "0 0 12px 0", textTransform: "uppercase", letterSpacing: "0.05em",
              display: "flex", alignItems: "center", gap: "8px"
            }}>
              <User size={16} />
              Patient Information
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "13px" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#605E5C" }}>Age</span>
                <span style={{ color: "#323130", fontWeight: 600 }}>
                  {xray.PatientAge ? xray.PatientAge + " years old" : "Not provided"}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#605E5C" }}>Gender</span>
                <span style={{ color: "#323130", fontWeight: 600 }}>
                  {xray.PatientSex || "Not provided"}
                </span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "#605E5C", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Calendar size={12} /> Analysis Date
                </span>
                <span style={{ color: "#323130", fontWeight: 600 }}>{formatDateTime(xray.Created)}</span>
              </div>
              {isDoctor && xray.AuthorName && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "#605E5C" }}>Uploaded by</span>
                  <span style={{ color: "#323130", fontWeight: 600 }}>{xray.AuthorName}</span>
                </div>
              )}
            </div>
          </div>



          {/* CLINICAL INFO */}
          {(xray.Symptoms || xray.MedicalHistory || xray.AdditionalNotes) && (
            <div style={{
              backgroundColor: "white", borderRadius: "8px", padding: "20px",
              boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)"
            }}>
              <h2 style={{
                fontSize: "14px", fontWeight: 700, color: "#605E5C",
                margin: "0 0 12px 0", textTransform: "uppercase", letterSpacing: "0.05em",
                display: "flex", alignItems: "center", gap: "8px"
              }}>
                <Stethoscope size={16} />
                Clinical Information
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "13px" }}>
                {xray.Symptoms && (
                  <div>
                    <div style={{ color: "#605E5C", fontWeight: 600, marginBottom: "4px" }}>Symptoms</div>
                    <p style={{ margin: 0, color: "#323130", lineHeight: "1.4" }}>{xray.Symptoms}</p>
                  </div>
                )}
                {xray.MedicalHistory && (
                  <div>
                    <div style={{ color: "#605E5C", fontWeight: 600, marginBottom: "4px" }}>Medical History</div>
                    <p style={{ margin: 0, color: "#323130", lineHeight: "1.4" }}>{xray.MedicalHistory}</p>
                  </div>
                )}
                {xray.AdditionalNotes && (
                  <div>
                    <div style={{ color: "#605E5C", fontWeight: 600, marginBottom: "4px" }}>Additional Notes</div>
                    <p style={{ margin: 0, color: "#323130", lineHeight: "1.4" }}>{xray.AdditionalNotes}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI SUMMARY */}
          {xray.Summary && (
            <div style={{
              backgroundColor: "white", borderRadius: "8px", padding: "20px",
              boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)",
              borderLeft: "4px solid #0078D4"
            }}>
              <h2 style={{
                fontSize: "14px", fontWeight: 700, color: "#0078D4",
                margin: "0 0 12px 0", textTransform: "uppercase", letterSpacing: "0.05em",
                display: "flex", alignItems: "center", gap: "8px"
              }}>
                <Activity size={16} />
                AI Analysis Summary
              </h2>
              <p style={{ margin: 0, color: "#323130", fontSize: "13px", lineHeight: "1.5" }}>{xray.Summary}</p>
            </div>
          )}
        </div>
      </div>

      {/* MEDICAL DISCLAIMER */}
      <div style={{ marginBottom: "24px" }}>
        <MedicalDisclaimer variant={xray.ProcessingStatus === ProcessingStatus.Critical ? "critical" : "warning"} />
      </div>

      {/* IA DIAGNOSTICS */}
      <div>
        <h2 style={{
          fontSize: "18px", fontWeight: 700, color: "#323130",
          margin: "0 0 16px 0", display: "flex", alignItems: "center", gap: "8px"
        }}>
          <AlertTriangle size={20} color="#0078D4" />
          Detected Anomalies
          <span style={{
            fontSize: "13px", fontWeight: 500, color: "#605E5C",
            backgroundColor: "#F3F2F1", padding: "2px 10px", borderRadius: "9999px"
          }}>
            {anomalies.length}
          </span>
        </h2>
        {anomalies.length === 0 ? (
          <EmptyState
            variant="empty"
            title="No anomalies detected"
            message="The AI did not detect any significant anomalies in this X-ray."
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {anomalies.map((anomaly) => (
              <AnomalyCard key={anomaly.Id} anomaly={anomaly} />
            ))}
          </div>
        )}

      {/* ================================================ */}
      {/* DOCTOR'S VERDICT - visible patient seulement    */}
      {/* ================================================ */}
      {!isDoctor && isCompleted && anomalies.length > 0 && (
        <div style={{
          backgroundColor: "white", borderRadius: "8px",
          boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)",
          padding: "24px", marginTop: "24px"
        }}>
          {/* HEADER */}
          <h2 style={{
            fontSize: "18px", fontWeight: 700, color: "#107C10",
            margin: "0 0 16px 0", display: "flex", alignItems: "center", gap: "8px"
          }}>
            <span style={{ fontSize: "20px" }}>✅</span>
            Doctor's Verdict
          </h2>

          {/* AVIS GLOBAL MEDECIN */}
          {xray.AdditionalNotes && (
            <div style={{
              backgroundColor: "#DFF6DD", borderRadius: "8px",
              padding: "14px 16px", marginBottom: "16px",
              borderLeft: "4px solid #107C10"
            }}>
              <p style={{ fontSize: "12px", fontWeight: 600, color: "#107C10", margin: "0 0 4px 0" }}>
                Doctor's Global Opinion
              </p>
              <p style={{ fontSize: "14px", color: "#323130", margin: 0 }}>
                {xray.AdditionalNotes}
              </p>
            </div>
          )}

          {/* LISTE ANOMALIES AVEC VERDICT */}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {anomalies.map((anomaly) => (
              <div key={anomaly.Id} style={{
                border: "1px solid #E1DFDD", borderRadius: "8px",
                padding: "14px 16px",
                borderLeft: anomaly.ReviewStatus === "Confirmed"
                  ? "4px solid #107C10"
                  : anomaly.ReviewStatus === "Rejected"
                    ? "4px solid #A4262C"
                    : "4px solid #E1DFDD"
              }}>
                {/* TITRE + BADGE */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                  <span style={{ fontSize: "14px", fontWeight: 600, color: "#323130" }}>
                    {anomaly.Anomaly || anomaly.Title}
                  </span>
                  <span style={{
                    fontSize: "12px", fontWeight: 600, padding: "3px 10px", borderRadius: "9999px",
                    backgroundColor: anomaly.ReviewStatus === "Confirmed" ? "#DFF6DD"
                      : anomaly.ReviewStatus === "Rejected" ? "#FDE7E9" : "#F3F2F1",
                    color: anomaly.ReviewStatus === "Confirmed" ? "#107C10"
                      : anomaly.ReviewStatus === "Rejected" ? "#A4262C" : "#605E5C"
                  }}>
                    {anomaly.ReviewStatus === "Confirmed" ? "✅ Confirmed"
                      : anomaly.ReviewStatus === "Rejected" ? "❌ Rejected"
                        : "⏳ Pending"}
                  </span>
                </div>

                {/* COMMENTAIRE MEDECIN */}
                {anomaly.MedicalComment && (
                  <p style={{ fontSize: "13px", color: "#605E5C", margin: "0 0 6px 0" }}>
                    {anomaly.MedicalComment}
                  </p>
                )}

                {/* REVIEWED BY + DATE */}
                <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "#A19F9D" }}>
                  {anomaly.ReviewedBy && (
                    <span>👨‍⚕️ {anomaly.ReviewedBy}</span>
                  )}
                  {anomaly.ReviewedDates && (
                    <span>📅 {new Date(anomaly.ReviewedDates).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      </div>
    </div>
  );
};





























