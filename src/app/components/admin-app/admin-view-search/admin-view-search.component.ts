// Copyright 2021 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import {
  Component,
  OnInit,
  TemplateRef,
  inject,
  viewChild,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortable, MatSortHeader } from '@angular/material/sort';
import {
  MatTableDataSource,
  MatTable,
  MatColumnDef,
  MatHeaderCellDef,
  MatHeaderCell,
  MatCellDef,
  MatCell,
  MatHeaderRowDef,
  MatHeaderRow,
  MatRowDef,
  MatRow,
} from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { View, ViewService, ViewStatus } from '../../../generated/player-api';
import { LoggedInUserService } from '../../../services/logged-in-user/logged-in-user.service';
import { AdminViewEditComponent } from './admin-view-edit/admin-view-edit.component';
import { map } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SelectionModel } from '@angular/cdk/collections';
import { CrucibleDialogService } from '@cmusei/crucible-common';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatInput, MatSuffix } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatBadge } from '@angular/material/badge';
import { MatCheckbox } from '@angular/material/checkbox';
import { ClipboardModule } from 'ngx-clipboard';
import { MatCard } from '@angular/material/card';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { AdminAppViewExportComponent } from '../admin-app-view-export/admin-app-view-export.component';
import { AdminAppViewImportComponent } from '../admin-app-view-import/admin-app-view-import.component';

export interface Action {
  Value: string;
  Text: string;
}

@Component({
  selector: 'app-admin-view-search',
  templateUrl: './admin-view-search.component.html',
  styleUrls: ['./admin-view-search.component.scss'],
  imports: [
    AdminViewEditComponent,
    MatIcon,
    MatFormField,
    MatInput,
    FormsModule,
    MatIconButton,
    MatSuffix,
    MatTooltip,
    MatBadge,
    MatTable,
    MatSort,
    MatColumnDef,
    MatHeaderCellDef,
    MatHeaderCell,
    MatCheckbox,
    MatCellDef,
    MatCell,
    MatSortHeader,
    ClipboardModule,
    MatButton,
    MatHeaderRowDef,
    MatHeaderRow,
    MatRowDef,
    MatRow,
    MatPaginator,
    MatCard,
    MatProgressSpinner,
    AdminAppViewExportComponent,
    AdminAppViewImportComponent,
    DatePipe,
  ],
})
export class AdminViewSearchComponent implements OnInit {
  private viewService = inject(ViewService);
  loggedInUserService = inject(LoggedInUserService);
  private confirmDialogService = inject(CrucibleDialogService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  private dialog = inject(MatDialog);

  readonly adminViewEditComponent = viewChild(AdminViewEditComponent);
  readonly sort = viewChild(MatSort);
  readonly paginator = viewChild(MatPaginator);

  public defaultPageSize = 10;

  public viewActions: Action[] = [
    { Value: 'edit', Text: 'Edit View' },
    { Value: 'activate', Text: 'Activate/Deactivate View' },
  ];

  public viewDataSource: MatTableDataSource<View>;
  public displayedColumns: string[] = [
    'select',
    'name',
    'description',
    'status',
    'dateCreated',
  ];
  public filterString: string;
  public showEditScreen: boolean;
  public isLoading: boolean;

  private dialogRef: MatDialogRef<any>;
  selection = new SelectionModel<string>(true, []);

  /**
   * Initialization
   */
  ngOnInit() {
    this.refreshViews();

    // Initial datasource
    this.viewDataSource = new MatTableDataSource<View>(new Array<View>());
    this.sort().sort(<MatSortable>{ id: 'name', start: 'asc' });
    this.viewDataSource.sort = this.sort();
    this.viewDataSource.paginator = this.paginator();
    this.showEditScreen = false;
    this.filterString = '';

    // Initial datasource
    this.filterString = '';

    // Check to see if a view was specified in the URL
    const viewId = this.route.snapshot.queryParamMap.get('view');
    if (viewId) {
      this.executeViewAction('edit', viewId);
    }
  }

  /**
   * Executes an action menu item
   * @param action: action string to case from
   * @param viewGuid: The guid for view
   */
  executeViewAction(action: string, viewGuid: string) {
    switch (action) {
      case 'edit': {
        // Edit view
        this.viewService.getView(viewGuid).subscribe((view) => {
          this.adminViewEditComponent().resetStepper();

          this.adminViewEditComponent().updateView();
          this.adminViewEditComponent().updateApplicationTemplates();

          // Get teams for the view now so user does not have to expand teams section before uploading files
          if (view) {
            this.adminViewEditComponent().setView(view);
          }
          this.adminViewEditComponent().updateViewTeams();

          this.showEditScreen = true;
        });
        break;
      }
      case 'activate': {
        // Activate or Deactivate
        this.viewService.getView(viewGuid).subscribe((view) => {
          let msg = '';
          let title = '';
          let activation: ViewStatus = ViewStatus.Inactive;
          if (
            view.status === undefined ||
            view.status === ViewStatus.Inactive
          ) {
            msg = 'Do you wish to Activate view ' + view.name + '?';
            title = 'Activate View?';
            activation = ViewStatus.Active;
          } else {
            msg = 'Do you wish to deactivate view ' + view.name + '?';
            title = 'Deactivate View?';
            activation = ViewStatus.Inactive;
          }
          this.confirmDialogService
            .confirm({
              title,
              message: msg,
              confirmText:
                activation === ViewStatus.Active ? 'Activate' : 'Deactivate',
              cancelText: 'Cancel',
            })
            .afterClosed()
            .subscribe((confirmed) => {
              if (confirmed) {
                view.status = activation;
                this.viewService
                  .updateView(viewGuid, view)
                  .subscribe((updateview) => {
                    console.log('successfully updated view ' + updateview.name);
                    this.refreshViews();
                  });
              }
            });
        });
        break;
      }
      default: {
        alert('Unknown Action');
        break;
      }
    }
  }

  /**
   * Adds a new view
   */
  addNewView() {
    const view = <View>{
      name: 'New View',
      description: 'Add description',
      status: ViewStatus.Active,
    };
    this.viewService.createView(view).subscribe((ex) => {
      this.refreshViews();
      this.executeViewAction('edit', ex.id);
    });
  }

  /**
   * Called by UI to add a filter to the viewDataSource
   * @param filterValue
   */
  applyFilter(filterValue: string) {
    this.filterString = filterValue;
    filterValue = filterValue.trim(); // Remove whitespace
    filterValue = filterValue.toLowerCase(); // MatTableDataSource defaults to lowercase matches
    this.viewDataSource.filter = filterValue;
  }

  /**
   * Updated the datasource for the view search table
   */
  refreshViews() {
    this.showEditScreen = false;
    this.isLoading = true;
    this.viewService
      .getViews()
      .pipe(
        map((views) => {
          this.viewDataSource.data = views;
          this.isLoading = false;
        }),
      )
      .subscribe();
  }

  onEditComplete($event) {
    // Clear the view query parameter if it exists
    const viewParam = this.route.snapshot.queryParamMap.get('view');
    if (viewParam) {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { view: null },
        queryParamsHandling: 'merge',
      });
    }

    this.refreshViews();

    // if (this.loggedInUserService.isSuperUser$.getValue()) {
    //   this.refreshViews();
    // } else {
    //   this.router.navigate(['view', $event]);
    // }
  }

  /**
   * Clears the search string
   */
  clearFilter() {
    this.applyFilter('');
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.viewDataSource.filteredData.length;
    return numSelected == numRows;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRows() {
    this.isAllSelected()
      ? this.selection.clear()
      : this.viewDataSource.filteredData.forEach((row) =>
          this.selection.select(row.id),
        );
  }

  openDialog(templateRef: TemplateRef<any>) {
    this.dialogRef = this.dialog.open(templateRef, {
      autoFocus: true,
      width: '480px',
      maxWidth: '90vw',
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }

  importComplete() {
    this.dialogRef.close();
    this.refreshViews();
  }
}
