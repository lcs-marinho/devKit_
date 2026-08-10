import { Stack } from '../../domain/stack';
import { lines } from './_bash';

/** Frameworks e CLIs de interface. */
export const FRONTEND_STACKS: readonly Stack[] = [
  {
    id: 'angular',
    name: 'Angular CLI',
    tracks: ['frontend'],
    description: 'Official Angular CLI.',
    docsUrl: 'https://angular.dev/tools/cli/setup-local',
    icon: 'icons/angular.svg',
    dependencies: ['node'],
    scriptBash: lines(
      '# Angular CLI — https://angular.dev/tools/cli/setup-local',
      'sudo npm install -g @angular/cli',
      'ng version',
    ),
  },
  {
    id: 'react',
    name: 'React',
    tracks: ['frontend'],
    description: 'Scaffold with Vite (create-vite).',
    docsUrl: 'https://react.dev/learn/installation',
    icon: 'icons/react.svg',
    dependencies: ['node'],
    scriptBash: lines(
      '# React via Vite — https://react.dev/learn/installation',
      'sudo npm install -g create-vite',
      'echo "Create an app: npm create vite@latest meu-app -- --template react-ts"',
    ),
  },
  {
    id: 'ionic',
    name: 'Ionic',
    tracks: ['frontend'],
    description: 'Ionic CLI for hybrid apps.',
    docsUrl: 'https://ionicframework.com/docs/intro/cli',
    icon: 'icons/ionic.svg',
    dependencies: ['node'],
    scriptBash: lines(
      '# Ionic CLI — https://ionicframework.com/docs/intro/cli',
      'sudo npm install -g @ionic/cli',
      'ionic -v',
    ),
  },
];
