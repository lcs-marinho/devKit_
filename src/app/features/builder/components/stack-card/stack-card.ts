import { Component, input, output } from '@angular/core';
import {
  InstallMode,
  INSTALL_MODE_LABELS,
  Stack,
  StackAddon,
  StackVariant,
  TRACK_LABELS,
  stackSupportsDocker,
} from '../../../../domain/stack';

@Component({
  selector: 'app-stack-card',
  standalone: true,
  templateUrl: './stack-card.html',
  styleUrl: './stack-card.sass',
})
export class StackCard {
  readonly stack = input.required<Stack>();
  readonly selected = input(false);
  readonly installMode = input<InstallMode>('native');
  readonly variantId = input<string | null>(null);
  readonly selectedAddonIds = input<ReadonlySet<string>>(new Set());
  readonly frameworks = input<readonly StackAddon[]>([]);
  readonly plugins = input<readonly StackAddon[]>([]);

  readonly toggled = output<string>();
  readonly installModeChanged = output<{ stackId: string; mode: InstallMode }>();
  readonly variantChanged = output<{ stackId: string; variantId: string }>();
  readonly addonToggled = output<{ stackId: string; addonId: string }>();

  readonly trackLabels = TRACK_LABELS;
  readonly modeLabels = INSTALL_MODE_LABELS;

  get supportsDocker(): boolean {
    return stackSupportsDocker(this.stack());
  }

  get variants(): readonly StackVariant[] {
    return this.stack().variants ?? [];
  }

  get hasExtras(): boolean {
    return (
      this.supportsDocker ||
      this.variants.length > 0 ||
      this.frameworks().length > 0 ||
      this.plugins().length > 0
    );
  }

  onToggle(): void {
    this.toggled.emit(this.stack().id);
  }

  onDocsClick(event: Event): void {
    event.stopPropagation();
  }

  onExtrasClick(event: Event): void {
    event.stopPropagation();
  }

  onModeChange(mode: InstallMode, event: Event): void {
    event.stopPropagation();
    this.installModeChanged.emit({ stackId: this.stack().id, mode });
  }

  onVariantChange(variantId: string, event: Event): void {
    event.stopPropagation();
    this.variantChanged.emit({ stackId: this.stack().id, variantId });
  }

  onAddonToggle(addonId: string, event: Event): void {
    event.stopPropagation();
    this.addonToggled.emit({ stackId: this.stack().id, addonId });
  }

  isAddonSelected(addonId: string): boolean {
    return this.selectedAddonIds().has(addonId);
  }
}
