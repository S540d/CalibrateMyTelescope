import { describe, it, expect, beforeEach } from 'vitest';
import { Wizard } from '../wizard/Wizard';

function skipToStars(): string {
  for (let step = 1; step < 5; step++) {
    document.querySelector<HTMLButtonElement>('#btn-skip')?.click();
  }
  expect(document.querySelector('.wiz-title')?.textContent).toContain('Schritt 5');
  return document.querySelector('#step-body')?.textContent ?? '';
}

describe('Wizard location', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '<div id="app"></div>';
  });

  it('uses the saved location when step 2 is skipped', () => {
    localStorage.setItem('cmt_location', JSON.stringify({ lat: 53.55, lon: 9.99 }));
    new Wizard(document.getElementById('app') as HTMLElement);

    expect(skipToStars()).not.toContain('Kein Standort angegeben');
  });

  it('still shows the fallback hint when no location was ever saved', () => {
    new Wizard(document.getElementById('app') as HTMLElement);

    expect(skipToStars()).toContain('Kein Standort angegeben');
  });
});
