import * as React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

// =====================================================
// KpiCard - Carte d'indicateur cle (KPI)
// =====================================================
// Composant reutilisable pour afficher une statistique
// dans les dashboards.
//
// Utilise dans :
//   - Dashboard personnel (Patient + Doctor)
//   - Global Dashboard (Doctor)
//
// Style : Microsoft Fluent Design + Lucide icons
// =====================================================

// -----------------------------------------------------
// TYPES - Definition des props
// -----------------------------------------------------

// Direction de la tendance
type TrendDirection = "up" | "down" | "neutral";

// Couleurs disponibles pour l'icone (palette Microsoft)
type KpiColor = "primary" | "success" | "warning" | "danger";

// Structure de la tendance 
interface IKpiTrend {
  value: string;             // Texte affiche (ex: "+14% this month")
  direction: TrendDirection; // Direction (pour la fleche)
}

// Props du composant KpiCard
interface IKpiCardProps {
  title: string;                  // Titre obligatoire
  value: string | number;         // Valeur obligatoire
  icon?: React.ReactElement;      // Icone Lucide optionnelle
  trend?: IKpiTrend;              // Tendance optionnelle
  color?: KpiColor;               // Couleur (defaut: primary)
}

// -----------------------------------------------------
// HELPERS - Fonctions pour calculer les couleurs
// -----------------------------------------------------

// Retourne la couleur de fond de l'icone (claire)
const getIconBackground = (color: KpiColor): string => {
  switch (color) {
    case "primary": return "#DEECF9";  // bleu clair
    case "success": return "#DFF6DD";  // vert clair
    case "warning": return "#FFF4CE";  // jaune clair
    case "danger":  return "#FDE7E9";  // rouge clair
    default:        return "#DEECF9";
  }
};

// Retourne la couleur de l'icone (foncee)
const getIconColor = (color: KpiColor): string => {
  switch (color) {
    case "primary": return "#0078D4";  // bleu Microsoft
    case "success": return "#107C10";  // vert Microsoft
    case "warning": return "#FFB900";  // jaune Microsoft
    case "danger":  return "#A4262C";  // rouge Microsoft
    default:        return "#0078D4";
  }
};

// Retourne la couleur de la tendance
const getTrendColor = (direction: TrendDirection): string => {
  switch (direction) {
    case "up":      return "#107C10";  // vert (positif)
    case "down":    return "#A4262C";  // rouge (negatif)
    case "neutral": return "#605E5C";  // gris (neutre)
    default:        return "#605E5C";
  }
};

// Retourne l'icone de tendance (Lucide)
const getTrendIcon = (direction: TrendDirection): React.ReactElement => {
  switch (direction) {
    case "up":      return <TrendingUp size={14} />;
    case "down":    return <TrendingDown size={14} />;
    case "neutral": return <Minus size={14} />;
    default:        return <Minus size={14} />;
  }
};

// =====================================================
// COMPOSANT PRINCIPAL : KpiCard
// =====================================================

export const KpiCard: React.FC<IKpiCardProps> = ({
  title,
  value,
  icon,
  trend,
  color = "primary"  // valeur par defaut
}) => {
  return (
    // ===== CARD CONTAINER =====
    <div style={{
      backgroundColor: "white",
      borderRadius: "8px",
      padding: "24px",
      // Ombre Fluent UI legere
      boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)",
      transition: "box-shadow 0.2s",
      cursor: "default",
      fontFamily: "Segoe UI, sans-serif"
    }}
    // Effet hover : ombre plus prononcee
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = "0 6.4px 14.4px 0 rgba(0,0,0,0.13), 0 1.2px 3.6px 0 rgba(0,0,0,0.11)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)";
    }}>

      {/* ===== EN-TETE : Titre + Icone ===== */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "12px"
      }}>
        {/* Titre du KPI */}
        <div style={{
          fontSize: "13px",
          fontWeight: 500,
          color: "#605E5C",
          lineHeight: "1.3"
        }}>
          {title}
        </div>

        {/* Icone (si fournie) - dans un container colore */}
        {icon && (
          <div style={{
            width: "36px",
            height: "36px",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: getIconBackground(color),
            color: getIconColor(color),
            flexShrink: 0
          }}>
            {icon}
          </div>
        )}
      </div>

      {/* ===== VALEUR PRINCIPALE (gros chiffre) ===== */}
      <div style={{
        fontSize: "32px",
        fontWeight: 700,
        color: "#323130",
        lineHeight: "1.2",
        marginBottom: trend ? "12px" : "0"
      }}>
        {value}
      </div>

      {/* ===== TENDANCE (si fournie) ===== */}
      {trend && (
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          fontSize: "12px",
          fontWeight: 500,
          color: getTrendColor(trend.direction)
        }}>
          {getTrendIcon(trend.direction)}
          <span>{trend.value}</span>
        </div>
      )}

    </div>
  );
};
