import { ScriptGenerator } from './script-generator';
import { Stack, StackSelection } from './stack';

describe('ScriptGenerator', () => {
  const generator = new ScriptGenerator();

  const node: Stack = {
    id: 'node',
    name: 'Node.js',
    tracks: ['frontend', 'backend'],
    description: 'node',
    docsUrl: 'https://nodejs.org',
    icon: 'n',
    dependencies: [],
    scriptBash: 'echo node',
  };

  const angular: Stack = {
    id: 'angular',
    name: 'Angular CLI',
    tracks: ['frontend'],
    description: 'ng',
    docsUrl: 'https://angular.dev',
    icon: 'a',
    dependencies: ['node'],
    scriptBash: 'echo angular',
  };

  const postgres: Stack = {
    id: 'postgres',
    name: 'PostgreSQL',
    tracks: ['backend'],
    description: 'db',
    docsUrl: null,
    icon: 'p',
    dependencies: [],
    scriptBash: 'echo native-pg',
    scriptDocker: 'echo docker-pg',
    dockerDependencies: ['docker'],
  };

  const zsh: Stack = {
    id: 'zsh',
    name: 'Zsh',
    tracks: ['tools'],
    description: 'shell',
    docsUrl: null,
    icon: 'z',
    dependencies: [],
    scriptBash: 'echo zsh',
    addons: [
      {
        id: 'oh-my-zsh',
        name: 'Oh My Zsh',
        description: 'fw',
        kind: 'framework',
        scriptBash: 'echo omz',
      },
      {
        id: 'zsh-autosuggestions',
        name: 'autosuggestions',
        description: 'plugin',
        kind: 'plugin',
        requiresAddon: 'oh-my-zsh',
        scriptBash: 'echo suggest',
      },
    ],
  };

  const asNative = (stack: Stack, addonIds: string[] = []): StackSelection => ({
    stack,
    installMode: 'native',
    variantId: stack.variants?.[0]?.id ?? null,
    addonIds,
  });

  it('gera placeholder quando vazio', () => {
    const script = generator.generate([]);
    expect(script).toContain('#!/usr/bin/env bash');
    expect(script).toContain('No stacks selected');
  });

  it('orders dependencies before the stack', () => {
    const script = generator.generate([asNative(angular), asNative(node)]);
    const nodeIdx = script.indexOf('#  Node.js');
    const angularIdx = script.indexOf('#  Angular CLI');
    expect(nodeIdx).toBeGreaterThan(-1);
    expect(angularIdx).toBeGreaterThan(-1);
    expect(nodeIdx).toBeLessThan(angularIdx);
  });

  it('separa blocos com comentários', () => {
    const script = generator.generate([asNative(node)]);
    expect(script).toContain('set -euo pipefail');
    expect(script).toContain('Docs: https://nodejs.org');
    expect(script).toContain('echo node');
  });

  it('usa script Docker quando o modo é docker', () => {
    const script = generator.generate([
      { stack: postgres, installMode: 'docker', variantId: null, addonIds: [] },
    ]);
    expect(script).toContain('PostgreSQL (Docker)');
    expect(script).toContain('echo docker-pg');
    expect(script).not.toContain('echo native-pg');
  });

  it('inclui addons selecionados após a stack', () => {
    const script = generator.generate([
      asNative(zsh, ['oh-my-zsh', 'zsh-autosuggestions']),
    ]);
    expect(script).toContain('echo zsh');
    expect(script).toContain('Addon: Oh My Zsh');
    expect(script).toContain('echo omz');
    expect(script).toContain('echo suggest');
  });
});
