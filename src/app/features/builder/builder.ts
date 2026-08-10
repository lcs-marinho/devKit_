import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  InstallMode,
  TRACK_FILTER_LABELS,
  TRACK_LABELS,
  Track,
  TrackFilter,
} from '../../domain/stack';
import { SelectionStore } from '../../core/selection.store';
import { StackCard } from './components/stack-card/stack-card';
import { ScriptPanel } from './components/script-panel/script-panel';
import { PixelScene } from './components/pixel-scene/pixel-scene';
import { Typewriter } from './components/typewriter/typewriter';

@Component({
  selector: 'app-builder',
  standalone: true,
  imports: [FormsModule, StackCard, ScriptPanel, PixelScene, Typewriter],
  templateUrl: './builder.html',
  styleUrl: './builder.sass',
})
export class BuilderPage {
  readonly store = inject(SelectionStore);
  readonly trackLabels = TRACK_LABELS;
  readonly filterLabels = TRACK_FILTER_LABELS;

  onToggle(id: string): void {
    this.store.toggle(id);
  }

  onInstallMode(event: { stackId: string; mode: InstallMode }): void {
    this.store.setInstallMode(event.stackId, event.mode);
  }

  onVariant(event: { stackId: string; variantId: string }): void {
    this.store.setVariant(event.stackId, event.variantId);
  }

  onAddon(event: { stackId: string; addonId: string }): void {
    this.store.toggleAddon(event.stackId, event.addonId);
  }

  onFilter(filter: TrackFilter): void {
    this.store.setTrackFilter(filter);
  }

  onSearch(value: string): void {
    this.store.setSearch(value);
  }

  stacksFor(track: Track) {
    return this.store.visibleByTrack()[track];
  }
}
