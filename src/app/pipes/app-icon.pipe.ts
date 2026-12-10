// Copyright 2026 Carnegie Mellon University. All Rights Reserved.
// Released under a MIT (SEI)-style license. See LICENSE.md in the project root for license information.

import { Pipe, PipeTransform } from '@angular/core';

// Player's own icons (assets/img/SP_Icon_*.png) each have an SVG beside them that reads on a light and a dark
// page. Applications and templates saved before the SVGs existed still name the PNG.
const OWN_ICON = /((?:^|\/)assets\/img\/SP_Icon_[A-Za-z_]+)\.png$/i;

/** The address to show an application's icon from: the SVG for one of Player's own PNG icons, otherwise as given. */
export function appIconUrl(icon: string | null | undefined): string {
  return (icon ?? '').replace(OWN_ICON, '$1.svg');
}

// Shows an application's icon. What is saved is left alone, so an icon set by hand keeps its address.
@Pipe({ name: 'appIcon' })
export class AppIconPipe implements PipeTransform {
  transform(icon: string | null | undefined): string {
    return appIconUrl(icon);
  }
}
