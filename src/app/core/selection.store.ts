import { Injectable, computed, signal } from '@angular/core';
import {
  InstallMode,
  Stack,
  StackAddon,
  StackSelection,
  Track,
  TrackFilter,
  TRACK_FILTER_ORDER,
  TRACK_ORDER,
  defaultVariantId,
  stackSupportsDocker,
} from '../domain/stack';
import { ScriptGenerator } from '../domain/script-generator';
import { STACKS } from '../data/stacks';

/**
 * Estado de seleção + filtros de catálogo (fonte única na UI).
 */
@Injectable({ providedIn: 'root' })
export class SelectionStore {
  private readonly generator = new ScriptGenerator();
  private readonly selectedIds = signal<ReadonlySet<string>>(new Set());
  /** stackId → addonIds */
  private readonly selectedAddons = signal<ReadonlyMap<string, ReadonlySet<string>>>(
    new Map(),
  );
  /** stackId → modo de instalação */
  private readonly installModes = signal<ReadonlyMap<string, InstallMode>>(new Map());
  /** stackId → variantId */
  private readonly selectedVariants = signal<ReadonlyMap<string, string>>(new Map());
  private readonly trackFilter = signal<TrackFilter>('all');
  private readonly searchQuery = signal('');

  readonly catalog: readonly Stack[] = STACKS;
  readonly tracks = TRACK_ORDER;
  readonly trackFilters = TRACK_FILTER_ORDER;

  readonly selectedIdSet = this.selectedIds.asReadonly();
  readonly activeTrackFilter = this.trackFilter.asReadonly();
  readonly search = this.searchQuery.asReadonly();

  readonly selections = computed<readonly StackSelection[]>(() => {
    const ids = this.selectedIds();
    const addons = this.selectedAddons();
    const modes = this.installModes();
    const variants = this.selectedVariants();

    return this.catalog
      .filter((s) => ids.has(s.id))
      .map((stack) => ({
        stack,
        installMode: modes.get(stack.id) ?? 'native',
        variantId: variants.get(stack.id) ?? defaultVariantId(stack),
        addonIds: [...(addons.get(stack.id) ?? [])],
      }));
  });

  readonly selectedCount = computed(() => this.selectedIds().size);

  readonly script = computed(() => this.generator.generate(this.selections()));

  readonly visibleStacks = computed(() => {
    const filter = this.trackFilter();
    const query = this.searchQuery().trim().toLowerCase();

    return this.catalog.filter((stack) => {
      const matchesTrack = filter === 'all' || stack.tracks.includes(filter);
      if (!matchesTrack) {
        return false;
      }
      if (!query) {
        return true;
      }
      return stack.name.toLowerCase().includes(query);
    });
  });

  readonly visibleByTrack = computed(() => {
    const groups: Record<Track, Stack[]> = {
      frontend: [],
      backend: [],
      devops: [],
      tools: [],
    };
    const seen = new Set<string>();

    for (const stack of this.visibleStacks()) {
      for (const track of stack.tracks) {
        const key = `${track}:${stack.id}`;
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        groups[track].push(stack);
      }
    }
    return groups;
  });

  readonly visibleTracks = computed(() => {
    const filter = this.trackFilter();
    const groups = this.visibleByTrack();
    const order = filter === 'all' ? TRACK_ORDER : ([filter] as readonly Track[]);
    return order.filter((track) => groups[track].length > 0);
  });

  setTrackFilter(filter: TrackFilter): void {
    this.trackFilter.set(filter);
  }

  setSearch(query: string): void {
    this.searchQuery.set(query);
  }

  isSelected(id: string): boolean {
    return this.selectedIds().has(id);
  }

  addonIdsFor(stackId: string): ReadonlySet<string> {
    return this.selectedAddons().get(stackId) ?? new Set();
  }

  installModeFor(stackId: string): InstallMode {
    return this.installModes().get(stackId) ?? 'native';
  }

  variantIdFor(stackId: string): string | null {
    const stack = this.catalog.find((s) => s.id === stackId);
    if (!stack) {
      return null;
    }
    return this.selectedVariants().get(stackId) ?? defaultVariantId(stack);
  }

  toggle(id: string): void {
    const stack = this.catalog.find((s) => s.id === id);
    if (!stack) {
      return;
    }

    const next = new Set(this.selectedIds());
    const nextAddons = new Map(this.selectedAddons());
    const nextModes = new Map(this.installModes());
    const nextVariants = new Map(this.selectedVariants());

    if (next.has(id)) {
      next.delete(id);
      nextAddons.delete(id);
      nextModes.delete(id);
      nextVariants.delete(id);
    } else {
      next.add(id);
      nextModes.set(id, 'native');
      const variant = defaultVariantId(stack);
      if (variant) {
        nextVariants.set(id, variant);
      }
      this.addDependencies(next, nextModes, stack, 'native');
    }

    this.selectedIds.set(next);
    this.selectedAddons.set(nextAddons);
    this.installModes.set(nextModes);
    this.selectedVariants.set(nextVariants);
  }

  setInstallMode(stackId: string, mode: InstallMode): void {
    const stack = this.catalog.find((s) => s.id === stackId);
    if (!stack || !this.selectedIds().has(stackId)) {
      return;
    }
    if (mode === 'docker' && !stackSupportsDocker(stack)) {
      return;
    }

    const nextModes = new Map(this.installModes());
    nextModes.set(stackId, mode);

    const next = new Set(this.selectedIds());
    this.addDependencies(next, nextModes, stack, mode);

    this.installModes.set(nextModes);
    this.selectedIds.set(next);
  }

  setVariant(stackId: string, variantId: string): void {
    const stack = this.catalog.find((s) => s.id === stackId);
    if (!stack || !this.selectedIds().has(stackId)) {
      return;
    }
    if (!stack.variants?.some((v) => v.id === variantId)) {
      return;
    }

    const nextVariants = new Map(this.selectedVariants());
    nextVariants.set(stackId, variantId);
    this.selectedVariants.set(nextVariants);
  }

  toggleAddon(stackId: string, addonId: string): void {
    const stack = this.catalog.find((s) => s.id === stackId);
    if (!stack || !this.selectedIds().has(stackId)) {
      return;
    }

    const addon = stack.addons?.find((a) => a.id === addonId);
    if (!addon) {
      return;
    }

    const nextAddons = new Map(this.selectedAddons());
    const current = new Set(nextAddons.get(stackId) ?? []);

    if (current.has(addonId)) {
      current.delete(addonId);
      if (addon.kind === 'framework') {
        for (const other of stack.addons ?? []) {
          if (other.requiresAddon === addonId) {
            current.delete(other.id);
          }
        }
      }
    } else {
      current.add(addonId);
      if (addon.requiresAddon) {
        current.add(addon.requiresAddon);
      }
    }

    nextAddons.set(stackId, current);
    this.selectedAddons.set(nextAddons);
  }

  frameworksFor(stack: Stack): readonly StackAddon[] {
    return (stack.addons ?? []).filter((a) => a.kind === 'framework');
  }

  pluginsFor(stack: Stack): readonly StackAddon[] {
    return (stack.addons ?? []).filter((a) => a.kind === 'plugin');
  }

  clear(): void {
    this.selectedIds.set(new Set());
    this.selectedAddons.set(new Map());
    this.installModes.set(new Map());
    this.selectedVariants.set(new Map());
  }

  private addDependencies(
    selected: Set<string>,
    modes: Map<string, InstallMode>,
    stack: Stack,
    mode: InstallMode,
  ): void {
    const deps =
      mode === 'docker'
        ? (stack.dockerDependencies ?? ['docker'])
        : stack.dependencies;

    for (const depId of deps) {
      selected.add(depId);
      if (!modes.has(depId)) {
        modes.set(depId, 'native');
      }
    }
  }
}
