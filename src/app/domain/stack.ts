/** Área de atuação — stacks compartilhadas podem listar várias tracks. */
export type Track = 'frontend' | 'backend' | 'devops' | 'tools';

export type TrackFilter = Track | 'all';

/** Como instalar a stack no Ubuntu. */
export type InstallMode = 'native' | 'docker';

export const INSTALL_MODE_LABELS: Record<InstallMode, string> = {
  native: 'On machine',
  docker: 'Via Docker',
};

export const TRACK_LABELS: Record<Track, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  devops: 'DevOps',
  tools: 'Tools',
};

export const TRACK_FILTER_LABELS: Record<TrackFilter, string> = {
  all: 'All',
  ...TRACK_LABELS,
};

export const TRACK_ORDER: readonly Track[] = ['frontend', 'backend', 'devops', 'tools'];

export const TRACK_FILTER_ORDER: readonly TrackFilter[] = [
  'all',
  'frontend',
  'backend',
  'devops',
  'tools',
];

/**
 * Extra opcional da stack (framework tipo Oh My Zsh / Fisher, ou plugin).
 * Só aparece na UI quando a stack pai está selecionada.
 */
export interface StackAddon {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly scriptBash: string;
  readonly kind: 'framework' | 'plugin';
  /** Outro addon da mesma stack exigido (ex.: plugin → oh-my-zsh). */
  readonly requiresAddon?: string;
}

/** Variante mutuamente exclusiva (ex.: Logseq MD vs DB). */
export interface StackVariant {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly scriptBash: string;
}

/** Contrato estável de uma stack instalável (Ubuntu). */
export interface Stack {
  readonly id: string;
  readonly name: string;
  readonly tracks: readonly Track[];
  readonly description: string;
  readonly docsUrl: string | null;
  /** Identificador do ícone em /public/icons/{id}.svg. */
  readonly icon: string;
  /** Bloco Bash nativo (apt/snap/etc.) — usado se não houver variante. */
  readonly scriptBash: string;
  /**
   * Alternativa via container. Se definido, o card oferece escolha nativo/Docker.
   */
  readonly scriptDocker?: string;
  /** IDs de stacks que devem ser instaladas antes desta (modo nativo). */
  readonly dependencies: readonly string[];
  /** Dependências extras quando a instalação é via Docker (default: docker). */
  readonly dockerDependencies?: readonly string[];
  /** Extras selecionáveis após marcar o card (plugins, frameworks). */
  readonly addons?: readonly StackAddon[];
  /** Versões/edições exclusivas (radio). A primeira é o default. */
  readonly variants?: readonly StackVariant[];
}

/** Snapshot de uma stack marcada, com modo, variante e addons. */
export interface StackSelection {
  readonly stack: Stack;
  readonly installMode: InstallMode;
  readonly variantId: string | null;
  readonly addonIds: readonly string[];
}

export interface StackCatalog {
  findAll(): readonly Stack[];
  findById(id: string): Stack | undefined;
}

export function stackSupportsDocker(stack: Stack): boolean {
  return Boolean(stack.scriptDocker);
}

export function defaultVariantId(stack: Stack): string | null {
  return stack.variants?.[0]?.id ?? null;
}
