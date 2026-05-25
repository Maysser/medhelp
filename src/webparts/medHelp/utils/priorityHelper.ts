import { Priority } from "../models/Enums";

// =====================================================
// Helpers pour la priorite des anomalies
// =====================================================

// Calcule la priorite a partir du score de confiance
export const calculatePriority = (score: number): Priority => {
  if (score >= 80) return Priority.High;
  if (score >= 50) return Priority.Medium;
  return Priority.Low;
};

// Couleur de la priorite (pour Tailwind)
export const getPriorityColor = (priority: Priority): string => {
  switch (priority) {
    case Priority.High:
      return "danger";
    case Priority.Medium:
      return "warning";
    case Priority.Low:
      return "success";
    case Priority.Routine:
      return "neutral";
    default:
      return "neutral";
  }
};

// Label affiche pour la priorite
export const getPriorityLabel = (priority: Priority): string => {
  switch (priority) {
    case Priority.High:
      return "HIGH PRIORITY";
    case Priority.Medium:
      return "MEDIUM PRIORITY";
    case Priority.Low:
      return "LOW PRIORITY";
    case Priority.Routine:
      return "ROUTINE";
    default:
      return "UNKNOWN";
  }
};
