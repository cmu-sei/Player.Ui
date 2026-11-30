// Copyright 2026 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTooltip } from '@angular/material/tooltip';

/** One of the sibling apps. One without a URL isn't listed. */
export interface SwitcherApp {
  id: string;
  name: string;
  url?: string | null;
}

/** Whether a URL points at the machine the browser runs on: localhost, a name under it, or a loopback address. */
function isLocal(url: string): boolean {
  try {
    const host = new URL(url, document.baseURI).hostname;
    return (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host === '[::1]' ||
      /^127(\.\d{1,3}){3}$/.test(host)
    );
  } catch {
    return false;
  }
}

/**
 * A grid button in front of the product's name that opens a menu of the sibling apps. Each opens in a new window.
 * Hidden when there are no others, so an app with nothing configured shows no control.
 */
@Component({
  selector: 'app-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatIconButton,
    MatIcon,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    MatTooltip,
  ],
  template: `
    @if (others().length) {
      <button
        matIconButton
        class="dots"
        [attr.aria-label]="label()"
        [matTooltip]="label()"
        [matMenuTriggerFor]="menu"
      >
        <mat-icon aria-hidden="true" fontIcon="mdi-dots-grid" />
      </button>
      <mat-menu #menu="matMenu" class="app-switcher-menu">
        <div class="app-switcher-title">{{ label() }}</div>
        @for (app of others(); track app.id) {
          <a mat-menu-item [href]="app.url!" target="_blank" rel="noopener">
            <span class="app-switcher-badge" aria-hidden="true">{{
              initial(app)
            }}</span>
            <span>{{ app.name }}</span>
          </a>
        }
      </mat-menu>
    }
  `,
  styleUrl: './app-switcher.component.scss',
})
export class AppSwitcherComponent {
  /** Every app, this one included, in the order to list them. */
  readonly apps = input<SwitcherApp[]>([]);
  /** This app's id, which the list leaves out. */
  readonly self = input.required<string>();
  /** The menu's title and the button's name, e.g. "Crucible apps". */
  readonly label = input('Apps');

  /**
   * Treat a localhost URL as not set. For a production build, where such a URL is a default nobody replaced, not
   * somewhere the person's browser can reach.
   */
  readonly ignoreLocal = input(false);

  protected readonly others = computed(() =>
    this.apps().filter(
      (a) =>
        a.id !== this.self() &&
        !!a.url &&
        !(this.ignoreLocal() && isLocal(a.url)),
    ),
  );

  protected initial(app: SwitcherApp): string {
    return app.name.trim()[0] ?? '?';
  }
}
