// =====================================================
// ISchedule - Modele de disponibilite medecin
// =====================================================

export interface ISchedule {
  Id: number;
  Title: string;
  DoctorEmail: string;
  DoctorId: number;
  DateDebut: string;
  DateFin: string;
  IsAvailable: boolean;
  Reason: string;
  Notes?: string;
}
