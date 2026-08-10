import {
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-typewriter',
  standalone: true,
  templateUrl: './typewriter.html',
  styleUrl: './typewriter.sass',
})
export class Typewriter implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  /** Texto completo a digitar. */
  readonly text = input.required<string>();
  /** Delay inicial em ms. */
  readonly delay = input(0);
  /** Velocidade por caractere em ms. */
  readonly speed = input(70);
  /** Mostra cursor piscando ao final. */
  readonly cursor = input(true);
  /** Classe visual do host (brand | title | lead). */
  readonly variant = input<'brand' | 'title' | 'lead'>('title');

  readonly displayed = signal('');
  readonly done = signal(false);

  ngOnInit(): void {
    const timers: number[] = [];
    const full = this.text();
    let index = 0;

    const start = window.setTimeout(() => {
      const tick = window.setInterval(() => {
        index += 1;
        this.displayed.set(full.slice(0, index));
        if (index >= full.length) {
          window.clearInterval(tick);
          this.done.set(true);
        }
      }, this.speed());
      timers.push(tick);
    }, this.delay());

    timers.push(start);

    this.destroyRef.onDestroy(() => {
      for (const id of timers) {
        window.clearTimeout(id);
        window.clearInterval(id);
      }
    });
  }
}
