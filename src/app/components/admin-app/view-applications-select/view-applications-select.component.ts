// Copyright 2021 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { Component, OnInit, Input, inject, viewChild } from '@angular/core';
import {
  View,
  ApplicationTemplate,
  ApplicationService,
  Application,
} from '../../../generated/player-api';
import {
  UntypedFormControl,
  FormGroupDirective,
  NgForm,
  Validators,
  FormsModule,
} from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { CrucibleDialogService } from '@cmusei/crucible-common';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle,
} from '@angular/material/expansion';
import { MatFormField, MatLabel, MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/autocomplete';
import { MatButton } from '@angular/material/button';
import { MatCard } from '@angular/material/card';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { AppIconPipe } from '../../../pipes/app-icon.pipe';

@Component({
  selector: 'app-view-applications-select',
  templateUrl: './view-applications-select.component.html',
  styleUrls: ['./view-applications-select.component.scss'],
  imports: [
    AppIconPipe,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    MatExpansionPanelTitle,
    MatFormField,
    MatLabel,
    MatInput,
    MatSelect,
    FormsModule,
    MatOption,
    MatButton,
    MatCard,
    MatProgressSpinner,
  ],
})
export class ViewApplicationsSelectComponent implements OnInit {
  applicationService = inject(ApplicationService);
  private confirmDialogService = inject(CrucibleDialogService);

  @Input() view: View;
  readonly child = viewChild(ViewApplicationsSelectComponent);

  public nameFormControl = new UntypedFormControl('', [
    Validators.required,
    Validators.minLength(3),
  ]);

  public urlFormControl = new UntypedFormControl('', [Validators.required]);

  public iconFormControl = new UntypedFormControl('', [Validators.required]);

  public matcher = new AppErrorStateMatcher();

  public applications: Array<Application>;
  public applicationTemplates = new Array<ApplicationTemplate>();
  public currentApp: Application;
  public isLoading: boolean;

  /**
   * Initialization
   */
  ngOnInit() {
    this.isLoading = false;

    if (!this.view) {
      // either a team or a view must be provided, so roles and permissions will not be functional
      console.log(
        'The applications select component requires either an view, therefore will be non-functional.',
      );
      return;
    } else {
      this.updateApplications();
    }

    this.applicationService.getApplicationTemplates().subscribe((appTmps) => {
      this.applicationTemplates = appTmps;
    });
  }

  /**
   * Called to update the list of apps for the view
   */
  updateApplications() {
    this.isLoading = true;
    this.applicationService
      .getViewApplications(this.view.id)
      .subscribe((appInsts) => {
        this.applications = appInsts;
        this.isLoading = false;
      });
  }

  /**
   * Saves the application name
   * @param name New name of the application
   * @param id app Guid
   */
  saveApplicationName(name: string, id: string): void {
    if (name === '') {
      name = null;
    }

    // if (!this.nameFormControl.hasError('minlength') && !this.nameFormControl.hasError('required')) {
    this.applicationService.getApplication(id).subscribe((app) => {
      app.name = name;
      this.saveApplication(app);
    });
    // }
  }

  /**
   * Saves the application url
   * @param url New url for the application
   * @param id app Guid
   */
  saveApplicationUrl(url: string, id: string): void {
    if (url === '') {
      url = null;
    }

    // if (!this.urlFormControl.hasError('required')) {
    this.applicationService.getApplication(id).subscribe((app) => {
      app.url = url;
      this.saveApplication(app);
    });
    // }
  }

  /**
   * Saves the application icon path
   * @param iconPath New icon path for the application
   * @param id app Guid
   */
  saveApplicationIcon(iconPath: string, id: string): void {
    if (iconPath === '') {
      iconPath = null;
    }

    // if (!this.iconFormControl.hasError('required')) {
    this.applicationService.getApplication(id).subscribe((app) => {
      app.icon = iconPath;
      this.saveApplication(app);
    });
    // }
  }

  /**
   * Saves the application embeddable flag
   * @param application The changed application object
   */
  saveApplicationEmbeddable(application: Application): void {
    this.saveApplication(application);
  }

  /**
   * Saves the application load in background flag
   * @param application The changed application object
   */
  saveApplicationLoadInBackground(application: Application): void {
    this.saveApplication(application);
  }

  saveApplicationTemplateId(application: Application): void {
    this.saveApplication(application);
  }

  /**
   * Generically saves the application for the view and updates the applications list
   */
  saveApplication(app: Application) {
    this.applicationService.updateApplication(app.id, app).subscribe(() => {
      // Don't update local array - ngModel binding keeps it in sync
      console.log('Application updated');
    });
  }

  /**
   * Removes an app from the view
   * @param app The app to delete
   */
  deleteViewApplication(app: Application) {
    this.confirmDialogService
      .confirm({
        title: 'Delete Application',
        message:
          'Are you sure that you want to remove the application ' +
          this.getAppName(app) +
          '?',
        confirmText: 'Remove',
        cancelText: 'Cancel',
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.applicationService.deleteApplication(app.id).subscribe(() => {
            console.log('successfully deleted application');
            this.updateApplications();
          });
        }
      });
  }

  getAppName(app: Application) {
    if (app.name != null) {
      return app.name;
    } else if (
      app.applicationTemplateId != null &&
      this.applicationTemplates?.length > 0
    ) {
      const template = this.applicationTemplates.find(
        (x) => x.id === app.applicationTemplateId,
      );

      if (template != null) {
        return template.name;
      } else {
        return 'Application';
      }
    } else {
      return 'Application';
    }
  }

  getAppIcon(app: Application) {
    if (app.icon != null) {
      return app.icon;
    } else if (
      app.applicationTemplateId != null &&
      this.applicationTemplates?.length > 0
    ) {
      const template = this.applicationTemplates.find(
        (x) => x.id === app.applicationTemplateId,
      );

      if (template != null) {
        return template.icon;
      } else {
        return 'assets/img/SP_Icon_Dashboard.png';
      }
    } else {
      return 'assets/img/SP_Icon_Dashboard.png';
    }
  }

  /**
   * True when another template has the same name, so the option also shows the url to tell them apart.
   */
  sharesName(template: ApplicationTemplate): boolean {
    const name = (template.name ?? '').trim().toLowerCase();
    return this.applicationTemplates.some(
      (x) =>
        x.id !== template.id && (x.name ?? '').trim().toLowerCase() === name,
    );
  }

  getTemplate(applicationTemplateId: string) {
    const template = this.applicationTemplates.find(
      (x) => x.id === applicationTemplateId,
    );
    return template;
  }
}
/** Error when invalid control is dirty, touched, or submitted. */
export class AppErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(
    control: UntypedFormControl | null,
    form: FormGroupDirective | NgForm | null,
  ): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || isSubmitted));
  }
}
