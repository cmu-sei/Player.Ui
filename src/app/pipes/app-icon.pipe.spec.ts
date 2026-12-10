// Copyright 2026 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { describe, expect, it } from 'vitest';
import { AppIconPipe, appIconUrl } from './app-icon.pipe';

describe('AppIconPipe', () => {
  /**
   * Verifies: one of Player's own PNG icons is shown from its SVG, whatever comes before assets/img and
   *   however the name is cased.
   * Interacts with: transform and appIconUrl only.
   * Data: relative, rooted and absolute addresses; the upper-case SP_ICON_Permission.
   */
  it("shows Player's own PNG icons from their SVGs", () => {
    const pipe = new AppIconPipe();
    expect(pipe.transform('assets/img/SP_Icon_Virtual.png')).toBe(
      'assets/img/SP_Icon_Virtual.svg',
    );
    expect(pipe.transform('/assets/img/SP_Icon_Network_Share.png')).toBe(
      '/assets/img/SP_Icon_Network_Share.svg',
    );
    expect(
      appIconUrl('http://localhost:4301/assets/img/SP_ICON_Permission.png'),
    ).toBe('http://localhost:4301/assets/img/SP_ICON_Permission.svg');
  });

  /**
   * Verifies: any other icon keeps its address, and no icon is an empty address.
   * Interacts with: transform only.
   * Data: another Player image, an icon on another host, null and undefined.
   */
  it('leaves other icons as given', () => {
    const pipe = new AppIconPipe();
    expect(pipe.transform('assets/img/player.png')).toBe(
      'assets/img/player.png',
    );
    expect(pipe.transform('https://example.test/SP_Icon_Virtual.png')).toBe(
      'https://example.test/SP_Icon_Virtual.png',
    );
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
