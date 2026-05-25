import { ProcessingStatus } from "../models/Enums";

// =====================================================
// statusHelper - Labels et couleurs des statuts
// =====================================================

export const getStatusLabel = (status: ProcessingStatus): string => {
  switch (status) {
    case ProcessingStatus.Processing:        return "Processing";
    case ProcessingStatus.StillNotReviewed:  return "Not reviewed by doctor";
    case ProcessingStatus.Completed:         return "Completed";
    case ProcessingStatus.Critical:          return "Critical";
    case ProcessingStatus.Error:             return "Error";
    case ProcessingStatus.NoResult:          return "No Result";
    case ProcessingStatus.UnsupportedFormat: return "Invalid Image";
    default:                                 return "Unknown";
  }
};

export const getStatusColor = (status: ProcessingStatus): string => {
  switch (status) {
    case ProcessingStatus.Processing:        return "#0078D4";
    case ProcessingStatus.StillNotReviewed:  return "#FFB900";
    case ProcessingStatus.Completed:         return "#107C10";
    case ProcessingStatus.Critical:          return "#A4262C";
    case ProcessingStatus.Error:             return "#605E5C";
    case ProcessingStatus.UnsupportedFormat: return "#FFB900";
    case ProcessingStatus.NoResult:          return "#605E5C";
    default:                                 return "#605E5C";
  }
};

export const getStatusBg = (status: ProcessingStatus): string => {
  switch (status) {
    case ProcessingStatus.Processing:        return "#EFF6FC";
    case ProcessingStatus.StillNotReviewed:  return "#FFF4CE";
    case ProcessingStatus.Completed:         return "#DFF6DD";
    case ProcessingStatus.Critical:          return "#FDE7E9";
    case ProcessingStatus.Error:             return "#F3F2F1";
    case ProcessingStatus.UnsupportedFormat: return "#FFF4CE";
    case ProcessingStatus.NoResult:          return "#F3F2F1";
    default:                                 return "#F3F2F1";
  }
};
