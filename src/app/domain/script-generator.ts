import { Stack, StackSelection } from './stack';

const SHEBANG = '#!/usr/bin/env bash';
const SAFETY = 'set -euo pipefail';
const HEADER = `# ============================================
#  devKit — Ubuntu setup script
#  Generated at: {{generatedAt}}
#  Stacks: {{stackNames}}
# ============================================`;

/**
 * Composes a Bash script from the selected stacks.
 * Single responsibility: composition + dependency ordering.
 */
export class ScriptGenerator {
  generate(selections: readonly StackSelection[]): string {
    if (selections.length === 0) {
      return [
        SHEBANG,
        SAFETY,
        '',
        '# No stacks selected.',
        '# Check cards in devKit to generate the script.',
        '',
      ].join('\n');
    }

    const ordered = this.orderByDependencies(selections);
    const generatedAt = new Date().toISOString();
    const stackNames = ordered.map((sel) => this.labelFor(sel)).join(', ');

    const parts: string[] = [
      SHEBANG,
      SAFETY,
      '',
      HEADER.replace('{{generatedAt}}', generatedAt).replace('{{stackNames}}', stackNames),
      '',
      'echo "==> Starting development environment setup..."',
      '',
    ];

    for (const selection of ordered) {
      parts.push(this.formatBlock(selection));
      parts.push('');
    }

    parts.push('echo "==> Setup complete. Restart the terminal if needed."');
    parts.push('');

    return parts.join('\n');
  }

  /** Compatível com testes legados que passam só Stack[]. */
  generateFromStacks(selected: readonly Stack[]): string {
    return this.generate(
      selected.map((stack) => ({
        stack,
        installMode: 'native' as const,
        variantId: stack.variants?.[0]?.id ?? null,
        addonIds: [],
      })),
    );
  }

  private orderByDependencies(selections: readonly StackSelection[]): StackSelection[] {
    const byId = new Map(selections.map((s) => [s.stack.id, s]));
    const visited = new Set<string>();
    const result: StackSelection[] = [];

    const visit = (selection: StackSelection): void => {
      if (visited.has(selection.stack.id)) {
        return;
      }
      visited.add(selection.stack.id);

      const deps =
        selection.installMode === 'docker'
          ? (selection.stack.dockerDependencies ?? ['docker'])
          : selection.stack.dependencies;

      for (const depId of deps) {
        const dep = byId.get(depId);
        if (dep) {
          visit(dep);
        }
      }
      result.push(selection);
    };

    for (const selection of selections) {
      visit(selection);
    }

    return result;
  }

  private labelFor(selection: StackSelection): string {
    const variant = selection.stack.variants?.find((v) => v.id === selection.variantId);
    const base = variant ? `${selection.stack.name} (${variant.name})` : selection.stack.name;
    const mode = selection.installMode === 'docker' ? ' [Docker]' : '';
    const addons = selection.addonIds
      .map((id) => selection.stack.addons?.find((a) => a.id === id)?.name)
      .filter((name): name is string => Boolean(name));
    const extras = addons.length ? ` (+ ${addons.join(', ')})` : '';
    return `${base}${mode}${extras}`;
  }

  private formatBlock(selection: StackSelection): string {
    const { stack, installMode, addonIds, variantId } = selection;
    const variant = stack.variants?.find((v) => v.id === variantId);

    let title = stack.name;
    let script = stack.scriptBash.trim();

    if (installMode === 'docker' && stack.scriptDocker) {
      title = `${stack.name} (Docker)`;
      script = stack.scriptDocker.trim();
    } else if (variant) {
      title = `${stack.name} — ${variant.name}`;
      script = variant.scriptBash.trim();
    }

    const line = '-'.repeat(Math.max(10, title.length + 4));

    const parts = [
      `# ${line}`,
      `#  ${title}`,
      `# ${line}`,
      stack.docsUrl ? `# Docs: ${stack.docsUrl}` : '# Docs: —',
      '',
      `echo "==> Installing ${title}..."`,
      script,
    ];

    const addons = stack.addons ?? [];
    const selectedAddons = addons.filter((a) => addonIds.includes(a.id));
    const orderedAddons = [
      ...selectedAddons.filter((a) => a.kind === 'framework'),
      ...selectedAddons.filter((a) => a.kind === 'plugin'),
    ];

    for (const addon of orderedAddons) {
      parts.push('');
      parts.push(`echo "==> Addon: ${addon.name}..."`);
      parts.push(addon.scriptBash.trim());
    }

    return parts.join('\n');
  }
}
