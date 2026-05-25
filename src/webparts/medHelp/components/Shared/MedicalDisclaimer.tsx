import * as React from "react";
import { AlertCircle, Info } from "lucide-react";

// =====================================================
// MedicalDisclaimer - Bandeau d'avertissement medical
// =====================================================
// Affiche un avertissement important sur les limites
// de l'IA et le besoin d'une validation medicale.
//
// IMPORTANT pour une app medicale : disclaimer obligatoire
// pour des raisons legales et de securite patient.
//
// Variantes :
//   - "warning"  : bandeau jaune (avertissement)
//   - "info"     : bandeau bleu (informationnel)
//   - "critical" : bandeau rouge (cas critique)
//
// Utilise dans : XRayDetails (sous le rapport IA)
// =====================================================

// Props du composant
interface IMedicalDisclaimerProps {
  variant?: "warning" | "info" | "critical";  // Type de bandeau
  title?: string;                              // Titre personnalise
  message?: string;                            // Message personnalise
}

// -----------------------------------------------------
// HELPERS - Couleurs selon la variante
// -----------------------------------------------------

// Retourne la couleur de fond
const getBackgroundColor = (variant: string): string => {
  switch (variant) {
    case "warning":  return "#FFF4CE";  // jaune clair
    case "info":     return "#DEECF9";  // bleu clair
    case "critical": return "#FDE7E9";  // rouge clair
    default:         return "#FFF4CE";
  }
};

// Retourne la couleur de la bordure gauche
const getBorderColor = (variant: string): string => {
  switch (variant) {
    case "warning":  return "#FFB900";  // jaune
    case "info":     return "#0078D4";  // bleu
    case "critical": return "#A4262C";  // rouge
    default:         return "#FFB900";
  }
};

// Retourne la couleur du titre
const getTitleColor = (variant: string): string => {
  switch (variant) {
    case "warning":  return "#8E6A00";  // jaune fonce
    case "info":     return "#0078D4";  // bleu
    case "critical": return "#A4262C";  // rouge
    default:         return "#8E6A00";
  }
};

// Retourne l'icone Lucide
const getIcon = (variant: string): React.ReactElement => {
  switch (variant) {
    case "warning":  return <AlertCircle size={20} />;
    case "info":     return <Info size={20} />;
    case "critical": return <AlertCircle size={20} />;
    default:         return <AlertCircle size={20} />;
  }
};

// Retourne le titre par defaut
const getDefaultTitle = (variant: string): string => {
  switch (variant) {
    case "warning":  return "Medical Disclaimer";
    case "info":     return "Important Information";
    case "critical": return "Critical Alert";
    default:         return "Notice";
  }
};

// Retourne le message par defaut
const getDefaultMessage = (variant: string): string => {
  switch (variant) {
    case "warning":
      return "AI-generated analysis is intended as a decision-support tool. It does NOT replace professional medical judgment. All findings must be reviewed and validated by a qualified radiologist before clinical decisions are made.";
    case "info":
      return "This analysis was generated using artificial intelligence. Please consult a medical professional for final diagnosis.";
    case "critical":
      return "Critical findings detected. Immediate medical attention may be required. Please contact your healthcare provider.";
    default:
      return "Please review this information carefully.";
  }
};

// =====================================================
// COMPOSANT PRINCIPAL
// =====================================================

export const MedicalDisclaimer: React.FC<IMedicalDisclaimerProps> = ({
  variant = "warning",  // valeur par defaut
  title,
  message
}) => {
  // Utilise le titre/message fournis ou les valeurs par defaut
  const displayTitle = title || getDefaultTitle(variant);
  const displayMessage = message || getDefaultMessage(variant);

  return (
    <div style={{
      display: "flex",
      gap: "12px",
      padding: "16px",
      borderRadius: "8px",
      backgroundColor: getBackgroundColor(variant),
      borderLeft: "4px solid " + getBorderColor(variant),
      fontFamily: "Segoe UI, sans-serif"
    }}>
      {/* Icone a gauche */}
      <div style={{
        color: getTitleColor(variant),
        flexShrink: 0,
        marginTop: "2px"
      }}>
        {getIcon(variant)}
      </div>

      {/* Contenu (titre + message) */}
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: "13px",
          fontWeight: 700,
          color: getTitleColor(variant),
          marginBottom: "4px",
          textTransform: "uppercase",
          letterSpacing: "0.05em"
        }}>
          {displayTitle}
        </div>
        <p style={{
          fontSize: "13px",
          color: "#323130",
          margin: 0,
          lineHeight: "1.5"
        }}>
          {displayMessage}
        </p>
      </div>
    </div>
  );
};
