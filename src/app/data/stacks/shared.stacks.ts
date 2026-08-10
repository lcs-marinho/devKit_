import { Stack } from '../../domain/stack';
import { lines } from './_bash';

/** Runtime compartilhado entre front e back. */
export const SHARED_STACKS: readonly Stack[] = [
  {
    id: 'node',
    name: 'Node.js',
    tracks: ['frontend', 'backend'],
    description: 'JS/TS runtime — front and back (NodeSource 22.x, includes npm).',
    docsUrl: 'https://github.com/nodesource/distributions',
    icon: 'icons/node.svg',
    dependencies: [],
    scriptBash: lines(
      '# Node.js 22.x (NodeSource) — https://github.com/nodesource/distributions',
      'curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -',
      'sudo apt-get install -y nodejs',
      'node -v',
      'npm -v',
    ),
  },
];
