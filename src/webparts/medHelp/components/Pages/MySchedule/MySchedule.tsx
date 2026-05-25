/* eslint-disable */
import * as React from "react";
import { useState, useEffect } from "react";
import {
  TextField, PrimaryButton, DefaultButton, Dropdown,
  IDropdownOption, MessageBar, MessageBarType,
  Spinner, SpinnerSize, Modal
} from "@fluentui/react";
import {
  Calendar, CheckCircle, XCircle, Plus,
  Trash2, GraduationCap, BookOpen,
  Stethoscope, Presentation, Home,
  MoreHorizontal, Palmtree, AlertTriangle, X
} from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { SharePointService } from "../../../services/SharePointService";
import { ISchedule } from "../../../models";

// =====================================================
// MySchedule - Gestion disponibilite medecin
// =====================================================
// Page de gestion de disponibilite pour les medecins :
//   - Voir statut du jour (disponible ou non)
//   - Declarer des periodes d'absence via popup
//   - Voir et supprimer les absences declarees
// =====================================================

export const MySchedule: React.FC = () => {

  const { user } = useApp();
  const isDoctor = user.role === "Doctor";

  // ===================================================
  // STATE
  // ===================================================

  // Donnees
  const [schedule, setSchedule] = useState<ISchedule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAvailableToday, setIsAvailableToday] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Messages feedback
  const [message, setMessage] = useState<string>("");
  const [messageType, setMessageType] = useState<MessageBarType>(MessageBarType.success);

  // Popups
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Formulaire absence
  const [dateDebut, setDateDebut] = useState<string>("");
  const [dateFin, setDateFin] = useState<string>("");
  const [reason, setReason] = useState<string>("Other");
  const [notes, setNotes] = useState<string>("");

  // ===================================================
  // CHARGEMENT
  // ===================================================
  useEffect(() => {
    if (isDoctor) {
      loadSchedule();
    }
  }, []);

  const loadSchedule = async (): Promise<void> => {
    setLoading(true);
    try {
      const available = await SharePointService.isTodayAvailable(user.Email);
      setIsAvailableToday(available);
      const data = await SharePointService.getWeekSchedule(user.Email);
      setSchedule(data);
    } catch (_error) {
      console.error("[MySchedule] Error loading:", _error);
    } finally {
      setLoading(false);
    }
  };

  // ===================================================
  // OPTIONS RAISON
  // ===================================================
  const reasonOptions: IDropdownOption[] = [
    { key: "Annual Leave",      text: "🏖️ Annual Leave" },
    { key: "Medical Leave",     text: "🏥 Medical Leave" },
    { key: "Conference",        text: "🎓 Conference" },
    { key: "Teaching",          text: "👨‍🏫 Teaching (Faculty)" },
    { key: "Academic Activity", text: "📚 Academic Activity" },
    { key: "Personal Leave",    text: "👨‍👩‍👧 Personal Leave" },
    { key: "Other",             text: "🔄 Other" }
  ];

  // ===================================================
  // HELPERS STYLE
  // ===================================================
  const getReasonColor = (r: string): string => {
    if (r === "Teaching" || r === "Academic Activity") return "#8764B8";
    if (r === "Conference")   return "#0078D4";
    if (r === "Medical Leave") return "#A4262C";
    if (r === "Annual Leave") return "#107C10";
    if (r === "Personal Leave") return "#FFB900";
    return "#605E5C";
  };

  const getReasonBg = (r: string): string => {
    if (r === "Teaching" || r === "Academic Activity") return "#F4F0FB";
    if (r === "Conference")   return "#EFF6FC";
    if (r === "Medical Leave") return "#FDE7E9";
    if (r === "Annual Leave") return "#DFF6DD";
    if (r === "Personal Leave") return "#FFF4CE";
    return "#F3F2F1";
  };

  const getReasonIcon = (r: string): React.ReactElement => {
    if (r === "Annual Leave")      return <Palmtree size={16} />;
    if (r === "Medical Leave")     return <Stethoscope size={16} />;
    if (r === "Conference")        return <Presentation size={16} />;
    if (r === "Teaching")          return <GraduationCap size={16} />;
    if (r === "Academic Activity") return <BookOpen size={16} />;
    if (r === "Personal Leave")    return <Home size={16} />;
    return <MoreHorizontal size={16} />;
  };

  const showMessage = (text: string, type: MessageBarType): void => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(""), 4000);
  };

  const today = new Date().toISOString().split("T")[0];

  // ===================================================
  // POPUP ABSENCE
  // ===================================================
  const openModal = (): void => {
    setDateDebut("");
    setDateFin("");
    setReason("Other");
    setNotes("");
    setIsModalOpen(true);
  };

  const closeModal = (): void => {
    setIsModalOpen(false);
  };

  // ===================================================
  // AJOUTER ABSENCE
  // ===================================================
  const handleAddAbsence = async (): Promise<void> => {
    if (!dateDebut || !dateFin) {
      showMessage("Please select both start and end dates !", MessageBarType.error);
      return;
    }
    if (dateFin < dateDebut) {
      showMessage("End date must be after start date !", MessageBarType.error);
      return;
    }
    setSubmitting(true);
    try {
      const success = await SharePointService.addAbsence(
        user.Email, user.Id, user.Title,
        dateDebut, dateFin, reason, notes
      );
      if (success) {
        showMessage("Absence declared successfully !", MessageBarType.success);
        closeModal();
        await loadSchedule();
      } else {
        showMessage("Failed to declare absence. Please try again.", MessageBarType.error);
      }
    } catch (_error) {
      console.error("[MySchedule] addAbsence error:", _error);
      showMessage("An error occurred.", MessageBarType.error);
    } finally {
      setSubmitting(false);
    }
  };

  // ===================================================
  // SUPPRIMER ABSENCE
  // ===================================================
  const handleDelete = async (id: number): Promise<void> => {
    try {
      const ok = await SharePointService.deleteAbsence(id);
      if (ok) {
        showMessage("Absence deleted successfully !", MessageBarType.success);
        setConfirmDeleteId(null);
        await loadSchedule();
      } else {
        showMessage("Failed to delete absence.", MessageBarType.error);
      }
    } catch (_error) {
      showMessage("Error deleting absence.", MessageBarType.error);
    }
  };

  // ===================================================
  // ACCES REFUSE (Patient)
  // ===================================================
  if (!isDoctor) {
    return (
      <div style={{
        backgroundColor: "white", borderRadius: "8px", padding: "40px",
        textAlign: "center", fontFamily: "Segoe UI, sans-serif",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)"
      }}>
        <AlertTriangle size={48} color="#A4262C" style={{ margin: "0 auto 16px", display: "block" }} />
        <h2 style={{ fontSize: "20px", color: "#323130", margin: "0 0 8px 0" }}>Access Denied</h2>
        <p style={{ fontSize: "14px", color: "#605E5C", margin: 0 }}>
          Only doctors can access the schedule management.
        </p>
      </div>
    );
  }

  // ===================================================
  // LOADING
  // ===================================================
  if (loading) {
    return (
      <div style={{
        backgroundColor: "white", borderRadius: "8px", padding: "60px",
        display: "flex", flexDirection: "column", alignItems: "center",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)",
        fontFamily: "Segoe UI, sans-serif"
      }}>
        <Spinner size={SpinnerSize.large} label="Loading your schedule..." />
      </div>
    );
  }

  // ===================================================
  // RENDER
  // ===================================================
  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

      {/* ================================================ */}
      {/* POPUP CONFIRMATION SUPPRESSION                   */}
      {/* ================================================ */}
      <Modal
        isOpen={confirmDeleteId !== null}
        onDismiss={() => setConfirmDeleteId(null)}
        isBlocking={false}
        styles={{
          main: {
            borderRadius: "8px", overflow: "hidden",
            minWidth: "380px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)"
          }
        }}
      >
        <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

          {/* Header rouge */}
          <div style={{
            backgroundColor: "#A4262C", padding: "16px 20px",
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <AlertTriangle size={20} color="white" />
              <h2 style={{ fontSize: "15px", fontWeight: 700, color: "white", margin: 0 }}>
                Confirm Delete
              </h2>
            </div>
            <button
              onClick={() => setConfirmDeleteId(null)}
              style={{
                background: "rgba(255,255,255,0.2)", border: "none",
                borderRadius: "50%", width: "30px", height: "30px",
                cursor: "pointer", display: "flex",
                alignItems: "center", justifyContent: "center", color: "white"
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div style={{ padding: "20px 24px" }}>
            <p style={{ fontSize: "14px", color: "#605E5C", margin: "0 0 20px 0" }}>
              Are you sure you want to delete this absence period ?
              This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
              <DefaultButton
                onClick={() => setConfirmDeleteId(null)}
                text="Cancel"
              />
              <PrimaryButton
                onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}
                styles={{ root: { backgroundColor: "#A4262C", borderColor: "#A4262C" } }}
                onRenderText={() => (
                  <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Trash2 size={14} />
                    Delete
                  </span>
                )}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* ================================================ */}
      {/* POPUP DECLARE ABSENCE                            */}
      {/* ================================================ */}
      <Modal
        isOpen={isModalOpen}
        onDismiss={closeModal}
        isBlocking={false}
        styles={{
          main: {
            borderRadius: "8px", overflow: "hidden",
            minWidth: "520px", maxWidth: "580px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)"
          },
          scrollableContent: { maxHeight: "80vh", overflowY: "auto" }
        }}
      >
        <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

          {/* HEADER BLEU */}
          <div style={{
            backgroundColor: "#0078D4", padding: "20px 24px",
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Calendar size={22} color="white" />
              <div>
                <h2 style={{ fontSize: "16px", fontWeight: 700, color: "white", margin: 0 }}>
                  Declare Absence Period
                </h2>
                <p style={{ fontSize: "12px", color: "rgba(255,255,255,0.8)", margin: 0 }}>
                  {"Dr. " + user.Title}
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

            {/* Dates */}
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr",
              gap: "16px", marginBottom: "16px"
            }}>
              <TextField
                label="From (Start Date)"
                type="date"
                value={dateDebut}
                onChange={(_, val) => setDateDebut(val || "")}
                min={today}
                styles={{ fieldGroup: { borderRadius: "4px" } }}
              />
              <TextField
                label="To (End Date)"
                type="date"
                value={dateFin}
                onChange={(_, val) => setDateFin(val || "")}
                min={dateDebut || today}
                styles={{ fieldGroup: { borderRadius: "4px" } }}
              />
            </div>

            {/* Raison */}
            <div style={{ marginBottom: "16px" }}>
              <Dropdown
                label="Reason for Absence"
                options={reasonOptions}
                selectedKey={reason}
                onChange={(_, opt) => setReason(opt ? String(opt.key) : "Other")}
              />
            </div>

            {/* Notes */}
            <TextField
              label="Notes (optional)"
              multiline
              rows={3}
              value={notes}
              onChange={(_, val) => setNotes(val || "")}
              placeholder="Ex: Teaching at Faculty of Medicine Algiers, Congress in Paris..."
              styles={{ fieldGroup: { borderRadius: "4px" } }}
            />
          </div>

          {/* FOOTER */}
          <div style={{
            padding: "16px 24px",
            borderTop: "1px solid #F3F2F1",
            backgroundColor: "#FAFAFA",
            display: "flex", gap: "8px", justifyContent: "flex-end"
          }}>
            <DefaultButton
              onClick={closeModal}
              disabled={submitting}
              text="Cancel"
            />
            <PrimaryButton
              onClick={handleAddAbsence}
              disabled={submitting}
              styles={{ root: { backgroundColor: "#0078D4", borderColor: "#0078D4" } }}
              onRenderText={() => (
                <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  {submitting
                    ? <Spinner size={SpinnerSize.xSmall} />
                    : <Calendar size={14} />
                  }
                  Declare Absence
                </span>
              )}
            />
          </div>
        </div>
      </Modal>

      {/* ================================================ */}
      {/* HEADER PAGE                                      */}
      {/* ================================================ */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{
          fontSize: "24px", fontWeight: 700, color: "#323130",
          margin: "0 0 4px 0",
          display: "flex", alignItems: "center", gap: "10px"
        }}>
          <Calendar size={28} color="#0078D4" />
          My Availability Schedule
        </h1>
        <p style={{ fontSize: "14px", color: "#605E5C", margin: 0 }}>
          {"Dr. " + user.Title + " — " + new Date().toLocaleDateString("en-GB", {
            weekday: "long", day: "numeric", month: "long", year: "numeric"
          })}
        </p>
      </div>

      {/* MESSAGE FEEDBACK */}
      {message && (
        <div style={{ marginBottom: "16px" }}>
          <MessageBar messageBarType={messageType}>
            {message}
          </MessageBar>
        </div>
      )}

      {/* ================================================ */}
      {/* STATUS AUJOURD HUI                               */}
      {/* ================================================ */}
      <div style={{
        backgroundColor: "white", borderRadius: "8px", padding: "20px",
        marginBottom: "16px",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)",
        borderLeft: "4px solid " + (isAvailableToday ? "#107C10" : "#A4262C")
      }}>
        <h2 style={{
          fontSize: "13px", fontWeight: 700, color: "#605E5C",
          margin: "0 0 12px 0", textTransform: "uppercase",
          letterSpacing: "0.05em"
        }}>
          Today Status
        </h2>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{
            width: "48px", height: "48px", borderRadius: "50%",
            backgroundColor: isAvailableToday ? "#DFF6DD" : "#FDE7E9",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0
          }}>
            {isAvailableToday
              ? <CheckCircle size={28} color="#107C10" />
              : <XCircle size={28} color="#A4262C" />
            }
          </div>
          <div>
            <p style={{
              fontSize: "15px", fontWeight: 600,
              color: isAvailableToday ? "#107C10" : "#A4262C",
              margin: "0 0 2px 0"
            }}>
              {isAvailableToday
                ? "You are Available Today"
                : "You are Not Available Today"}
            </p>
            <p style={{ fontSize: "13px", color: "#605E5C", margin: 0 }}>
              {isAvailableToday
                ? "You will receive X-Ray analysis notifications from patients"
                : "You will NOT receive X-Ray notifications today"}
            </p>
          </div>
        </div>
      </div>

      {/* ================================================ */}
      {/* BOUTON DECLARER ABSENCE                          */}
      {/* ================================================ */}
      <div style={{ marginBottom: "16px" }}>
        <PrimaryButton
          onClick={openModal}
          onRenderText={() => (
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Plus size={16} />
              Declare Absence Period
            </span>
          )}
        />
      </div>

      {/* ================================================ */}
      {/* LISTE DES ABSENCES                               */}
      {/* ================================================ */}
      <div style={{
        backgroundColor: "white", borderRadius: "8px", padding: "24px",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)"
      }}>
        <h2 style={{
          fontSize: "14px", fontWeight: 700, color: "#605E5C",
          margin: "0 0 16px 0", textTransform: "uppercase",
          letterSpacing: "0.05em",
          display: "flex", alignItems: "center", gap: "8px"
        }}>
          <Calendar size={16} />
          {"My Declared Absences (" + schedule.length + ")"}
        </h2>

        {schedule.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "40px 20px",
            backgroundColor: "#FAFAFA", borderRadius: "8px",
            border: "1px dashed #E1DFDD"
          }}>
            <Calendar
              size={48}
              color="#C8C6C4"
              style={{ margin: "0 auto 12px", display: "block" }}
            />
            <p style={{
              fontSize: "14px", fontWeight: 600,
              color: "#605E5C", margin: "0 0 4px 0"
            }}>
              No absences declared
            </p>
            <p style={{ fontSize: "12px", color: "#8A8886", margin: 0 }}>
              You are available by default — patients will be notified when they upload X-Rays
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {schedule.map((item) => (
              <div
                key={item.Id}
                style={{
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", padding: "14px 16px",
                  backgroundColor: getReasonBg(item.Reason),
                  borderRadius: "8px",
                  border: "1px solid #EDEBE9",
                  borderLeft: "4px solid " + getReasonColor(item.Reason)
                }}
              >
                {/* Info absence */}
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <div style={{
                    width: "36px", height: "36px", borderRadius: "50%",
                    backgroundColor: "white",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: getReasonColor(item.Reason), flexShrink: 0,
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
                  }}>
                    {getReasonIcon(item.Reason)}
                  </div>
                  <div>
                    <p style={{
                      fontSize: "14px", fontWeight: 600,
                      color: "#323130", margin: "0 0 2px 0"
                    }}>
                      {item.Reason}
                    </p>
                    <p style={{ fontSize: "12px", color: "#605E5C", margin: 0 }}>
                      {item.DateDebut === item.DateFin
                        ? "📅 " + new Date(item.DateDebut).toLocaleDateString("en-GB")
                        : "📅 " + new Date(item.DateDebut).toLocaleDateString("en-GB")
                          + " → " + new Date(item.DateFin).toLocaleDateString("en-GB")}
                    </p>
                    {item.Notes && (
                      <p style={{
                        fontSize: "11px", color: "#8A8886",
                        margin: "2px 0 0 0", fontStyle: "italic"
                      }}>
                        {item.Notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bouton supprimer */}
                <DefaultButton
                  onClick={() => setConfirmDeleteId(item.Id)}
                  styles={{
                    root: {
                      borderColor: "#A4262C", color: "#A4262C",
                      minWidth: "auto", padding: "0 12px", height: "32px"
                    }
                  }}
                  onRenderText={() => (
                    <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                      <Trash2 size={13} />
                      Delete
                    </span>
                  )}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};






