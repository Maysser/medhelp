/* eslint-disable */
import { spfi, SPFx, SPFI } from "@pnp/sp";
import "@pnp/sp/webs";
import "@pnp/sp/lists";
import "@pnp/sp/items";
import "@pnp/sp/files";
import "@pnp/sp/folders";
import "@pnp/sp/site-users/web";
import "@pnp/sp/site-groups/web";
import "@pnp/sp/fields";
import { WebPartContext } from "@microsoft/sp-webpart-base";

import { IXRay, IAnomaly, IUser, ISchedule, ProcessingStatus, Priority, ReviewStatus } from "../models";
import { normalizeStatus } from "../utils/statusNormalizer";
import { cleanHtml } from "../utils/htmlCleaner";

// =====================================================
// SHAREPOINT SERVICE - Version finale corrigee
// =====================================================
// Colonnes reelles DetectedAnomalies :
//   Title           = Titre anomalie
//   Anomaly         = Type anomalie
//   Explanation     = Explication
//   ConfidenceScore = Score confiance
//   RelatedXRay     = Lookup vers radio (PAS RelatedXRayId)
//   Priority        = High/Medium/Low/Routine
//   ReviewStatus    = PendingReview/Confirmed/...
//   LocationAnomalie= Localisation
//   MedicalComment  = Commentaire medecin
//   ReviewedBy:     = Medecin validateur (InternalName: ReviewedBy_x003a_)
//   ReviewedDates   = Date validation
// =====================================================

const LIST_RADIOS_ID = "02652576-1020-4c12-9459-651d8cdaaa6f";
const LIST_ANOMALIES = "DetectedAnomalies";
const GROUP_DOCTORS = "Doctors";

export class SharePointService {

  private static _sp: SPFI;

  public static init(context: WebPartContext): void {
    SharePointService._sp = spfi().using(SPFx(context));
    console.log("[SharePointService] Initialized");
  }

  private static _check(): void {
    if (!SharePointService._sp) {
      throw new Error("SharePointService not initialized.");
    }
  }

  // ===================================================
  // DEBUG
  // ===================================================
  public static async listAllLists(): Promise<any[]> {
    SharePointService._check();
    const sp = SharePointService._sp;
    const lists = await sp.web.lists
      .select("Id", "Title", "RootFolder/ServerRelativeUrl")
      .expand("RootFolder")();
    return lists.filter((l: any) => !l.Title.startsWith("_"));
  }

  // ===================================================
  // USER METHODS
  // ===================================================

  public static async getCurrentUser(): Promise<IUser> {
    SharePointService._check();
    const sp = SharePointService._sp;

    const user = await sp.web.currentUser();
    const isDoctor = await SharePointService.isUserDoctor();

    return {
      Id: user.Id,
      Title: user.Title,
      Email: user.Email || "",
      LoginName: user.LoginName,
      role: isDoctor ? "Doctor" : "Patient"
    };
  }

  public static async isUserDoctor(): Promise<boolean> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      const groups = await sp.web.currentUser.groups();
      let found = false;
      for (let i = 0; i < groups.length; i++) {
        if (groups[i].Title === GROUP_DOCTORS) {
          found = true;
          break;
        }
      }
      return found;
    }
    catch (error) {
      console.error("[SharePointService] Error checking Doctor group:", error);
      return false;
    }
  }

  // ===================================================
  // HELPER : Mapping item -> IXRay
  // ===================================================
  private static _mapItemToXRay(item: any): IXRay {
    let thumbnailUrl: string | undefined;
    if (item.FileRef) {
      thumbnailUrl = "https://82xr1k.sharepoint.com" + item.FileRef;
    }

    return {
      Id: item.Id,
      Name: item.FileLeafRef || item.Title || "Untitled",
      PatientAge: item.PatientAge,
      PatientSex: item.PatientSex,
      Symptoms: cleanHtml(item.Symptoms),
      MedicalHistory: cleanHtml(item.MedicalHistory),
      AdditionalNotes: cleanHtml(item.AdditionalNotes),
      ProcessingStatus: normalizeStatus(item.ProcessingStatus),
      Summary: cleanHtml(item.Summary),

      AnomaliesCount: item.AnomaliesCount || 0,
      ReviewRequested: item.ReviewRequested || false,
      ThumbnailUrl: thumbnailUrl,
      Created: item.Created,
      Modified: item.Modified,
      AuthorId: item.Author ? item.Author.Id : undefined,
      AuthorName: item.Author ? item.Author.Title : undefined
    };
  }

  // ===================================================
  // HELPER : Mapping item -> IAnomaly
  // Utilise les vrais noms internes SharePoint
  // ===================================================
  private static _mapItemToAnomaly(item: any): IAnomaly {
    return {
      Id: item.Id,
      // Title = nom affiché, Anomaly = type anomalie
      Title: item.Title || "",
      Anomaly: item.Anomaly || item.Title || "",
      Explanation: cleanHtml(item.Explanation),
      ConfidenceScore: item.ConfidenceScore || 0,
      // RelatedXRay (Lookup) -> on recupere l'ID
      RelatedXRayId: item.RelatedXRay ? item.RelatedXRay.Id : 0,
      Priority: (item.Priority as Priority) || Priority.Routine,
      ReviewStatus: (item.ReviewStatus as ReviewStatus) || ReviewStatus.PendingReview,
      LocationAnomalie: item.LocationAnomalie,
      MedicalComment: cleanHtml(item.MedicalComment),
      // ReviewedBy: (InternalName: ReviewedBy_x003a_)
      /* eslint-disable dot-notation */
      ReviewedBy: item["ReviewedBy_x003a_"] ? item["ReviewedBy_x003a_"].Title : undefined
      /* eslint-enable dot-notation */,
      ReviewedDates: item.ReviewedDates,
      Created: item.Created,
      Modified: item.Modified
    };
  }

  // ===================================================
  // X-RAYS METHODS
  // ===================================================

  public static async getXRays(role: string, userId: number): Promise<IXRay[]> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      let query = sp.web.lists
        .getById(LIST_RADIOS_ID)
        .items
        .select(
          "Id", "Title", "FileLeafRef", "FileRef",
          "PatientAge", "PatientSex",
          "Symptoms", "MedicalHistory", "AdditionalNotes",
          "ProcessingStatus", "Summary",
          "AnomaliesCount", "ReviewRequested",
          "Created", "Modified",
          "Author/Id", "Author/Title"
        )
        .expand("Author")
        .top(100);

      if (role === "Patient") {
        query = query.filter("Author/Id eq " + userId);
      }

      const items = await query();
      return items.map((item: any) => SharePointService._mapItemToXRay(item));
    }
    catch (error) {
      console.error("[SharePointService] getXRays error:", error);
      return [];
    }
  }

  public static async getXRayById(id: number): Promise<IXRay | null> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      const item: any = await sp.web.lists
        .getById(LIST_RADIOS_ID)
        .items
        .getById(id)
        .select(
          "Id", "Title", "FileLeafRef", "FileRef",
          "PatientAge", "PatientSex",
          "Symptoms", "MedicalHistory", "AdditionalNotes",
          "ProcessingStatus", "Summary",
          "AnomaliesCount", "ReviewRequested",
          "Created", "Modified",
          "Author/Id", "Author/Title"
        )
        .expand("Author")();

      return SharePointService._mapItemToXRay(item);
    }
    catch (error) {
      console.error("[SharePointService] getXRayById error:", error);
      return null;
    }
  }

  // ===================================================
  // ANOMALIES METHODS
  // Utilise les vrais noms internes SharePoint
  // ===================================================

  public static async getAnomalies(xrayId: number): Promise<IAnomaly[]> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      const items = await sp.web.lists
        .getByTitle(LIST_ANOMALIES)
        .items
        .filter("RelatedXRay/Id eq " + xrayId)
        .select(
          "Id", "Title", "Anomaly", "Explanation", "ConfidenceScore",
          "RelatedXRay/Id", "Priority", "ReviewStatus",
          "LocationAnomalie", "MedicalComment",
          "ReviewedBy_x003a_/Title", "ReviewedDates",
          "Created", "Modified"
        )
        .expand("RelatedXRay,ReviewedBy_x003a_")
        .top(100)();

      return items.map((item: any) => SharePointService._mapItemToAnomaly(item));
    }
    catch (error) {
      console.error("[SharePointService] getAnomalies error:", error);
      return [];
    }
  }

  public static async getAllAnomalies(): Promise<IAnomaly[]> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      const items = await sp.web.lists
        .getByTitle(LIST_ANOMALIES)
        .items
        .select(
          "Id", "Title", "Anomaly", "Explanation", "ConfidenceScore",
          "RelatedXRay/Id", "Priority", "ReviewStatus",
          "LocationAnomalie", "MedicalComment",
          "ReviewedBy_x003a_/Title", "ReviewedDates",
          "Created", "Modified"
        )
        .expand("RelatedXRay,ReviewedBy_x003a_")
        .top(200)();

      return items.map((item: any) => SharePointService._mapItemToAnomaly(item));
    }
    catch (error) {
      console.error("[SharePointService] getAllAnomalies error:", error);
      return [];
    }
  }

  // ===================================================
  // VALIDATION
  // ===================================================
  public static async validateAnomaly(
    anomalyId: number,
    newStatus: ReviewStatus,
    comment: string,
    reviewerId: number
  ): Promise<boolean> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      // ReviewedBy: (InternalName: ReviewedBy_x003a_)
      // Pour l'update : utiliser ReviewedBy_x003a_Id (lookup user id)
      const updateData: any = {
        ReviewStatus: newStatus,
        MedicalComment: comment,
        ReviewedDates: new Date().toISOString()
      };

      // Ajouter le reviewer si fourni
      if (reviewerId) {
        updateData["ReviewedBy_x003a_Id"] = reviewerId;
      }

      await sp.web.lists
        .getByTitle(LIST_ANOMALIES)
        .items
        .getById(anomalyId)
        .update(updateData);

      console.log("[SharePointService] Anomaly validated:", anomalyId);
      return true;
    }
    catch (error) {
      console.error("[SharePointService] validateAnomaly error:", error);
      return false;
    }
  }

  // ===================================================
  // UPLOAD - Nom unique genere dans NewAnalysis.tsx
  // ===================================================
  public static async uploadXRay(
    file: File,
    metadata: {
      patientAge?: number;
      patientSex?: string;
      symptoms?: string;
      medicalHistory?: string;
      additionalNotes?: string;
    }
  ): Promise<number | null> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      // Recuperer l'URL du dossier de la liste
      const listInfo: any = await sp.web.lists
        .getById(LIST_RADIOS_ID)
        .select("RootFolder/ServerRelativeUrl")
        .expand("RootFolder")();
      const folderUrl = listInfo.RootFolder.ServerRelativeUrl;

      // Upload du fichier (nom unique genere dans NewAnalysis.tsx)
      console.log("[SharePointService] Uploading:", file.name);
      await sp.web
        .getFolderByServerRelativePath(folderUrl)
        .files
        .addUsingPath(file.name, file, { Overwrite: false });

      // Recuperer l'item cree
      const items: any = await sp.web.lists
        .getById(LIST_RADIOS_ID)
        .items
        .filter("FileLeafRef eq '" + file.name + "'")
        .top(1)();

      if (!items || items.length === 0) {
        throw new Error("Item not found after upload");
      }

      const itemId = items[0].Id;

      // Mettre a jour les metadonnees
      await sp.web.lists
        .getById(LIST_RADIOS_ID)
        .items
        .getById(itemId)
        .update({
          PatientAge: metadata.patientAge,
          PatientSex: metadata.patientSex,
          Symptoms: metadata.symptoms,
          MedicalHistory: metadata.medicalHistory,
          AdditionalNotes: metadata.additionalNotes,
          ProcessingStatus: ProcessingStatus.Processing,
          AnomaliesCount: 0
        });

      console.log("[SharePointService] X-Ray uploaded successfully:", itemId);
      return itemId;
    }
    catch (error) {
      console.error("[SharePointService] uploadXRay error:", error);
      return null;
    }
  }

  // ===================================================
  // MARK AS REVIEWED - Médecin valide une radio
  // ===================================================
  public static async markAsReviewed(
    xrayId: number,
    doctorNote: string,
    anomalyDecisions: { anomalyId: number; decision: ReviewStatus }[],
    reviewerId?: number
  ): Promise<boolean> {
    SharePointService._check();
    const sp = SharePointService._sp;

    try {
      // 1. Mettre a jour le statut + avis medecin sur la radio
      await sp.web.lists
        .getById(LIST_RADIOS_ID)
        .items
        .getById(xrayId)
        .update({
          ProcessingStatus: ProcessingStatus.Completed,
          AdditionalNotes: doctorNote
        });

      // 2. Mettre a jour chaque anomalie avec sa decision
      for (let i = 0; i < anomalyDecisions.length; i++) {
        const decision = anomalyDecisions[i];
        await sp.web.lists
          .getByTitle(LIST_ANOMALIES)
          .items
          .getById(decision.anomalyId)
          .update({
            ReviewStatus: decision.decision,
            MedicalComment: doctorNote,
            ReviewedDates: new Date().toISOString(),
            /* eslint-disable-next-line dot-notation */
            ...(reviewerId !== undefined ? { ["ReviewedBy_x003a_Id"]: reviewerId } : {})
          });
      }

      console.log("[SharePointService] X-Ray marked as reviewed:", xrayId);
      return true;
    }
    catch (error) {
      console.error("[SharePointService] markAsReviewed error:", error);
      return false;
    }
  }


  // ===================================================
  // DOCTOR SCHEDULE - Disponibilite medecin
  // ===================================================

  // Verifier si medecin disponible aujourd hui
  public static async isTodayAvailable(
    doctorEmail: string
  ): Promise<boolean> {
    SharePointService._check();
    const sp = SharePointService._sp;
    try {
      const today = new Date().toISOString().split("T")[0];
      const items = await sp.web.lists
        .getByTitle("DoctorSchedule")
        .items
        .filter(
          "DoctorEmail eq '" + doctorEmail + "'" +
          " and DateDebut le '" + today + "'" +
          " and DateFin ge '" + today + "'" +
          " and IsAvailable eq 0"
        )
        .top(1)();
      return items.length === 0;
    } catch (error) {
      console.error("[SharePointService] isTodayAvailable error:", error);
      return true;
    }
  }

  // Recuperer le planning semaine
  public static async getWeekSchedule(
    doctorEmail: string
  ): Promise<ISchedule[]> {
    SharePointService._check();
    const sp = SharePointService._sp;
    try {
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay() + 1);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);

      const items = await sp.web.lists
        .getByTitle("DoctorSchedule")
        .items
        .filter(
          "DoctorEmail eq '" + doctorEmail + "'" +
          " and DateFin ge '" + weekStart.toISOString().split("T")[0] + "'" +
          " and DateDebut le '" + weekEnd.toISOString().split("T")[0] + "'"
        )
        .select("Id", "Title", "DoctorEmail", "DoctorId",
                "DateDebut", "DateFin", "IsAvailable", "Reason", "Notes")
        .orderBy("DateDebut", true)
        .top(50)();

      return items.map((item: any) => ({
        Id: item.Id,
        Title: item.Title || "",
        DoctorEmail: item.DoctorEmail || "",
        DoctorId: item.DoctorId || 0,
        DateDebut: item.DateDebut,
        DateFin: item.DateFin,
        IsAvailable: item.IsAvailable || false,
        Reason: item.Reason || "Other",
        Notes: item.Notes || ""
      }));
    } catch (error) {
      console.error("[SharePointService] getWeekSchedule error:", error);
      return [];
    }
  }

  // Ajouter une absence
  public static async addAbsence(
    doctorEmail: string,
    doctorId: number,
    doctorName: string,
    dateDebut: string,
    dateFin: string,
    reason: string,
    notes: string
  ): Promise<boolean> {
    SharePointService._check();
    const sp = SharePointService._sp;
    try {
      await sp.web.lists
        .getByTitle("DoctorSchedule")
        .items
        .add({
          Title: doctorName,
          DoctorEmail: doctorEmail,
          DoctorId: doctorId,
          DateDebut: dateDebut,
          DateFin: dateFin,
          IsAvailable: false,
          Reason: reason,
          Notes: notes
        });
      console.log("[SharePointService] Absence added !");
      return true;
    } catch (error) {
      console.error("[SharePointService] addAbsence error:", error);
      return false;
    }
  }

  // Supprimer une absence
  public static async deleteAbsence(absenceId: number): Promise<boolean> {
    SharePointService._check();
    const sp = SharePointService._sp;
    try {
      await sp.web.lists
        .getByTitle("DoctorSchedule")
        .items
        .getById(absenceId)
        .delete();
      console.log("[SharePointService] Absence deleted !");
      return true;
    } catch (error) {
      console.error("[SharePointService] deleteAbsence error:", error);
      return false;
    }
  }


  // ===================================================
  // REQUEST REVIEW - Patient demande verification
  // ===================================================
  public static async requestReview(xrayId: number): Promise<boolean> {
    SharePointService._check();
    const sp = SharePointService._sp;
    try {
      await sp.web.lists
        .getById(LIST_RADIOS_ID)
        .items
        .getById(xrayId)
        .update({ ReviewRequested: true });
      console.log("[SharePointService] Review requested for ID:", xrayId);
      return true;
    } catch (error) {
      console.error("[SharePointService] requestReview error:", error);
      return false;
    }
  }


  // ===================================================
  // GENERATE REPORT - Appel Flow Power Automate
  // ===================================================
  public static async generateReport(radioId: number): Promise<boolean> {
    try {
      const FLOW_URL = "https://903b130c0e0fe7e59052f63e43d6d0.4f.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/a049481732a449e79f6968bd35653089/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=9EszN-fS284-IXBV9bDWY4hLk8P9RnCMB9Nw_rsPmnk";
      const response = await fetch(FLOW_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ radioId: radioId })
      });
      return response.ok;
    } catch (e) {
      console.error("[SharePointService] generateReport error:", e);
      return false;
    }
  }

  // ===================================================
  // GET REPORT URL - Cherche rapport dans GeneratedReports
  // ===================================================
  public static async getReportUrl(radioId: number): Promise<string | undefined> {
    try {
      SharePointService._check();
      const sp = SharePointService._sp;
      const items = await sp.web.lists
        .getByTitle("GeneratedReports")
        .items
        .filter("RelatedXRay/Id eq " + radioId)
        .select("FileRef", "RelatedXRay/Id")
        .expand("RelatedXRay")
        .top(1)();
      if (items.length > 0) {
        return "https://82xr1k.sharepoint.com" + items[0].FileRef;
      }
      return undefined;
    } catch (e) {
      console.error("[SharePointService] getReportUrl error:", e);
      return undefined;
    }
  }
}




