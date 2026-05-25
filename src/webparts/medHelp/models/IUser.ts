// =====================================================
// IUser - Modele de l'utilisateur connecte
// =====================================================

export interface IUser {
  Id: number;
  Title: string;
  Email: string;
  LoginName: string;
  role: string;   // "Doctor" ou "Patient"
}
