import * as React from "react";
import { useApp, PageId } from "../../context/AppContext";

// Import des icones Lucide React
// Lucide est utilise pour les icones decoratives (modernes, lisibles)
import {
  Plus,
  FileText,
  LayoutGrid,
  Globe,
  Calendar,
  Activity,
  Plus as PlusLogo
} from "lucide-react";

// =====================================================
// SIDEBAR - Menu vertical a gauche
// =====================================================
// Affiche le menu de navigation principal.
// S'adapte automatiquement au role de l'utilisateur :
//   - Patient = 3 items
//   - Doctor  = 5 items (+ Global Dashboard + Validation)
//
// Style : Microsoft Fluent Design
//   - Couleurs Microsoft (#0078D4, #107C10, etc.)
//   - Police Segoe UI
//   - Border-radius 4px (style Fluent)
//   - Icones : Lucide React (modernes et coherentes)
// =====================================================

// -----------------------------------------------------
// TYPE - Structure d'un item du menu
// -----------------------------------------------------
interface IMenuItem {
  id: PageId;                  // ID unique (utilise pour navigate())
  label: string;               // Texte affiche dans le menu
  iconSvg: React.ReactElement; // Icone Lucide
}

// =====================================================
// MENUS - Liste des items selon le role
// =====================================================
// On cree les icones avec une taille standard de 20px.
// Lucide accepte aussi color, strokeWidth, etc.

// Menu PATIENT : 3 items uniquement
const PATIENT_MENU: IMenuItem[] = [
  { id: "new-analysis", label: "New Analysis", iconSvg: <Plus size={20} /> },
  { id: "my-xrays",     label: "My X-Rays",    iconSvg: <FileText size={20} /> },
  { id: "dashboard",    label: "My Dashboard", iconSvg: <LayoutGrid size={20} /> }
];

// Menu DOCTOR : 5 items (avec acces aux pages reservees)
const DOCTOR_MENU: IMenuItem[] = [
  { id: "new-analysis",     label: "New Analysis",       iconSvg: <Plus size={20} /> },
  { id: "all-xrays",        label: "All X-Rays",         iconSvg: <FileText size={20} /> },
  { id: "my-schedule",      label: "My Schedule",        iconSvg: <Calendar size={20} /> },
  { id: "global-dashboard",  label: "Global Dashboard",   iconSvg: <Globe size={20} /> },
  { id: "medical-dashboard", label: "Medical Dashboard",  iconSvg: <Activity size={20} /> }
];

// =====================================================
// COMPOSANT PRINCIPAL : Sidebar
// =====================================================
export const Sidebar: React.FC = () => {
  // Recuperation des donnees globales depuis le contexte
  const { user, currentPage, navigate } = useApp();

  // Determine si l'utilisateur connecte est medecin
  const isDoctor = user.role === "Doctor";

  // Choisit le bon menu selon le role
  const menu = isDoctor ? DOCTOR_MENU : PATIENT_MENU;

  return (
    // ===== CONTAINER PRINCIPAL DE LA SIDEBAR =====
    // Largeur fixe 256px, fond blanc, bordure droite grise
    // flexShrink: 0 pour empecher la sidebar de retrecir
    <aside style={{
      width: "256px",
      backgroundColor: "white",
      borderRight: "1px solid #EDEBE9",  // gris bordure Microsoft
      display: "flex",
      flexDirection: "column",
      minHeight: "100vh",
      flexShrink: 0
    }}>

      {/* ===== SECTION 1 : LOGO (haut) ===== */}
      <div style={{
        padding: "20px 24px",
        borderBottom: "1px solid #F3F2F1"  // separateur gris clair
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {/* Logo MedHelp - container bleu avec croix medicale */}
          <div style={{
            width: "32px",
            height: "32px",
            borderRadius: "8px",
            backgroundColor: "#0078D4",  // bleu Microsoft
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <PlusLogo size={20} color="white" strokeWidth={3} />
          </div>
          <div>
            {/* Nom de l'application en bleu Microsoft */}
            <div style={{ fontWeight: 700, fontSize: "18px", color: "#0078D4" }}>
              MedHelp
            </div>
            {/* Sous-titre adapte au role */}
            <div style={{
              fontSize: "11px",
              color: "#605E5C",  // gris Microsoft
              textTransform: "uppercase",
              letterSpacing: "0.05em"
            }}>
              {isDoctor ? "Radiology Assistant" : "Clinical Precision"}
            </div>
          </div>
        </div>
      </div>

      {/* ===== SECTION 2 : NAVIGATION (milieu) ===== */}
      {/* flex: 1 pour prendre tout l'espace restant */}
      <nav style={{
        flex: 1,
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "4px"
      }}>
        {/* Boucle sur les items du menu */}
        {menu.map((item) => {
          // Verifie si cet item est la page actuelle
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 12px",
                borderRadius: "4px",  // Microsoft utilise 4px
                border: "none",
                cursor: "pointer",
                fontSize: "14px",
                textAlign: "left",
                fontFamily: "Segoe UI, sans-serif",
                // Couleur de fond : bleu clair si actif, transparent sinon
                backgroundColor: isActive ? "#DEECF9" : "transparent",
                // Couleur de texte : bleu si actif, gris fonce sinon
                color: isActive ? "#0078D4" : "#323130",
                fontWeight: isActive ? 600 : 400,
                transition: "all 0.2s"
              }}
              // Effet hover : fond gris clair au survol (sauf si deja actif)
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = "#F3F2F1";
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              {item.iconSvg}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
};






