import * as React from "react";
import { useState } from "react";
import { Calendar, User, AlertTriangle, FileImage } from "lucide-react";
import { IXRay } from "../../models/IXRay";
import { ProcessingStatus } from "../../models/Enums";
import { StatusBadge } from "./StatusBadge";
import { formatShortDate } from "../../utils/dateFormat";

// =====================================================
// XRay Card - Carte d'apercu d'une radiographie
// =====================================================
// Affiche une carte avec :
//   - Miniature de l'image (depuis SharePoint)
//   - Fallback icone si image non disponible
//   - Nom du fichier
//   - StatusBadge (Processing/StillNotReviewed/Completed)
//   - Badge "Review Requested" si demande par patient
//   - Date + Patient + Age (si Doctor)
//   - Compteur d'anomalies
// =====================================================

interface IXRayCardProps {
  xray: IXRay;
  isDoctor: boolean;
  onClick?: (xrayId: number) => void;
}

export const XRayCard: React.FC<IXRayCardProps> = ({ xray, isDoctor, onClick }) => {

  // State pour gerer l'erreur de chargement image
  const [imageError, setImageError] = useState<boolean>(false);

  // Calculs
  const isCritical = xray.ProcessingStatus === ProcessingStatus.Critical;
  const reviewRequested = xray.ReviewRequested || false;

  // Couleur compteur anomalies
  const anomaliesColor = xray.AnomaliesCount > 2
    ? "#A4262C"  // rouge si beaucoup
    : xray.AnomaliesCount > 0
    ? "#FFB900"  // jaune si quelques-unes
    : "#605E5C"; // gris si aucune

  return (
    <div
      onClick={() => onClick && onClick(xray.Id)}
      style={{
        backgroundColor: "white",
        borderRadius: "8px",
        padding: "16px",
        cursor: onClick ? "pointer" : "default",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)",
        border: isCritical ? "2px solid #A4262C" : "1px solid transparent",
        fontFamily: "Segoe UI, sans-serif",
        transition: "all 0.2s",
        display: "flex",
        gap: "12px",
        alignItems: "flex-start"
      }}
      onMouseEnter={(e) => {
        if (onClick) {
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 6.4px 14.4px 0 rgba(0,0,0,0.13), 0 1.2px 3.6px 0 rgba(0,0,0,0.11)";
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-1px)";
        }
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)";
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
      }}
    >

      {/* ============================================ */}
      {/* MINIATURE IMAGE                              */}
      {/* ============================================ */}
      <div style={{
        width: "80px", height: "80px",
        borderRadius: "6px", backgroundColor: "#1B1B1B",
        flexShrink: 0, display: "flex",
        alignItems: "center", justifyContent: "center",
        overflow: "hidden"
      }}>
        {xray.ThumbnailUrl && !imageError ? (
          <img
            src={xray.ThumbnailUrl}
            alt={xray.Name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            onError={() => setImageError(true)}
          />
        ) : (
          <FileImage size={32} color="#FFFFFF80" />
        )}
      </div>

      {/* ============================================ */}
      {/* CONTENU PRINCIPAL                            */}
      {/* ============================================ */}
      <div style={{ flex: 1, minWidth: 0 }}>

        {/* LIGNE 1 : Titre + StatusBadge */}
        <div style={{
          display: "flex", justifyContent: "space-between",
          alignItems: "flex-start", gap: "8px", marginBottom: "6px"
        }}>
          <h3 style={{
            fontSize: "13px", fontWeight: 600, color: "#323130",
            margin: 0, overflow: "hidden",
            textOverflow: "ellipsis", whiteSpace: "nowrap"
          }}>
            {xray.Name}
          </h3>
          <StatusBadge status={xray.ProcessingStatus} />
        </div>

        {/* LIGNE 2 : Badge Review Requested (Doctor only) */}
        {reviewRequested && isDoctor && (
          <div style={{ marginBottom: "6px" }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: "4px",
              padding: "2px 10px", borderRadius: "9999px",
              backgroundColor: "#FDE7E9", color: "#A4262C",
              fontSize: "11px", fontWeight: 600,
              border: "1px solid #F4ABBA"
            }}>
              🔔 Review Requested by Patient
            </span>
          </div>
        )}

        {/* LIGNE 3 : Date */}
        <div style={{
          display: "flex", alignItems: "center", gap: "6px",
          fontSize: "11px", color: "#605E5C", marginBottom: "4px"
        }}>
          <Calendar size={12} />
          <span>{formatShortDate(xray.Created)}</span>
        </div>

        {/* LIGNE 4 : Patient (Doctor only) */}
        {isDoctor && xray.AuthorName && (
          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            fontSize: "11px", color: "#605E5C", marginBottom: "4px"
          }}>
            <User size={12} />
            <span>
              {xray.AuthorName}
              {xray.PatientAge && (
                <span style={{ color: "#A19F9D", marginLeft: "4px" }}>
                  ({xray.PatientAge}y)
                </span>
              )}
              {xray.PatientSex && (
                <span style={{ color: "#A19F9D", marginLeft: "4px" }}>
                  • {xray.PatientSex}
                </span>
              )}
            </span>
          </div>
        )}

        {/* LIGNE 5 : Compteur anomalies */}
        {xray.AnomaliesCount > 0 && (
          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            fontSize: "11px", color: anomaliesColor,
            fontWeight: 500, marginTop: "6px"
          }}>
            <AlertTriangle size={12} />
            <span>
              {xray.AnomaliesCount + " " + (xray.AnomaliesCount === 1 ? "anomaly" : "anomalies") + " detected"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

