import { Component, effect, inject, signal } from '@angular/core';
import { SelectionStore } from '../../../../core/selection.store';
import { ClipboardService } from '../../../../core/clipboard.service';
import { DownloadService } from '../../../../core/download.service';

@Component({
  selector: 'app-script-panel',
  standalone: true,
  templateUrl: './script-panel.html',
  styleUrl: './script-panel.sass',
})
export class ScriptPanel {
  private readonly store = inject(SelectionStore);
  private readonly clipboard = inject(ClipboardService);
  private readonly download = inject(DownloadService);

  readonly script = this.store.script;
  readonly count = this.store.selectedCount;
  readonly flash = signal(false);
  readonly copyState = signal<'idle' | 'ok' | 'err'>('idle');

  constructor() {
    effect(() => {
      this.script();
      this.flash.set(true);
      const id = window.setTimeout(() => this.flash.set(false), 320);
      return () => window.clearTimeout(id);
    });
  }

  async copy(): Promise<void> {
    const ok = await this.clipboard.copy(this.script());
    this.copyState.set(ok ? 'ok' : 'err');
    window.setTimeout(() => this.copyState.set('idle'), 1600);
  }

  downloadScript(): void {
    this.download.downloadText('devkit-setup.sh', this.script());
  }

  clear(): void {
    this.store.clear();
  }
}
