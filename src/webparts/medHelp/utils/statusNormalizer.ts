import { ProcessingStatus } from "../models/Enums";

// =====================================================
// statusNormalizer - Convertit les statuts SharePoint
// =====================================================

export const normalizeStatus = (status: string | undefined): ProcessingStatus => {
  if (!status) return ProcessingStatus.Processing;

  const s = status.toLowerCase().trim();

  if (s === "processing" || s === "en cours" || s === "in progress") {
    return ProcessingStatus.Processing;
  }

  if (
    s === "stillnotreviewed" ||
    s === "still not reviewed" ||
    s === "not reviewed" ||
    s === "pas encore verifie"
  ) {
    return ProcessingStatus.StillNotReviewed;
  }

  if (
    s === "completed" || s === "complete" ||
    s === "terminer" || s === "termine" ||
    s === "terminé" || s === "terminee" ||
    s === "done" || s === "fini"
  ) {
    return ProcessingStatus.Completed;
  }

  if (s === "critical" || s === "critique") {
    return ProcessingStatus.Critical;
  }

  if (s === "error" || s === "erreur" || s === "failed") {
    return ProcessingStatus.Error;
  }

  if (s === "unsupportedformat" || s === "unsupported format" || s === "invalid" || s === "invalid image") {
    return ProcessingStatus.UnsupportedFormat;
  }

  if (s === "noresult" || s === "no result" || s === "aucun resultat") {
    return ProcessingStatus.NoResult;
  }

  console.warn("[statusNormalizer] Statut inconnu:", status);
  return ProcessingStatus.Processing;
};


