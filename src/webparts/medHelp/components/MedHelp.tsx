import * as React from "react";
import { IMedHelpProps } from "./IMedHelpProps";
import { AppProvider } from "../context/AppContext";
import { Layout } from "./Layout/Layout";

// =====================================================
// MEDHELP - Composant racine de l'application
// =====================================================
export default class MedHelp extends React.Component<IMedHelpProps, {}> {
  public render(): React.ReactElement<IMedHelpProps> {
    return (
      <AppProvider>
        <Layout />
      </AppProvider>
    );
  }
}
