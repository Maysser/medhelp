// =====================================================
// ENUMS - Valeurs canoniques SharePoint
// =====================================================

// Statut de traitement d'une radiographie
export enum ProcessingStatus {
  Processing        = "Processing",        // Analyse IA en cours
  StillNotReviewed  = "StillNotReviewed",  // IA terminé, médecin pas encore validé
  Completed         = "Completed",         // Médecin a validé
  Critical          = "Critical",          // Cas critique
  Error             = "Error",             // Erreur analyse
  NoResult          = "NoResult",          // Pas de résultat
  UnsupportedFormat = "UnsupportedFormat"  // Image non valide
}

// Priorite d'une anomalie detectee
export enum Priority {
  High    = "High",
  Medium  = "Medium",
  Low     = "Low",
  Routine = "Routine"
}

// Statut de validation d'une anomalie
export enum ReviewStatus {
  PendingReview       = "PendingReview",
  Confirmed           = "Confirmed",
  Rejected            = "Rejected",
  NeedsFurtherReview  = "NeedsFurtherReview"
}
