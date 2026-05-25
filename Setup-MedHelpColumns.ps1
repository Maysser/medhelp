# =====================================================
# MEDHELP - Script PnP PowerShell 2.x (Version 4 FINALE)
# =====================================================
# Version simple sans fonctions, plus robuste avec PnP 2.x
# =====================================================

# CONFIGURATION
$SiteUrl = "https://82xr1k.sharepoint.com/sites/MedHelp"
$LIST_RADIOS = "Radiographies thoraciques"

# CONNEXION
Write-Host ""
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host "  MEDHELP - Setup SharePoint v4 (Final)" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""

try {
    Write-Host "[INFO] Connexion a $SiteUrl..." -ForegroundColor Yellow
    Connect-PnPOnline -Url $SiteUrl -UseWebLogin -ErrorAction Stop
    Write-Host "[OK] Connecte avec succes." -ForegroundColor Green
    Write-Host ""
}
catch {
    Write-Host "[ERREUR] Connexion echouee : $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# =====================================================
# RECUPERER LA LISTE RADIOS - METHODE GET-PNPLIST
# =====================================================
Write-Host "[INFO] Recuperation de la liste Radiographies..." -ForegroundColor Yellow

# On recupere l'OBJET List avec Get-PnPList
$radiosList = Get-PnPList | Where-Object { $_.Title -eq $LIST_RADIOS }

if ($null -eq $radiosList) {
    Write-Host "[ERREUR] Liste '$LIST_RADIOS' introuvable !" -ForegroundColor Red
    Write-Host "[INFO] Listes disponibles :" -ForegroundColor Yellow
    Get-PnPList | Where-Object { -not $_.Hidden } | Select-Object Title, Id | Format-Table
    exit 1
}

Write-Host "[OK] Liste trouvee !" -ForegroundColor Green
Write-Host "  Title       : $($radiosList.Title)" -ForegroundColor White
Write-Host "  Id          : $($radiosList.Id)" -ForegroundColor White
Write-Host "  RootFolder  : $($radiosList.RootFolder.ServerRelativeUrl)" -ForegroundColor White
Write-Host ""

# =====================================================
# 1. AJOUT DES COLONNES SUR LA LISTE RADIOS
# =====================================================
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host "  LISTE 1 : Radiographies thoraciques" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan

# Liste des colonnes a ajouter (Type Number, Note, Boolean)
$columnsRadios = @(
    @{ Name = "PatientAge";       Type = "Number" },
    @{ Name = "Symptoms";         Type = "Note" },
    @{ Name = "MedicalHistory";   Type = "Note" },
    @{ Name = "AdditionalNotes";  Type = "Note" },
    @{ Name = "ConfidenceScore";  Type = "Number" },
    @{ Name = "IsCritical";       Type = "Boolean" },
    @{ Name = "AnomaliesCount";   Type = "Number" }
)

foreach ($col in $columnsRadios) {
    $name = $col.Name
    $type = $col.Type

    # Verifier si existe deja
    $existing = Get-PnPField -List $radiosList -Identity $name -ErrorAction SilentlyContinue

    if ($null -ne $existing) {
        Write-Host "  [SKIP] $name deja existant" -ForegroundColor DarkGray
        continue
    }

    # Ajouter via XML pour eviter les problemes
    try {
        $xml = "<Field Type='$type' Name='$name' DisplayName='$name' StaticName='$name' />"
        Add-PnPFieldFromXml -List $radiosList -FieldXml $xml -ErrorAction Stop | Out-Null
        Write-Host "  [ADD]  $name ($type) ajoute" -ForegroundColor Green
    }
    catch {
        Write-Host "  [ERR]  $name : $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""

# =====================================================
# 2. RECUPERER LA LISTE GENERATED REPORTS
# =====================================================
Write-Host "[INFO] Recuperation de GeneratedReports..." -ForegroundColor Yellow

$reportsList = Get-PnPList | Where-Object { $_.Title -eq "GeneratedReports" }

if ($null -eq $reportsList) {
    Write-Host "[ERREUR] Liste 'GeneratedReports' introuvable !" -ForegroundColor Red
    exit 1
}

Write-Host "[OK] GeneratedReports trouvee !" -ForegroundColor Green
Write-Host ""

# =====================================================
# 3. AJOUT LOOKUP RELATEDXRAY SUR GENERATED REPORTS
# =====================================================
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host "  LISTE 3 : GeneratedReports" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan

# Verifier si RelatedXRay existe deja
$existingLookup = Get-PnPField -List $reportsList -Identity "RelatedXRay" -ErrorAction SilentlyContinue

if ($null -ne $existingLookup) {
    Write-Host "  [SKIP] RelatedXRay deja existant" -ForegroundColor DarkGray
}
else {
    try {
        # Utiliser l'ID GUID de la liste cible
        $listId = $radiosList.Id.ToString()
        $xmlLookup = "<Field Type='Lookup' Name='RelatedXRay' DisplayName='RelatedXRay' " +
                     "StaticName='RelatedXRay' List='{$listId}' ShowField='Title' />"

        Add-PnPFieldFromXml -List $reportsList -FieldXml $xmlLookup -ErrorAction Stop | Out-Null
        Write-Host "  [ADD]  RelatedXRay (Lookup) ajoute" -ForegroundColor Green
    }
    catch {
        Write-Host "  [ERR]  RelatedXRay : $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host ""

# RESUME
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host "  TERMINE !" -ForegroundColor Green
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Verifie dans SharePoint : $SiteUrl" -ForegroundColor Yellow
Write-Host ""

Disconnect-PnPOnline
Write-Host "[OK] Deconnecte." -ForegroundColor Green
