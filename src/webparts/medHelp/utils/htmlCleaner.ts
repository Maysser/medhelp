/* eslint-disable */
// =====================================================
// HTML Cleaner - Nettoie le HTML SharePoint
// =====================================================
// SharePoint stocke les colonnes "Multiple lines of text"
// en Rich Text HTML. Cette fonction extrait juste le
// texte lisible.
//
// Exemple :
//   Input  : "<div class='ExternalClass...'><p>Hello</p></div>"
//   Output : "Hello"
// =====================================================

export const cleanHtml = (html: string | undefined | null): string => {
  if (!html) return "";

  // Etape 1 : convertir les <br>, </p>, </div> en sauts de ligne
  let text = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n");

  // Etape 2 : supprimer toutes les autres balises HTML
  text = text.replace(/<[^>]+>/g, "");

  // Etape 3 : decoder les entites HTML courantes
  text = text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");

  // Etape 4 : nettoyer les espaces multiples et lignes vides
  text = text
    .replace(/\n\s*\n/g, "\n")    // doubles sauts de ligne
    .replace(/[ \t]+/g, " ")       // espaces multiples
    .trim();

  return text;
};

