// =====================================================
// TAILWIND CONFIG - Configuration de Tailwind CSS
// =====================================================
// Ce fichier dit a Tailwind comment generer le CSS
// pour notre projet MedHelp avec le style Microsoft.
//
// IMPORTANT : modifie ce fichier puis recompile avec :
// npx tailwindcss -i ... -o ...
// =====================================================

/** @type {import("tailwindcss").Config} */
module.exports = {

  // PREFIXE : toutes nos classes commencent par "mh-"
  // Exemple : mh-flex, mh-bg-primary, mh-p-4
  // POURQUOI ? Pour eviter les conflits avec SharePoint
  prefix: "mh-",

  // CONTENT : ou Tailwind cherche les classes utilisees
  // Tailwind ne genere QUE les classes qu'il trouve dans ces fichiers
  content: ["./src/**/*.{ts,tsx,html}"],

  // PREFLIGHT : reset CSS de Tailwind
  // On le DESACTIVE pour ne pas casser SharePoint
  corePlugins: {
    preflight: false
  },

  // IMPORTANT : ne pas ajouter !important automatiquement
  important: false,

  theme: {
    extend: {

      // ============================================
      // COULEURS MICROSOFT FLUENT DESIGN
      // (compatible SharePoint Online)
      // ============================================
      colors: {

        // Bleu Microsoft - couleur principale
        // Utilise dans : sidebar active, boutons primaires, logo
        primary: {
          DEFAULT: "#0078D4",  // bleu standard Microsoft
          dark: "#005A9E",     // bleu fonce (hover)
          light: "#DEECF9"     // bleu tres clair (fonds)
        },

        // Vert Microsoft - succes
        // Utilise dans : badges Doctor, statut Completed, validations
        success: {
          DEFAULT: "#107C10",  // vert standard
          light: "#DFF6DD"     // vert clair (fonds)
        },

        // Jaune Microsoft - avertissement
        // Utilise dans : warnings, statut "Unsupported format"
        warning: {
          DEFAULT: "#FFB900",  // jaune standard
          light: "#FFF4CE"     // jaune clair (fonds)
        },

        // Rouge Microsoft - danger / erreur
        // Utilise dans : cas critiques, erreurs, point notification
        danger: {
          DEFAULT: "#A4262C",  // rouge standard
          light: "#FDE7E9"     // rouge clair (fonds)
        },

        // Gris Microsoft - neutre
        // Utilise dans : textes secondaires, bordures, backgrounds
        neutral: {
          DEFAULT: "#605E5C",  // gris standard
          light: "#F3F2F1"     // gris tres clair
        }
      },

      // ============================================
      // BORDER RADIUS - coins arrondis
      // ============================================
      borderRadius: {
        // "card" = utilise sur toutes les cards (KpiCard, XRayCard, etc.)
        // 8px = standard Microsoft Fluent (pas 12-16px modernes)
        card: "8px"
      },

      // ============================================
      // BOX SHADOW - ombres style Fluent UI
      // ============================================
      boxShadow: {
        // Ombre standard pour les cards
        card: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)",

        // Ombre plus prononcee au hover
        "card-hover": "0 6.4px 14.4px 0 rgba(0,0,0,0.13), 0 1.2px 3.6px 0 rgba(0,0,0,0.11)"
      },

      // ============================================
      // POLICE - Segoe UI (police native Microsoft)
      // ============================================
      fontFamily: {
        // Ordre de fallback :
        // 1. Segoe UI (Windows)
        // 2. -apple-system (Mac)
        // 3. BlinkMacSystemFont (Chrome Mac)
        // 4. Roboto (Android)
        // 5. sans-serif (defaut)
        sans: ["\"Segoe UI\"", "-apple-system", "BlinkMacSystemFont", "Roboto", "sans-serif"]
      }
    }
  },

  // PLUGINS Tailwind (aucun pour l'instant)
  plugins: []
};
