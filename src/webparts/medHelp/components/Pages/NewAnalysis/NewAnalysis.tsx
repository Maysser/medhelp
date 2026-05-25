import * as React from "react";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  TextField, PrimaryButton, MessageBar, MessageBarType,
  Spinner, SpinnerSize, DefaultButton, Dropdown
} from "@fluentui/react";
import { Upload, FileImage, Sparkles, X, CheckCircle, Info } from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { MedicalDisclaimer } from "../../Shared/MedicalDisclaimer";
import { SharePointService } from "../../../services/SharePointService";

// =====================================================
// NewAnalysis - VERSION SHAREPOINT
// =====================================================
// Page d'upload d'une nouvelle radiographie :
//   - Drag & drop de l'image (react-dropzone)
//   - Validation de format et taille uniquement
//   - Donnees patient OPTIONNELLES (bonus pour ameliorer l'IA)
//   - Upload reel vers SharePoint
//   - Declenche Power Automate 
// =====================================================

export const NewAnalysis: React.FC = () => {

  const { navigate } = useApp();

  // STATE - Fichier
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  // STATE - Formulaire (TOUT OPTIONNEL)
  const [patientAge, setPatientAge] = useState<string>("");
  const [patientSex, setPatientSex] = useState<string>("");
  const [symptoms, setSymptoms] = useState<string>("");
  const [medicalHistory, setMedicalHistory] = useState<string>("");
  const [additionalNotes, setAdditionalNotes] = useState<string>("");

  // STATE - Upload
  const [uploading, setUploading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  // ===================================================
  // DROPZONE - Validation : format + taille uniquement
  // ===================================================
  const onDrop = (acceptedFiles: File[]): void => {
    if (acceptedFiles.length > 0) {
      const droppedFile = acceptedFiles[0];

      // Validation : format image uniquement (pas de limite de taille)
      if (droppedFile.type.indexOf("image") === -1) {
        setError("Only image files are accepted (JPG, PNG, BMP, etc.)");
        return;
      }

      setFile(droppedFile);
      setError("");

      // Generation de l'apercu
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target && e.target.result) {
          setPreviewUrl(e.target.result as string);
        }
      };
      reader.readAsDataURL(droppedFile);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".bmp"]
    },
    multiple: false
  });

  // ===================================================
  // CALLBACKS
  // ===================================================
  const handleRemoveFile = (): void => {
    setFile(null);
    setPreviewUrl("");
    setError("");
  };

  const handleAnalyze = async (): Promise<void> => {
    // Validation : seulement le fichier est requis
    if (!file) {
      setError("Please upload an X-ray image first.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      // Donnees patient : tout optionnel, on envoie ce qu'on a
      const ageNum = patientAge.trim() ? parseInt(patientAge, 10) : undefined;

      // Creer un fichier avec nom unique (timestamp + nom original)
      const timestamp = new Date().getTime();
      const extension = file.name.lastIndexOf(".") !== -1
        ? file.name.substring(file.name.lastIndexOf("."))
        : "";
      const baseName = file.name.lastIndexOf(".") !== -1
        ? file.name.substring(0, file.name.lastIndexOf("."))
        : file.name;
      const uniqueFile = new File(
        [file],
        timestamp + "_" + baseName + extension,
        { type: file.type }
      );

      const itemId = await SharePointService.uploadXRay(uniqueFile, {
        patientAge: ageNum,
        patientSex: patientSex || undefined,
        symptoms: symptoms.trim() || undefined,
        medicalHistory: medicalHistory.trim() || undefined,
        additionalNotes: additionalNotes.trim() || undefined
      });

      if (itemId) {
        setSuccess(true);
        console.log("[NewAnalysis] X-Ray uploaded with ID:", itemId);

        // Reset apres 2 secondes et redirection vers les details
        setTimeout(() => {
          navigate("xray-details", itemId);
        }, 2000);
      } else {
        setError("Upload failed. Please try again.");
      }
    }
    catch (err) {
      console.error("[NewAnalysis] Upload error:", err);
      setError("An error occurred during upload. Please try again.");
    }
    finally {
      setUploading(false);
    }
  };

  const handleReset = (): void => {
    setFile(null);
    setPreviewUrl("");
    setPatientAge("");
    setPatientSex("");
    setSymptoms("");
    setMedicalHistory("");
    setAdditionalNotes("");
    setError("");
    setSuccess(false);
  };

  // ===================================================
  // RENDU - Page de succes
  // ===================================================
  if (success) {
    return (
      <div style={{
        backgroundColor: "white", borderRadius: "8px", padding: "60px",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)",
        textAlign: "center", fontFamily: "Segoe UI, sans-serif"
      }}>
        <div style={{
          width: "80px", height: "80px", borderRadius: "50%",
          backgroundColor: "#DFF6DD", display: "flex",
          alignItems: "center", justifyContent: "center",
          margin: "0 auto 24px"
        }}>
          <CheckCircle size={48} color="#107C10" />
        </div>

        <h2 style={{ fontSize: "24px", fontWeight: 700, color: "#323130", margin: "0 0 8px 0" }}>
          X-Ray uploaded successfully !
        </h2>

        <p style={{ fontSize: "14px", color: "#605E5C", margin: "0 0 24px 0" }}>
          Your radiograph is being analyzed by AI...
          <br />
          You will be redirected to the details page in a moment.
        </p>

        <Spinner size={SpinnerSize.medium} />
      </div>
    );
  }

  // ===================================================
  // RENDU PRINCIPAL
  // ===================================================
  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

      {/* HEADER */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{
          fontSize: "24px", fontWeight: 700, color: "#323130",
          margin: "0 0 4px 0",
          display: "flex", alignItems: "center", gap: "12px"
        }}>
          <Upload size={28} color="#0078D4" />
          New Analysis
        </h1>
        <p style={{ fontSize: "14px", color: "#605E5C", margin: 0 }}>
          Upload an X-ray for AI-powered analysis
        </p>
      </div>

      {/* DISCLAIMER MEDICAL */}
      <div style={{ marginBottom: "16px" }}>
        <MedicalDisclaimer variant="info" />
      </div>

      {/* MESSAGE D'ERREUR */}
      {error && (
        <div style={{ marginBottom: "16px" }}>
          <MessageBar messageBarType={MessageBarType.error}>
            {error}
          </MessageBar>
        </div>
      )}

      {/* GRID 2 COLONNES */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr",
        gap: "16px", marginBottom: "16px"
      }}>

        {/* COLONNE GAUCHE : DROPZONE (REQUIS) */}
        <div style={{
          backgroundColor: "white", borderRadius: "8px", padding: "20px",
          boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)"
        }}>
          <h2 style={{
            fontSize: "14px", fontWeight: 700, color: "#605E5C",
            margin: "0 0 16px 0", textTransform: "uppercase", letterSpacing: "0.05em",
            display: "flex", alignItems: "center", gap: "8px"
          }}>
            <FileImage size={16} />
            X-Ray Image
            <span style={{ color: "#A4262C" }}>*</span>
          </h2>

          {!file ? (
            // DROPZONE
            <div
              {...getRootProps()}
              style={{
                border: "2px dashed " + (isDragActive ? "#0078D4" : "#E1DFDD"),
                borderRadius: "8px", padding: "60px 20px",
                textAlign: "center",
                cursor: "pointer",
                backgroundColor: isDragActive ? "#F3F9FD" : "transparent",
                transition: "all 0.2s"
              }}
            >
              <input {...getInputProps()} />
              <Upload size={48} color={isDragActive ? "#0078D4" : "#A19F9D"} style={{ margin: "0 auto 12px" }} />
              <p style={{ fontSize: "14px", fontWeight: 600, color: "#323130", margin: "0 0 4px 0" }}>
                {isDragActive ? "Drop the image here" : "Drag & drop an X-ray image"}
              </p>
              <p style={{ fontSize: "12px", color: "#605E5C", margin: "0 0 12px 0" }}>
                or click to browse
              </p>
              <p style={{ fontSize: "11px", color: "#A19F9D", margin: 0 }}>
                Supports : JPG, JPEG, PNG, BMP
              </p>
            </div>
          ) : (
            // APERCU FICHIER
            <div>
              <div style={{
                position: "relative", borderRadius: "8px", overflow: "hidden",
                backgroundColor: "#1B1B1B", minHeight: "300px",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <img
                  src={previewUrl}
                  alt="X-Ray preview"
                  style={{ maxWidth: "100%", maxHeight: "400px", objectFit: "contain" }}
                />
                <button
                  onClick={handleRemoveFile}
                  style={{
                    position: "absolute", top: "8px", right: "8px",
                    width: "32px", height: "32px", borderRadius: "50%",
                    backgroundColor: "rgba(0,0,0,0.7)", color: "white",
                    border: "none", cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ marginTop: "12px", fontSize: "12px", color: "#605E5C" }}>
                <strong>{file.name}</strong>
                <span style={{ marginLeft: "8px" }}>
                  ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
            </div>
          )}
        </div>

        {/* COLONNE DROITE : FORMULAIRE (OPTIONNEL) */}
        <div style={{
          backgroundColor: "white", borderRadius: "8px", padding: "20px",
          boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)"
        }}>
          <h2 style={{
            fontSize: "14px", fontWeight: 700, color: "#605E5C",
            margin: "0 0 8px 0", textTransform: "uppercase", letterSpacing: "0.05em"
          }}>
            Patient Context 
          </h2>

          {/* Indication que c'est optionnel */}
          <div style={{
            display: "flex", alignItems: "flex-start", gap: "8px",
            padding: "10px 12px", backgroundColor: "#F3F9FD",
            borderRadius: "4px", marginBottom: "16px",
            borderLeft: "3px solid #0078D4"
          }}>
            <Info size={14} color="#0078D4" style={{ flexShrink: 0, marginTop: "2px" }} />
            <p style={{ fontSize: "12px", color: "#323130", margin: 0, lineHeight: "1.4" }}>
              Adding patient context is obligatory it helps the AI provide a more accurate and contextual analysis.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

            <Dropdown
              label="Patient Sex"
              placeholder="Select sex..."
              options={[
                { key: "Homme", text: "Homme" },
                { key: "Femme", text: "Femme" }
              ]}
              selectedKey={patientSex || null}
              onChange={(_, opt) => setPatientSex(opt ? String(opt.key) : "")}
            />

            <TextField
              label="Patient Age"
              type="number"
              value={patientAge}
              onChange={(_, val) => setPatientAge(val || "")}
              placeholder="e.g. 45"
              suffix="years"
            />

            <TextField
              label="Symptoms"
              multiline
              rows={3}
              value={symptoms}
              onChange={(_, val) => setSymptoms(val || "")}
              placeholder="e.g. Persistent cough, chest pain..."
            />

            <TextField
              label="Medical History"
              multiline
              rows={3}
              value={medicalHistory}
              onChange={(_, val) => setMedicalHistory(val || "")}
              placeholder="e.g. Smoker, hypertension..."
            />

            <TextField
              label="Additional Notes"
              multiline
              rows={2}
              value={additionalNotes}
              onChange={(_, val) => setAdditionalNotes(val || "")}
              placeholder="Any other relevant information..."
            />
          </div>
        </div>
      </div>

      {/* BOUTONS D'ACTION */}
      <div style={{
        display: "flex", gap: "12px", justifyContent: "flex-end",
        backgroundColor: "white", borderRadius: "8px", padding: "16px",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)"
      }}>
        <DefaultButton
          onClick={handleReset}
          disabled={uploading}
          text="Reset"
        />

        <PrimaryButton
          onClick={handleAnalyze}
          disabled={!file || uploading}
          styles={{ root: { backgroundColor: "#0078D4", borderColor: "#0078D4" } }}
          onRenderText={() => (
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {uploading ? (
                <>
                  <Spinner size={SpinnerSize.xSmall} />
                  Uploading...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Analyze with AI
                </>
              )}
            </span>
          )}
        />
      </div>
    </div>
  );
};










