/* eslint-disable */
import * as React from "react";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { IUser } from "../models";
import { MOCK_USER } from "../mocks";
import { SharePointService } from "../services/SharePointService";

// =====================================================
// APP CONTEXT - Context global de l'application
// =====================================================

// Type des pages possibles
export type PageId =
  | "new-analysis"
  | "my-xrays"
  | "all-xrays"
  | "xray-details"
  | "dashboard"
  | "my-schedule"
  | "global-dashboard"
  | "medical-dashboard";

// Type du context
interface IAppContext {
  user: IUser;
  currentPage: PageId;
  selectedXRayId: number;
  loading: boolean;
  navigate: (page: PageId, xrayId?: number) => void;
}

// Context avec valeurs par defaut
const AppContext = createContext<IAppContext>({
  user: MOCK_USER,
  currentPage: "new-analysis",
  selectedXRayId: 0,
  loading: true,
  navigate: () => { /* noop */ }
});

// Hook pour utiliser le context
export const useApp = (): IAppContext => useContext(AppContext);

// Provider qui enveloppe l'app
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {

  const [user, setUser] = useState<IUser>(MOCK_USER);
  const [currentPage, setCurrentPage] = useState<PageId>("new-analysis");
  const [selectedXRayId, setSelectedXRayId] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Au demarrage : charger le vrai utilisateur depuis SharePoint
  useEffect(() => {
    const loadUser = async (): Promise<void> => {
      try {
        const realUser = await SharePointService.getCurrentUser();
        setUser(realUser);
        console.log("[AppContext] Real user loaded:", realUser);
      }
      catch (error) {
        console.error("[AppContext] Error loading user, using mock:", error);
      }
      finally {
        setLoading(false);
      }
    };

    void loadUser();
  }, []);

  // Navigation
  const navigate = (page: PageId, xrayId?: number): void => {
    setCurrentPage(page);
    if (xrayId !== undefined) {
      setSelectedXRayId(xrayId);
    }
  };

  return (
    <AppContext.Provider value={{ user, currentPage, selectedXRayId, loading, navigate }}>
      {children}
    </AppContext.Provider>
  );
};





