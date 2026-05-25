/* eslint-disable */
import * as React from "react";
import * as ReactDom from "react-dom";
import { Version } from "@microsoft/sp-core-library";
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField
} from "@microsoft/sp-property-pane";
import { BaseClientSideWebPart } from "@microsoft/sp-webpart-base";
import { IReadonlyTheme } from "@microsoft/sp-component-base";

import { spfi, SPFx } from "@pnp/sp";
import "@pnp/sp/webs";
import "@pnp/sp/lists";
import "@pnp/sp/items";
import "@pnp/sp/files";
import "@pnp/sp/folders";
import "@pnp/sp/site-users/web";
import "@pnp/sp/site-groups/web";
import "@pnp/sp/fields";

import "./styles/tailwind-styles.scss";

import * as strings from "MedHelpWebPartStrings";
import MedHelp from "./components/MedHelp";
import { IMedHelpProps } from "./components/IMedHelpProps";

import { SharePointService } from "./services/SharePointService";

export interface IMedHelpWebPartProps {
  description: string;
}

export default class MedHelpWebPart extends BaseClientSideWebPart<IMedHelpWebPartProps> {

  private _isDarkTheme: boolean = false;
  private _environmentMessage: string = "";

  protected async onInit(): Promise<void> {
    await super.onInit();

    SharePointService.init(this.context);

    // Expose le service ET PnPjs pour le debug
    (window as any).MedHelpService = SharePointService;
    (window as any).sp = spfi().using(SPFx(this.context));

    console.log("[MedHelp] PnPjs v4 + SharePointService initialized");
    console.log("[DEBUG] Use window.MedHelpService or window.sp to test");
  }

  public render(): void {
    const element: React.ReactElement<IMedHelpProps> = React.createElement(
      MedHelp,
      {
        description: this.properties.description,
        isDarkTheme: this._isDarkTheme,
        environmentMessage: this._environmentMessage,
        hasTeamsContext: !!this.context.sdks.microsoftTeams,
        userDisplayName: this.context.pageContext.user.displayName
      }
    );

    ReactDom.render(element, this.domElement);
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (!currentTheme) return;

    this._isDarkTheme = !!currentTheme.isInverted;
    const { semanticColors } = currentTheme;

    if (semanticColors) {
      this.domElement.style.setProperty("--bodyText", semanticColors.bodyText || null);
      this.domElement.style.setProperty("--link", semanticColors.link || null);
      this.domElement.style.setProperty("--linkHovered", semanticColors.linkHovered || null);
    }
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse("1.0");
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: { description: strings.PropertyPaneDescription },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyPaneTextField("description", {
                  label: strings.DescriptionFieldLabel
                })
              ]
            }
          ]
        }
      ]
    };
  }
}

