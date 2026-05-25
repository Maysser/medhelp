import * as React from "react";
import { AlertCircle, AlertTriangle, Info, Circle } from "lucide-react";
import { Priority } from "../../models";

// =====================================================
// PriorityBadge - Badge colore pour Priority
// =====================================================
// Affiche la priorite d'une anomalie avec une icone
// et une couleur appropriee :
//
//   - High    : Rouge avec AlertCircle (urgent)
//   - Medium  : Jaune avec AlertTriangle (attention)
//   - Low     : Bleu avec Info (informatif)
//   - Routine : Gris avec Circle (normal)
//
// Utilise dans : AnomalyCard, MedicalValidation
// =====================================================

// Props du composant
interface IPriorityBadgeProps {
  priority: Priority;
  showIcon?: boolean;  // Afficher l'icone ou non (defaut: true)
}

// -----------------------------------------------------
// HELPERS
// -----------------------------------------------------

// Retourne la couleur de fond du badge
const getBackgroundColor = (priority: Priority): string => {
  switch (priority) {
    case Priority.High:    return "#FDE7E9";  // rouge clair
    case Priority.Medium:  return "#FFF4CE";  // jaune clair
    case Priority.Low:     return "#DEECF9";  // bleu clair
    case Priority.Routine: return "#F3F2F1";  // gris clair
    default:               return "#F3F2F1";
  }
};

// Retourne la couleur du texte
const getTextColor = (priority: Priority): string => {
  switch (priority) {
    case Priority.High:    return "#A4262C";  // rouge
    case Priority.Medium:  return "#8E6A00";  // jaune fonce
    case Priority.Low:     return "#0078D4";  // bleu
    case Priority.Routine: return "#605E5C";  // gris
    default:               return "#605E5C";
  }
};

// Retourne l'icone Lucide selon la priorite
const getIcon = (priority: Priority): React.ReactElement => {
  switch (priority) {
    case Priority.High:    return <AlertCircle size={12} />;
    case Priority.Medium:  return <AlertTriangle size={12} />;
    case Priority.Low:     return <Info size={12} />;
    case Priority.Routine: return <Circle size={12} />;
    default:               return <Circle size={12} />;
  }
};

// =====================================================
// COMPOSANT PRINCIPAL
// =====================================================

export const PriorityBadge: React.FC<IPriorityBadgeProps> = ({
  priority,
  showIcon = true  // par defaut, afficher l'icone
}) => {
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "4px",
      padding: "4px 10px",
      borderRadius: "9999px",
      fontSize: "11px",
      fontWeight: 600,
      backgroundColor: getBackgroundColor(priority),
      color: getTextColor(priority),
      fontFamily: "Segoe UI, sans-serif",
      whiteSpace: "nowrap"
    }}>
      {/* Icone (si activee) */}
      {showIcon && getIcon(priority)}
      {/* Texte */}
      <span>{priority}</span>
    </span>
  );
};
