import * as React from "react";
import { MapPin, MessageSquare, Stethoscope } from "lucide-react";
import { IAnomaly } from "../../models/IAnomaly";
import { PriorityBadge } from "./PriorityBadge";

// =====================================================
// ANOMALY CARD - Affichage diagnostic + anomalie IA
// =====================================================
// Structure :
//   - Diagnostic (Title)  → interpretation clinique
//   - Anomaly             → observation visuelle
//   - Confidence Score    → barre de confiance
//   - Location            → localisation
//   - Explanation         → explication detaillee
//   - Doctor Comment      → commentaire medecin
// =====================================================

interface IAnomalyCardProps {
  anomaly: IAnomaly;
  showActions?: boolean;
  onAction?: () => void;
}

export const AnomalyCard: React.FC<IAnomalyCardProps> = ({
  anomaly,
  showActions = false,
  onAction
}) => {

  // Couleur de la barre de confiance selon le score
  const getConfidenceColor = (score: number): string => {
    if (score >= 80) return "#A4262C";  // rouge si tres confiant (anomalie serieuse)
    if (score >= 60) return "#FFB900";  // jaune
    if (score >= 40) return "#0078D4";  // bleu
    return "#605E5C";                    // gris si peu confiant
  };

  // Couleur bordure gauche selon priorite
  const getPriorityBorderColor = (priority: string): string => {
    if (priority === "High")   return "#A4262C";
    if (priority === "Medium") return "#FFB900";
    if (priority === "Low")    return "#0078D4";
    return "#E1DFDD";
  };

  return (
    <div style={{
      backgroundColor: "white",
      borderRadius: "8px",
      padding: "16px",
      boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)",
      fontFamily: "Segoe UI, sans-serif",
      borderLeft: "4px solid " + getPriorityBorderColor(anomaly.Priority)
    }}>

      {/* ============================================ */}
      {/* EN-TETE : Diagnostic + Priorite             */}
      {/* ============================================ */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "12px",
        marginBottom: "12px"
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* DIAGNOSTIC - Interpretation clinique */}
          <div style={{
            display: "flex", alignItems: "center",
            gap: "6px", marginBottom: "4px"
          }}>
            <Stethoscope size={14} color="#0078D4" />
            <span style={{
              fontSize: "10px", fontWeight: 700,
              color: "#0078D4", textTransform: "uppercase",
              letterSpacing: "0.08em"
            }}>
              Diagnostic
            </span>
          </div>
          <h3 style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "#323130",
            margin: "0 0 4px 0"
          }}>
            {anomaly.Title || anomaly.Anomaly || "Unknown"}
          </h3>
          {/* ANOMALIE - Observation visuelle */}
          {anomaly.Anomaly && anomaly.Anomaly !== anomaly.Title && (
            <p style={{ fontSize: "12px", color: "#605E5C", margin: 0 }}>
              🔍 {anomaly.Anomaly}
            </p>
          )}
        </div>
        <PriorityBadge priority={anomaly.Priority} />
      </div>

      {/* ============================================ */}
      {/* SCORE DE CONFIANCE avec barre               */}
      {/* ============================================ */}
      <div style={{ marginBottom: "12px" }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "11px",
          color: "#605E5C",
          marginBottom: "4px"
        }}>
          <span>AI Confidence</span>
          <span style={{
            fontWeight: 600,
            color: getConfidenceColor(anomaly.ConfidenceScore)
          }}>
            {anomaly.ConfidenceScore}%
          </span>
        </div>
        <div style={{
          width: "100%",
          height: "6px",
          backgroundColor: "#F3F2F1",
          borderRadius: "3px",
          overflow: "hidden"
        }}>
          <div style={{
            width: anomaly.ConfidenceScore + "%",
            height: "100%",
            backgroundColor: getConfidenceColor(anomaly.ConfidenceScore),
            transition: "width 0.3s"
          }} />
        </div>
      </div>

      {/* ============================================ */}
      {/* LOCALISATION                                 */}
      {/* ============================================ */}
      {anomaly.LocationAnomalie && (
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "12px",
          color: "#605E5C",
          marginBottom: "8px"
        }}>
          <MapPin size={12} />
          <span>{anomaly.LocationAnomalie}</span>
        </div>
      )}

      {/* ============================================ */}
      {/* EXPLICATION                                  */}
      {/* ============================================ */}
      {anomaly.Explanation && (
        <p style={{
          fontSize: "13px",
          color: "#323130",
          lineHeight: "1.5",
          margin: 0
        }}>
          {anomaly.Explanation}
        </p>
      )}

      {/* ============================================ */}
      {/* COMMENTAIRE MEDECIN                          */}
      {/* ============================================ */}
      {anomaly.MedicalComment && (
        <div style={{
          marginTop: "12px",
          padding: "10px",
          backgroundColor: "#F3F2F1",
          borderRadius: "6px",
          borderLeft: "3px solid #0078D4"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "4px"
          }}>
            <MessageSquare size={12} color="#0078D4" />
            <span style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#0078D4",
              textTransform: "uppercase",
              letterSpacing: "0.05em"
            }}>
              Doctor Comment
            </span>
          </div>
          <p style={{
            fontSize: "12px",
            color: "#323130",
            margin: 0,
            lineHeight: "1.4"
          }}>
            {anomaly.MedicalComment}
          </p>
        </div>
      )}

      {/* ============================================ */}
      {/* BOUTON ACTION (si demande)                   */}
      {/* ============================================ */}
      {showActions && onAction && (
        <button
          onClick={onAction}
          style={{
            marginTop: "12px",
            padding: "6px 12px",
            backgroundColor: "#0078D4",
            color: "white",
            border: "none",
            borderRadius: "4px",
            fontSize: "12px",
            fontWeight: 500,
            cursor: "pointer",
            fontFamily: "Segoe UI, sans-serif"
          }}
        >
          Take Action
        </button>
      )}
    </div>
  );
};
