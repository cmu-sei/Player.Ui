// Copyright 2026 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ComnSettingsService } from '@cmusei/crucible-common';

/** Where the footer's link goes unless the `DocsUrl` setting says otherwise. */
export const DEFAULT_DOCS_URL = 'https://cmu-sei.github.io/crucible/';

/**
 * The footer under every page, made small: the product and the framework it
 * belongs to at the left, a link to the documentation and the copyright notice
 * at the right. The link is the `DocsUrl` setting, so an install without the
 * internet can point it at its own copy; an empty `DocsUrl` leaves the link out.
 */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <span class="notice"
        >{{ productName }} is part of the Crucible Framework.</span
      >
      <span class="notice">
        @if (docsUrl) {
          <a
            class="docs mdi mdi-book-open-variant-outline"
            [href]="docsUrl"
            target="_blank"
            rel="noopener"
            aria-label="Crucible documentation"
            title="Crucible documentation"
          ></a>
        }
        CERT © 2017. All rights reserved.
      </span>
    </footer>
  `,
  styles: [
    `
      :host {
        display: block;
        flex: none;
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        height: 24px;
        padding: 0 16px;
        border-top: 1px solid var(--mat-sys-outline-variant);
        background: var(--mat-sys-surface);
        font-size: 11px;
        color: var(--player-faint);
      }

      .docs {
        vertical-align: -1px;
        margin-right: 4px;
        font-size: 12px;
        color: inherit;
        text-decoration: none;
      }

      .docs:hover {
        color: var(--mat-sys-on-surface);
      }

      .notice {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ],
})
export class FooterComponent {
  private readonly settings = inject(ComnSettingsService).settings as {
    AppTopBarText?: string;
    DocsUrl?: string;
  };

  protected readonly productName: string =
    this.settings.AppTopBarText || 'Player';
  protected readonly docsUrl: string =
    this.settings.DocsUrl ?? DEFAULT_DOCS_URL;
}
