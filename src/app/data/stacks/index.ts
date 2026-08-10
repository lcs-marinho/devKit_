import { Stack } from '../../domain/stack';
import { BACKEND_STACKS } from './backend.stacks';
import { DEVOPS_STACKS } from './devops.stacks';
import { FRONTEND_STACKS } from './frontend.stacks';
import { SHARED_STACKS } from './shared.stacks';
import { TOOLS_STACKS } from './tools.stacks';

/**
 * Catálogo completo — agrega arquivos por área.
 * Stacks compartilhadas (Node) vivem em shared e aparecem via `tracks`.
 */
export const STACKS: readonly Stack[] = [
  ...SHARED_STACKS,
  ...FRONTEND_STACKS,
  ...BACKEND_STACKS,
  ...DEVOPS_STACKS,
  ...TOOLS_STACKS,
];

export {
  SHARED_STACKS,
  FRONTEND_STACKS,
  BACKEND_STACKS,
  DEVOPS_STACKS,
  TOOLS_STACKS,
};
