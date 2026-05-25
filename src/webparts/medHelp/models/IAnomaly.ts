import { Priority, ReviewStatus } from "./Enums";

// =====================================================
// IAnomaly - Modele d'une anomalie detectee
// =====================================================
// MAPPING avec les colonnes SharePoint :
//   - Title           => Title
//   - Anomaly         => Anomaly
//   - Explanation     => Explanation
//   - ConfidenceScore => ConfidenceScore
//   - RelatedXRayId   => RelatedXRay (lookup id)
//   - Priority        => Priority
//   - ReviewStatus    => ReviewStatus
//   - LocationAnomalie => LocationAnomalie
//   - MedicalComment  => MedicalComment
//   - ReviewedById    => ReviewedBy (lookup user)
//   - ReviewedDates   => ReviewedDates
// =====================================================

export interface IAnomaly {
  Id: number;
  Title: string;
  Anomaly: string;
  Explanation: string;
  ConfidenceScore: number;
  RelatedXRayId: number;
  Priority: Priority;
  ReviewStatus: ReviewStatus;

  // Champs SharePoint (avec les noms exacts)
  LocationAnomalie?: string;
  MedicalComment?: string;
  ReviewedBy?: string;
  ReviewedById?: number;
  ReviewedDates?: string;

  // Champs systeme (optionnels pour les mocks)
  Created: string;
  Modified?: string;          // OPTIONNEL maintenant
  AuthorId?: number;
  AuthorName?: string;
}
