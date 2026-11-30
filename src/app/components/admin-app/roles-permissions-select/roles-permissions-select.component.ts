// Copyright 2021 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

// this component will work with a User or a Team
// it allows a role and a list of permissions to be selected
// to use this component, add one of the following lines to the html of your edit page
// <app-roles-permissions-select [user]="userObject"></app-roles-permissions-select>
// <app-roles-permissions-select [team]="teamObject"></app-roles-permissions-select>

import { Component, OnInit, inject, input } from '@angular/core';
import {
  User,
  Team,
  UserService,
  TeamService,
  TeamPermissionModel,
  TeamRole,
} from '../../../generated/player-api';
import { TeamRolesService } from '../../../services/roles/team-roles.service';
import { TeamPermissionsService } from '../../../services/permissions/team-permissions.service';
import { TeamPermissionScopesService } from '../../../services/permissions/team-permission-scopes.service';
import { RolesService } from '../../../services/roles/roles.service';
import { MatFormField, MatLabel, MatPrefix } from '@angular/material/input';
import { MatSelect, MatSelectTrigger } from '@angular/material/select';
import { MatOption } from '@angular/material/autocomplete';
import { FormsModule } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { AsyncPipe } from '@angular/common';

export enum ObjectType {
  Unknown,
  User,
  Team,
}

@Component({
  selector: 'app-roles-permissions-select',
  templateUrl: './roles-permissions-select.component.html',
  styleUrls: ['./roles-permissions-select.component.scss'],
  imports: [
    MatFormField,
    MatLabel,
    MatSelect,
    MatOption,
    FormsModule,
    MatSelectTrigger,
    MatIconButton,
    MatPrefix,
    MatTooltip,
    MatIcon,
    AsyncPipe,
  ],
})
export class RolesPermissionsSelectComponent implements OnInit {
  private rolesService = inject(RolesService);
  private userService = inject(UserService);
  private teamService = inject(TeamService);
  private teamRolesService = inject(TeamRolesService);
  private teamPermissionsService = inject(TeamPermissionsService);
  private teamPermissionScopesService = inject(TeamPermissionScopesService);

  readonly user = input<User>(undefined);
  readonly team = input<Team>(undefined);
  readonly canEdit = input(true);
  /**
   * Show the Role field's floating label. Off in a table whose column header already says Role: the label
   * stands above the field's outline and makes it taller than the row.
   */
  readonly showLabel = input(true);
  // Other Teams in the View, used to scope this Team's permissions onto them.
  readonly allTeams = input<Team[]>([]);

  public permissions$: any;
  public roles$: any;
  public selectedPermissions: string[] = [];
  public selectedScopedTeams: string[] = [];
  public selectedRole = '';
  public subjectType = ObjectType.Unknown;
  public subject: any;
  public showPermissions = false;

  /**
   * The other Teams in the View that this Team's permissions can be scoped onto.
   */
  get scopeTargetTeams(): Team[] {
    return (this.allTeams() ?? []).filter((t) => t.id !== this.team()?.id);
  }

  /**
   * Initialization
   */
  ngOnInit() {
    const team = this.team();
    const user = this.user();
    if ((!!team && !!user) || (!team && !user)) {
      // either a team or a user must be provided, so roles and permissions will not be functional
      console.log(
        'The roles and permissions component requires either a user or a team, therefore the dropdowns will be non-functional.',
      );
      return;
    } else if (team) {
      this.subjectType = ObjectType.Team;
      this.subject = team;
      this.showPermissions = true;

      this.permissions$ = this.teamPermissionsService.teamPermissions$;
      this.roles$ = this.teamRolesService.roles$;

      this.selectedPermissions = [];
      if (!!this.subject.permissions && this.subject.permissions.length > 0) {
        this.subject.permissions.forEach((permission) => {
          this.selectedPermissions.push(permission.id);
        });
      }

      this.selectedScopedTeams = [...(team.scopedTeamIds ?? [])];
    } else if (user) {
      this.subjectType = ObjectType.User;
      this.subject = user;
      this.roles$ = this.rolesService.roles$;
    }

    this.selectedRole = this.subject.roleId;
  }

  /**
   * Updates the permission through the API
   * @param permission The permission object
   */
  updatePermissions(permission: TeamPermissionModel, checked: boolean) {
    const permissions = this.subject.permissions ?? [];
    const index = permissions.findIndex((x) => x.id === permission.id);

    switch (this.subjectType) {
      case ObjectType.User:
        break;

      case ObjectType.Team:
        if (checked) {
          if (!this.subject.permissions) {
            this.subject.permissions = [];
          }

          if (index === -1) {
            this.subject.permissions.push(permission);
          }

          this.teamPermissionsService
            .addToTeam(this.team().id, permission.id)
            .subscribe();
        } else {
          this.subject.permissions = permissions.filter(
            (x) => x.id !== permission.id,
          );
          this.teamPermissionsService
            .removeFromTeam(this.team().id, permission.id)
            .subscribe();
        }
        break;

      default:
        break;
    }
  }

  /**
   * Scopes (or unscopes) this Team's permissions onto another Team in the View.
   * @param targetTeam The team to scope this team's permissions onto
   * @param checked Whether the scope should be added or removed
   */
  updateScopedTeam(targetTeam: Team, checked: boolean) {
    if (this.subjectType !== ObjectType.Team) {
      return;
    }

    if (checked) {
      this.teamPermissionScopesService
        .addScope(this.team().id, targetTeam.id)
        .subscribe({
          next: () => {
            const team = this.team();
            if (!team.scopedTeamIds) {
              team.scopedTeamIds = [];
            }
            if (!team.scopedTeamIds.includes(targetTeam.id)) {
              team.scopedTeamIds.push(targetTeam.id);
            }
          },
          error: () => {
            this.selectedScopedTeams = [...(this.team().scopedTeamIds ?? [])];
          },
        });
    } else {
      this.teamPermissionScopesService
        .removeScope(this.team().id, targetTeam.id)
        .subscribe({
          next: () => {
            this.team().scopedTeamIds = (
              this.team().scopedTeamIds ?? []
            ).filter((id) => id !== targetTeam.id);
          },
          error: () => {
            this.selectedScopedTeams = [...(this.team().scopedTeamIds ?? [])];
          },
        });
    }
  }

  /**
   * Updates the role through the API
   * @param roleId role guid
   */
  updateRole(roleId: string) {
    this.subject.roleId = roleId == '' ? null : roleId;

    switch (this.subjectType) {
      case ObjectType.User:
        this.userService.updateUser(this.subject.id, this.subject).subscribe();
        break;

      case ObjectType.Team:
        this.teamService.updateTeam(this.subject.id, this.subject).subscribe();
        break;

      default:
        break;
    }
  }

  getSelectedRolePermissions(
    roles: TeamRole[],
    permissions: TeamPermissionModel[],
  ): TeamPermissionModel[] {
    const selectedRole = roles.find((role) => role.id === this.subject?.roleId);

    if (selectedRole?.allPermissions) {
      return this.sortPermissions(permissions);
    }

    return this.sortPermissions(selectedRole?.permissions ?? []);
  }

  isPermissionGrantedByRole(
    permission: TeamPermissionModel,
    rolePermissions: TeamPermissionModel[],
  ): boolean {
    return rolePermissions.some((rolePermission) =>
      permission.id
        ? rolePermission.id === permission.id
        : rolePermission.name === permission.name,
    );
  }

  getSelectedPermissionNames(permissions: TeamPermissionModel[]): string[] {
    return this.selectedPermissions
      .map((permissionId) =>
        permissions.find((permission) => permission.id === permissionId),
      )
      .filter((permission): permission is TeamPermissionModel => !!permission)
      .map((permission) => permission.name)
      .filter((permissionName): permissionName is string => !!permissionName);
  }

  private sortPermissions(
    permissions: TeamPermissionModel[],
  ): TeamPermissionModel[] {
    return [...permissions].sort((a, b) =>
      (a.name ?? '').localeCompare(b.name ?? ''),
    );
  }
}
