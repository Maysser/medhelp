import * as React from "react";
import { ProcessingStatus } from "../../models";

// =====================================================
// StatusBadge - Badge colore pour ProcessingStatus
// =====================================================
// Statuts :
//   - Processing       : Bleu (en cours)
//   - StillNotReviewed : Orange (en attente medecin)
//   - Completed        : Vert (succes)
//   - Critical         : Rouge fonce (critique)
//   - Error            : Rouge clair (erreur)
//   - NoResult         : Gris (aucun resultat)
//   - UnsupportedFormat: Jaune (format invalide)
// =====================================================

interface IStatusBadgeProps {
  status: ProcessingStatus;
}

const getBackgroundColor = (status: ProcessingStatus): string => {
  switch (status) {
    case ProcessingStatus.Processing:        return "#DEECF9";  // bleu clair
    case ProcessingStatus.StillNotReviewed:  return "#FFF4CE";  // orange clair
    case ProcessingStatus.Completed:         return "#DFF6DD";  // vert clair
    case ProcessingStatus.NoResult:          return "#F3F2F1";  // gris clair
    case ProcessingStatus.UnsupportedFormat: return "#FFF4CE";  // jaune clair
    case ProcessingStatus.Error:             return "#FDE7E9";  // rouge clair
    case ProcessingStatus.Critical:          return "#A4262C";  // rouge fonce
    default:                                 return "#F3F2F1";
  }
};

const getTextColor = (status: ProcessingStatus): string => {
  switch (status) {
    case ProcessingStatus.Processing:        return "#0078D4";  // bleu
    case ProcessingStatus.StillNotReviewed:  return "#8E6A00";  // orange fonce
    case ProcessingStatus.Completed:         return "#107C10";  // vert
    case ProcessingStatus.NoResult:          return "#605E5C";  // gris
    case ProcessingStatus.UnsupportedFormat: return "#8E6A00";  // jaune fonce
    case ProcessingStatus.Error:             return "#A4262C";  // rouge
    case ProcessingStatus.Critical:          return "#FFFFFF";  // blanc
    default:                                 return "#605E5C";
  }
};

const getLabel = (status: ProcessingStatus): string => {
  switch (status) {
    case ProcessingStatus.Processing:        return "Processing";
    case ProcessingStatus.StillNotReviewed:  return "Not reviewed by doctor";
    case ProcessingStatus.Completed:         return "Completed";
    case ProcessingStatus.NoResult:          return "No Result";
    case ProcessingStatus.UnsupportedFormat: return "Unsupported";
    case ProcessingStatus.Error:             return "Error";
    case ProcessingStatus.Critical:          return "CRITICAL";
    default:                                 return "Unknown";
  }
};

export const StatusBadge: React.FC<IStatusBadgeProps> = ({ status }) => {
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "2px 10px",
      borderRadius: "9999px",
      fontSize: "12px",
      fontWeight: 600,
      backgroundColor: getBackgroundColor(status),
      color: getTextColor(status),
      textTransform: status === ProcessingStatus.Critical ? "uppercase" : "none",
      letterSpacing: status === ProcessingStatus.Critical ? "0.05em" : "normal",
      whiteSpace: "nowrap"
    }}>
      {getLabel(status)}
    </span>
  );
};
