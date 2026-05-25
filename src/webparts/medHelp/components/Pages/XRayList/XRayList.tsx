/* eslint-disable */
import * as React from "react";
import { useState, useMemo, useEffect } from "react";
import { SearchBox, Dropdown, IDropdownOption, Spinner, SpinnerSize } from "@fluentui/react";
import { FileText, Filter as FilterIcon } from "lucide-react";
import { useApp } from "../../../context/AppContext";
import { XRayCard } from "../../Shared/XRayCard";
import { EmptyState } from "../../Shared/EmptyState";
import { SharePointService } from "../../../services/SharePointService";
import { IXRay, ProcessingStatus } from "../../../models";

// =====================================================
// XRayList - VERSION SHAREPOINT 
// =====================================================


export const XRayList: React.FC = () => {

  // CONTEXTE
  const { user, navigate } = useApp();
  const isDoctor = user.role === "Doctor";

  // STATE
  const [xrays, setXrays] = useState<IXRay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<string>("newest");

  // EFFECT : charger les radios au montage
  useEffect(() => {
    const loadXRays = async (): Promise<void> => {
      setLoading(true);
      try {
        const data = await SharePointService.getXRays(user.role, user.Id);
        setXrays(data);
        console.log("[XRayList] Loaded", data.length, "X-rays from SharePoint");
      }
      catch (error) {
        console.error("[XRayList] Error loading X-rays:", error);
        setXrays([]);
      }
      finally {
        setLoading(false);
      }
    };

    void loadXRays();
  }, [user.Id, user.role]);

  // OPTIONS DROPDOWNS
  const statusOptions: IDropdownOption[] = [
    { key: "all", text: "All Statuses" },
    { key: ProcessingStatus.Processing,       text: "Processing" },
    { key: ProcessingStatus.StillNotReviewed, text: "Not reviewed by doctor" },
    { key: ProcessingStatus.Completed,        text: "Completed" },

    { key: ProcessingStatus.Error,            text: "Error" }
  ];

  const sortOptions: IDropdownOption[] = [
    { key: "newest", text: "Newest first" },
    { key: "oldest", text: "Oldest first" },

  ];

  // FILTRAGE
  const filteredXRays = useMemo(() => {
    let result = [...xrays];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((xray) => {
        const matchName = xray.Name.toLowerCase().indexOf(query) !== -1;
        const matchPatient = xray.PatientName ? xray.PatientName.toLowerCase().indexOf(query) !== -1 : false;
        const matchAuthor = xray.AuthorName ? xray.AuthorName.toLowerCase().indexOf(query) !== -1 : false;
        return matchName || matchPatient || matchAuthor;
      });
    }

    if (statusFilter !== "all") {
      result = result.filter((xray) => xray.ProcessingStatus === statusFilter);
    }

    if (sortOrder === "newest") {
      result.sort((a, b) => new Date(b.Created).getTime() - new Date(a.Created).getTime());
    } else if (sortOrder === "oldest") {
      result.sort((a, b) => new Date(a.Created).getTime() - new Date(b.Created).getTime());
    } else if (sortOrder === "critical") {
      result.sort((a, b) => {
        if (a.ProcessingStatus === ProcessingStatus.Critical && b.ProcessingStatus !== ProcessingStatus.Critical) return -1;
        if (a.ProcessingStatus !== ProcessingStatus.Critical && b.ProcessingStatus === ProcessingStatus.Critical) return 1;
        return new Date(b.Created).getTime() - new Date(a.Created).getTime();
      });
    }

    return result;
  }, [xrays, searchQuery, statusFilter, sortOrder]);

  // CALLBACKS
  const handleXRayClick = (xrayId: number): void => {
    navigate("xray-details", xrayId);
  };

  const resetFilters = (): void => {
    setSearchQuery("");
    setStatusFilter("all");
    setSortOrder("newest");
  };

  // RENDU - Loading
  if (loading) {
    return (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px",
        backgroundColor: "white",
        borderRadius: "8px",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13)",
        fontFamily: "Segoe UI, sans-serif"
      }}>
        <Spinner size={SpinnerSize.large} label="Loading X-rays from SharePoint..." />
      </div>
    );
  }

  // RENDU - Liste
  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>

      {/* EN-TETE */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{
          fontSize: "24px", fontWeight: 700, color: "#323130",
          margin: "0 0 4px 0", display: "flex", alignItems: "center", gap: "12px"
        }}>
          <FileText size={28} color="#0078D4" />
          {isDoctor ? "All X-Rays" : "My X-Rays"}
        </h1>
        <p style={{ fontSize: "14px", color: "#605E5C", margin: 0 }}>
          {isDoctor
            ? "Browse and review all chest X-ray analyses (live from SharePoint)"
            : "Browse your uploaded chest X-ray analyses"
          }
        </p>
      </div>

      {/* BARRE DE FILTRES */}
      <div style={{
        backgroundColor: "white", borderRadius: "8px", padding: "16px",
        marginBottom: "16px",
        boxShadow: "0 1.6px 3.6px 0 rgba(0,0,0,0.13), 0 0.3px 0.9px 0 rgba(0,0,0,0.11)"
      }}>
        <div style={{ marginBottom: "12px" }}>
          <SearchBox
            placeholder={isDoctor ? "Search by name, patient, or author..." : "Search by name..."}
            value={searchQuery}
            onChange={(_, value) => setSearchQuery(value || "")}
            onClear={() => setSearchQuery("")}
          />
        </div>

        <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
          <FilterIcon size={16} color="#605E5C" />

          <div style={{ minWidth: "180px" }}>
            <Dropdown
              placeholder="Filter by status"
              options={statusOptions}
              selectedKey={statusFilter}
              onChange={(_, option) => setStatusFilter(option?.key as string || "all")}
            />
          </div>

          <div style={{ minWidth: "180px" }}>
            <Dropdown
              placeholder="Sort by"
              options={sortOptions}
              selectedKey={sortOrder}
              onChange={(_, option) => setSortOrder(option?.key as string || "newest")}
            />
          </div>

          <div style={{
            marginLeft: "auto", fontSize: "13px",
            color: "#605E5C", fontWeight: 500
          }}>
            {filteredXRays.length} {filteredXRays.length === 1 ? "result" : "results"}
          </div>
        </div>
      </div>

      {/* LISTE OU EMPTY STATE */}
      {filteredXRays.length === 0 ? (
        <EmptyState
          variant={searchQuery || statusFilter !== "all" ? "search" : "empty"}
          title={searchQuery || statusFilter !== "all" ? "No X-rays match your filters" : "No X-rays yet"}
          message={
            searchQuery || statusFilter !== "all"
              ? "Try adjusting your search or filters."
              : "Upload your first chest X-ray to get started."
          }
          actionLabel={searchQuery || statusFilter !== "all" ? "Clear Filters" : "New Analysis"}
          onAction={
            searchQuery || statusFilter !== "all"
              ? resetFilters
              : () => navigate("new-analysis")
          }
        />
      ) : (
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "16px"
        }}>
          {filteredXRays.map((xray) => (
            <XRayCard
              key={xray.Id}
              xray={xray}
              isDoctor={isDoctor}
              onClick={handleXRayClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};





