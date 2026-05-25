import * as React from "react";
import { useApp } from "../../context/AppContext";
import { Bell } from "lucide-react";  // Icone cloche Lucide

// =====================================================
// HEADER - Barre superieure de l'application
// =====================================================
// Affiche en haut a droite :
//   - Une cloche de notification (avec point rouge si Doctor)
//   - Le nom de l'utilisateur connecte
//   - Le role (Patient ou Doctor) en badge colore
//   - L'avatar avec les initiales de l'utilisateur
//
// Style : Microsoft Fluent Design
// Icones : Lucide React (modernes)
// =====================================================

// =====================================================
// COMPOSANT PRINCIPAL : Header
// =====================================================
export const Header: React.FC = () => {
  // Recupere les donnees de l'utilisateur depuis le contexte
  const { user } = useApp();

  // Verifie si l'utilisateur est medecin
  const isDoctor = user.role === "Doctor";

  // Calcule les initiales (ex: "Dr. Julian" -> "DJ")
  // 1. Decoupe le nom par espaces
  // 2. Prend la 1ere lettre de chaque mot
  // 3. Garde max 2 lettres
  // 4. Concatene et met en majuscules
  const initials = user.Title
    .split(" ")
    .map((n) => n.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    // ===== CONTAINER DU HEADER =====
    // Fond blanc, bordure inferieure grise
    <header style={{
      backgroundColor: "white",
      borderBottom: "1px solid #EDEBE9",
      padding: "16px 32px",
      fontFamily: "Segoe UI, sans-serif"
    }}>
      {/* Conteneur flex aligne a droite */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",  // tout a droite
        gap: "16px"
      }}>

        {/* ===== CLOCHE DE NOTIFICATION ===== */}
        <button style={{
          position: "relative",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          color: "#605E5C",  // gris Microsoft
          padding: "4px",
          display: "flex",
          alignItems: "center"
        }}>
          {/* Icone cloche Lucide */}
          <Bell size={20} />
          {/* Point rouge visible UNIQUEMENT pour Doctor */}
          {isDoctor && (
            <span style={{
              position: "absolute",
              top: "0px",
              right: "0px",
              width: "8px",
              height: "8px",
              backgroundColor: "#A4262C",  // rouge Microsoft
              borderRadius: "9999px"
            }} />
          )}
        </button>

        {/* ===== INFO UTILISATEUR ===== */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "12px"
        }}>

          {/* --- Bloc texte (nom + role) --- */}
          <div style={{ textAlign: "right" }}>
            {/* Nom de l'utilisateur en gris fonce */}
            <div style={{
              fontSize: "14px",
              fontWeight: 600,
              color: "#323130"
            }}>
              {user.Title}
            </div>
            {/* Role - couleur differente selon Patient/Doctor */}
            <div style={{
              fontSize: "12px",
              fontWeight: 500,
              // Vert Microsoft si Doctor, Bleu Microsoft si Patient
              color: isDoctor ? "#107C10" : "#0078D4"
            }}>
              {user.role}
            </div>
          </div>

          {/* --- Avatar circulaire avec initiales --- */}
          <div style={{
            width: "40px",
            height: "40px",
            borderRadius: "9999px",  // cercle parfait
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: 600,
            fontSize: "14px",
            // Couleur de fond differente selon role
            backgroundColor: isDoctor ? "#107C10" : "#0078D4"
          }}>
            {initials}
          </div>

        </div>
      </div>
    </header>
  );
};
