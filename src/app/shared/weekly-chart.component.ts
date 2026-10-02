import { Component, computed, input } from '@angular/core';

/** Small bar chart of XP earned over the last seven days. */
@Component({
  selector: 'app-weekly-chart',
  template: `
    <div class="chart" role="img" [attr.aria-label]="label()">
      @for (bar of bars(); track bar.day) {
        <div class="col" [title]="bar.xp + ' XP'">
          <span class="value">{{ bar.xp || '' }}</span>
          <div class="track">
            <div class="bar" [class.today]="bar.isToday" [style.height.%]="bar.height"></div>
          </div>
          <span class="day" [class.today]="bar.isToday">{{ bar.label }}</span>
        </div>
      }
    </div>
  `,
  styles: `
    .chart { display: flex; gap: 8px; align-items: flex-end; height: 130px; }
    .col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; }
    .value { font-size: 0.68rem; color: var(--ion-color-medium); min-height: 14px; }
    .track { flex: 1; width: 100%; max-width: 26px; display: flex; align-items: flex-end;
      background: rgba(var(--ion-color-medium-rgb), 0.12); border-radius: 8px; overflow: hidden; }
    .bar { width: 100%; background: var(--ion-color-tertiary); border-radius: 8px; min-height: 0; transition: height .4s ease; }
    .bar.today { background: var(--ion-color-primary); }
    .day { font-size: 0.72rem; margin-top: 6px; color: var(--ion-color-medium); }
    .day.today { color: var(--ion-color-primary); font-weight: 700; }
  `,
})
export class WeeklyChartComponent {
  readonly data = input.required<{ day: string; xp: number }[]>();

  readonly bars = computed(() => {
    const data = this.data();
    const max = Math.max(20, ...data.map((d) => d.xp));
    const today = new Date().toISOString().slice(0, 10);
    return data.map((d) => ({
      ...d,
      height: (d.xp / max) * 100,
      isToday: d.day === today,
      label: new Date(`${d.day}T12:00:00Z`).toLocaleDateString('en', { weekday: 'narrow' }),
    }));
  });

  readonly label = computed(
    () => `XP over the last 7 days: ${this.data().map((d) => d.xp).join(', ')}`,
  );
}
