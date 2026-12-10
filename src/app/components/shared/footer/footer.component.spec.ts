// Copyright 2026 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/angular';
import { renderComponent } from '../../../test-utils/render-component';
import { ComnSettingsService } from '@cmusei/crucible-common';
import { DEFAULT_DOCS_URL, FooterComponent } from './footer.component';

function settings(values: { DocsUrl?: string }) {
  return {
    provide: ComnSettingsService,
    useValue: { settings: { AppTopBarText: 'Player', ...values } },
  };
}

describe('FooterComponent', () => {
  /**
   * Verifies: the footer names the product from the settings and, with no DocsUrl set, links to the public
   *   Crucible documentation in a new window.
   * Interacts with: the rendered template; ComnSettingsService (default test settings).
   * Data: AppTopBarText 'Player'; no DocsUrl.
   */
  it('names the product and links to the public documentation by default', async () => {
    await renderComponent(FooterComponent);
    expect(
      screen.getByText('Player is part of the Crucible Framework.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/CERT © 2017\. All rights reserved\./),
    ).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Crucible documentation' });
    expect(link).toHaveAttribute('href', DEFAULT_DOCS_URL);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  });

  /**
   * Verifies: the DocsUrl setting replaces the link's target, so an install can point at its own copy.
   * Interacts with: the rendered template; ComnSettingsService.
   * Data: DocsUrl 'https://docs.example.internal/crucible/'.
   */
  it('links to the DocsUrl setting', async () => {
    await renderComponent(FooterComponent, {
      providers: [
        settings({ DocsUrl: 'https://docs.example.internal/crucible/' }),
      ],
    });
    expect(
      screen.getByRole('link', { name: 'Crucible documentation' }),
    ).toHaveAttribute('href', 'https://docs.example.internal/crucible/');
  });

  /**
   * Verifies: an empty DocsUrl leaves the link out and keeps the notice.
   * Interacts with: the rendered template; ComnSettingsService.
   * Data: DocsUrl ''.
   */
  it('has no link when DocsUrl is empty', async () => {
    await renderComponent(FooterComponent, {
      providers: [settings({ DocsUrl: '' })],
    });
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(
      screen.getByText(/is part of the Crucible Framework\./),
    ).toBeInTheDocument();
  });
});
