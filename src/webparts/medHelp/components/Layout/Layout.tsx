import * as React from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Router } from "../Router/Router";
import { NetworkBackground } from "../Shared/NetworkBackground";
import { useApp } from "../../context/AppContext";

// =====================================================
// LAYOUT - Container avec background reseau adaptatif
// =====================================================
// Le background change de couleur selon le role :
//   - Patient : Bleu Microsoft (#0078D4)
//   - Doctor  : Vert Microsoft (#107C10)
//
// Coherence visuelle avec :
//   - Avatar bleu/vert dans le Header
//   - Badge Patient/Doctor colore
// =====================================================

export const Layout: React.FC = () => {
  // Recupere le role de l'utilisateur connecte
  const { user } = useApp();
  const isDoctor = user.role === "Doctor";

  // Couleur du background selon le role
  // - Doctor : Vert Microsoft (medical, professionnel)
  // - Patient : Bleu Microsoft (rassurant, calme)
  const networkColor = isDoctor ? "#107C10" : "#0078D4";

  return (
    <div
      className="medhelp-root"
      style={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#FAF9F8",
        fontFamily: "Segoe UI, sans-serif",
        position: "relative",
        overflow: "hidden"  // empeche le canvas de deborder
      }}
    >
      {/* BACKGROUND ANIME (couleur adaptee au role) */}
      <NetworkBackground
        nodeCount={50}
        connectionDistance={150}
        color={networkColor}
        speed={0.3}
      />

      {/* SIDEBAR (au-dessus du background, zIndex 1) */}
      <div style={{ position: "relative", zIndex: 1 }}>
        <Sidebar />
      </div>

      {/* ZONE PRINCIPALE (Header + Contenu) */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        position: "relative",
        zIndex: 1
      }}>
        <Header />
        <main style={{ flex: 1, padding: "32px" }}>
          <Router />
        </main>
      </div>
    </div>
  );
};
