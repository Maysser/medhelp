import { ProcessingStatus } from "./Enums";

// =====================================================
// IXRay - Modele d'une radiographie
// =====================================================

export interface IXRay {
  Id: number;
  Name: string;
  PatientName?: string;
  PatientAge?: number;
  PatientSex?: string;          // Male / Female / Other
  Symptoms?: string;
  MedicalHistory?: string;
  AdditionalNotes?: string;
  ProcessingStatus: ProcessingStatus;
  Summary?: string;

  AnomaliesCount: number;
  ThumbnailUrl?: string;
  ReviewRequested?: boolean;
  ConfidenceScore?: number;

  // Champs systeme SharePoint
  Created: string;
  Modified?: string;
  AuthorId?: number;
  AuthorName?: string;
}







