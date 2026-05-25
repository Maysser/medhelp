import * as React from "react";
import { Inbox, Search, AlertTriangle, FileX } from "lucide-react";

// =====================================================
// EmptyState - Etat vide
// =====================================================
// Composant affiche quand il n'y a rien a montrer :
//   - Liste vide (aucune radio uploadee)
//   - Recherche sans resultat
//   - Acces refuse
//   - Erreur de chargement
//
// Variantes :
//   - "empty"   : boite vide (par defaut)
//   - "search"  : recherche vide
//   - "error"   : erreur
//   - "no-data" : pas de donnees
//
// Utilise dans : XRayList, MedicalValidation, Dashboard
// =====================================================

// Props du composant
interface IEmptyStateProps {
  variant?: "empty" | "search" | "error" | "no-data";
  title?: string;
  message?: string;
  actionLabel?: string;          // Texte du bouton 
  onAction?: () => void;         // Callback du bouton 
}

// -----------------------------------------------------
// HELPERS
// -----------------------------------------------------

// Retourne l'icone Lucide
const getIcon = (variant: string): React.ReactElement => {
  switch (variant) {
    case "empty":   return <Inbox size={48} />;
    case "search":  return <Search size={48} />;
    case "error":   return <AlertTriangle size={48} />;
    case "no-data": return <FileX size={48} />;
    default:        return <Inbox size={48} />;
  }
};

// Retourne le titre par defaut
const getDefaultTitle = (variant: string): string => {
  switch (variant) {
    case "empty":   return "Nothing here yet";
    case "search":  return "No results found";
    case "error":   return "Something went wrong";
    case "no-data": return "No data available";
    default:        return "Empty";
  }
};

// Retourne le message par defaut
const getDefaultMessage = (variant: string): string => {
  switch (variant) {
    case "empty":
      return "Get started by adding your first item.";
    case "search":
      return "Try adjusting your search or filters to find what you are looking for.";
    case "error":
      return "An error occurred while loading the data. Please try again.";
    case "no-data":
      return "There is no data to display at this moment.";
    default:
      return "";
  }
};

// =====================================================
// COMPOSANT PRINCIPAL
// =====================================================

export const EmptyState: React.FC<IEmptyStateProps> = ({
  variant = "empty",
  title,
  message,
  actionLabel,
  onAction
}) => {
  // Utilise les valeurs fournies ou les valeurs par defaut
  const displayTitle = title || getDefaultTitle(variant);
  const displayMessage = message || getDefaultMessage(variant);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "48px 24px",
      backgroundColor: "white",
      borderRadius: "8px",
      boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)",
      textAlign: "center",
      fontFamily: "Segoe UI, sans-serif"
    }}>
      {/* Icone grande au centre */}
      <div style={{
        width: "80px",
        height: "80px",
        borderRadius: "50%",
        backgroundColor: "#F3F2F1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#605E5C",
        marginBottom: "16px"
      }}>
        {getIcon(variant)}
      </div>

      {/* Titre */}
      <h3 style={{
        fontSize: "16px",
        fontWeight: 600,
        color: "#323130",
        margin: "0 0 8px 0"
      }}>
        {displayTitle}
      </h3>

      {/* Message */}
      <p style={{
        fontSize: "13px",
        color: "#605E5C",
        margin: "0 0 16px 0",
        lineHeight: "1.5",
        maxWidth: "400px"
      }}>
        {displayMessage}
      </p>

      {/* Bouton d'action (si fourni) */}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          style={{
            padding: "8px 20px",
            borderRadius: "4px",
            backgroundColor: "#0078D4",
            color: "white",
            border: "none",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "Segoe UI, sans-serif",
            transition: "background-color 0.2s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#005A9E";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#0078D4";
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
