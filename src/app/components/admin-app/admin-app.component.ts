// Copyright 2021 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import {
  Component,
  OnDestroy,
  OnInit,
  ElementRef,
  AfterViewInit,
  Renderer2,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  MatSidenav,
  MatSidenavContainer,
  MatSidenavContent,
} from '@angular/material/sidenav';
import { Router, RouterLink } from '@angular/router';
import {
  ComnSettingsService,
  Theme,
  ComnAuthQuery,
} from '@cmusei/crucible-common';
import { RouterQuery } from '@datorama/akita-ng-router-store';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { TopbarView } from '../shared/top-bar/topbar.models';
import { LoggedInUserService } from '../../services/logged-in-user/logged-in-user.service';
import { UserPermissionsService } from '../../services/permissions/user-permissions.service';
import { SystemPermission } from '../../generated/player-api';
import { MatToolbar } from '@angular/material/toolbar';
import { MatIcon } from '@angular/material/icon';
import { MatList, MatListItem } from '@angular/material/list';
import { MatButton, MatIconButton } from '@angular/material/button';
import { TopbarComponent } from '../shared/top-bar/topbar.component';
import { AdminViewSearchComponent } from './admin-view-search/admin-view-search.component';
import { AdminUserSearchComponent } from './admin-user-search/admin-user-search.component';
import { AdminAppTemplateSearchComponent } from './admin-app-template-search/admin-app-template-search.component';
import { AdminRolesComponent } from './admin-roles/admin-roles.component';
import { AppAdminSubscriptionSearchComponent } from './app-admin-subscription-search/app-admin-subscription-search.component';
import { AsyncPipe } from '@angular/common';

/** localStorage key for the collapsed state of the Administration left panel. */
export const MINI_STORAGE_KEY = 'player-admin-sidenav-mini';

@Component({
  selector: 'app-admin-app',
  templateUrl: './admin-app.component.html',
  styleUrls: ['./admin-app.component.scss'],
  imports: [
    MatSidenavContainer,
    MatSidenav,
    MatToolbar,
    RouterLink,
    MatIcon,
    MatList,
    MatListItem,
    MatButton,
    MatIconButton,
    MatSidenavContent,
    TopbarComponent,
    AdminViewSearchComponent,
    AdminUserSearchComponent,
    AdminAppTemplateSearchComponent,
    AdminRolesComponent,
    AppAdminSubscriptionSearchComponent,
    AsyncPipe,
  ],
})
export class AdminAppComponent implements OnInit, OnDestroy {
  private settingsService = inject(ComnSettingsService);
  private router = inject(Router);
  private routerQuery = inject(RouterQuery);
  private authQuery = inject(ComnAuthQuery);
  loggedInUserService = inject(LoggedInUserService);
  permissionsService = inject(UserPermissionsService);

  readonly sidenav = viewChild<MatSidenav>('sidenav');

  public TopbarView = TopbarView;
  public queryParams: any;
  Section = Section;
  unsubscribe$: Subject<null> = new Subject<null>();
  theme$: Observable<Theme>;
  public title = '';
  public permissions$ = this.permissionsService.permissions$;

  /** Whether the left panel is collapsed to icons only; kept across visits. */
  readonly mini = signal(localStorage.getItem(MINI_STORAGE_KEY) === 'true');

  public sectionItems: Array<SectionItem> = [
    {
      name: 'Views',
      section: Section.ADMIN_VIEWS,
      icon: 'ic_crucible_player',
      svgIcon: true,
      permission: SystemPermission.ViewViews,
    },
    {
      name: 'Application Templates',
      section: Section.ADMIN_APP_TEMP,
      icon: 'assets/img/SP_Icon_Intel.png',
      svgIcon: false,
      permission: SystemPermission.ViewApplications,
    },
    {
      name: 'Subscriptions',
      section: Section.ADMIN_SUBS,
      icon: 'assets/img/subscription.png',
      svgIcon: false,
      permission: SystemPermission.ViewWebhookSubscriptions,
    },
    {
      name: 'Users',
      section: Section.ADMIN_USERS,
      icon: 'assets/img/SP_Icon_User.png',
      svgIcon: false,
      permission: SystemPermission.ViewUsers,
    },
    {
      name: 'Roles',
      section: Section.ADMIN_ROLE_PERM,
      icon: 'assets/img/SP_Icon_Alert.png',
      svgIcon: false,
      permission: SystemPermission.ViewRoles,
    },
  ];

  public section$: Observable<Section> = combineLatest([
    this.routerQuery.selectQueryParams('section'),
    this.permissions$,
  ]).pipe(
    map(([queryParam, permissions]) => {
      if (
        queryParam &&
        Object.values(Section).includes(queryParam as Section)
      ) {
        return queryParam as Section;
      } else {
        const sectionItem = this.sectionItems.find((x) =>
          permissions.includes(x.permission),
        );
        return sectionItem?.section;
      }
    }),
  );

  constructor() {
    this.theme$ = this.authQuery.userTheme$;
  }

  /**
   * Initialization
   */
  ngOnInit() {
    this.routerQuery
      .selectQueryParams<string>('section')
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((section) => {
        const sectionEnum: Section = section as Section;

        if (sectionEnum != null) {
          this.sectionChangedFn(sectionEnum);
        } else {
          //this.sectionChangedFn(Section.ADMIN_VIEWS);
        }
      });
  }

  addParam(params: any): void {
    this.queryParams = { ...this.queryParams, ...params };
    this.router.navigate([], {
      queryParams: { ...this.queryParams },
      queryParamsHandling: 'merge',
    });
  }

  sectionChangedFn(section: Section) {
    this.addParam({ section });
    switch (section) {
      case Section.ADMIN_VIEWS:
        this.title = 'Views';
        break;
      case Section.ADMIN_USERS:
        this.title = 'Users';
        break;
      case Section.ADMIN_APP_TEMP:
        this.title = 'Application Templates';
        break;
      case Section.ADMIN_ROLE_PERM:
        this.title = 'Roles / Permissions';
        break;
      case Section.ADMIN_SUBS:
        this.title = 'Subscriptions';
        break;
    }
  }

  toggleMini() {
    this.mini.update((mini) => !mini);
    localStorage.setItem(MINI_STORAGE_KEY, String(this.mini()));
  }

  ngOnDestroy() {
    this.unsubscribe$.next(null);
    this.unsubscribe$.complete();
  }
}

export enum Section {
  ADMIN_VIEWS = 'views',
  ADMIN_USERS = 'users',
  ADMIN_APP_TEMP = 'application-templates',
  ADMIN_ROLE_PERM = 'role-perm',
  ADMIN_SUBS = 'subscriptions',
}

export interface SectionItem {
  name: string;
  icon: string;
  section: Section;
  svgIcon: boolean;
  permission: SystemPermission;
}
