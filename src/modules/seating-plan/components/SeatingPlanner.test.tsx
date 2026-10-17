import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SeatingPlanner } from './SeatingPlanner';

// jsdom ne calcule pas de mise en page : on simule la surface de la salle.
let size = { width: 1200, height: 640 };
const observers: { cb: ResizeObserverCallback; el: Element }[] = [];
class FakeResizeObserver {
  constructor(private cb: ResizeObserverCallback) {}
  observe(el: Element) {
    observers.push({ cb: this.cb, el });
    this.cb([{ contentRect: size } as unknown as ResizeObserverEntry], this as unknown as ResizeObserver);
  }
  unobserve() {}
  disconnect() {}
}
function resize(width: number, height: number) {
  size = { width, height };
  act(() => observers.forEach((o) => o.cb([{ contentRect: size } as unknown as ResizeObserverEntry], {} as ResizeObserver)));
}

beforeEach(() => {
  size = { width: 1200, height: 640 };
  observers.length = 0;
  (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = FakeResizeObserver;
});
afterEach(cleanup);

const seats = () => document.querySelectorAll('svg [data-seat]');
const tables = () => document.querySelectorAll('svg [data-table]');
const stat = (label: string) => document.querySelector(`[data-stat="${label}"]`)?.textContent;

describe('<SeatingPlanner />', () => {
  it('affiche par défaut 3 tables rondes × 8 = 24 sièges, avec la capacité calculée', () => {
    render(<SeatingPlanner />);
    expect(seats()).toHaveLength(24);
    expect(tables()).toHaveLength(3);
    expect(stat('Capacité totale')).toBe('24');
    expect(stat('Tables')).toBe('3');
    expect(screen.getByTestId('geometry').textContent).toContain('Plan conforme');
  });

  it('change de disposition immédiatement (ronde → rectangulaire → sans table)', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('radio', { name: 'Table rectangulaire' }));
    expect(screen.getByRole('radio', { name: 'Table rectangulaire' }).getAttribute('aria-checked')).toBe('true');
    expect(seats()).toHaveLength(60);
    expect(stat('Capacité totale')).toBe('60');
    fireEvent.click(screen.getByRole('radio', { name: 'Sans table' }));
    expect(tables()).toHaveLength(0);
    expect(seats()).toHaveLength(30);
    expect(stat('Tables')).toBeUndefined();
  });

  it('les boutons + / − et la saisie mettent à jour le plan et la capacité', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('button', { name: 'Augmenter : Tables' }));
    fireEvent.click(screen.getByRole('button', { name: 'Augmenter : Tables' }));
    expect(tables()).toHaveLength(5);
    expect(seats()).toHaveLength(40);
    const per = screen.getByRole('textbox', { name: 'Places par table' });
    fireEvent.change(per, { target: { value: '10' } });
    expect(seats()).toHaveLength(50);
    expect(stat('Capacité totale')).toBe('50');
  });

  it('5 rangées × 12 → 60 sièges', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('radio', { name: 'Disposition en rangées' }));
    expect(seats()).toHaveLength(60);
    expect(stat('Rangées')).toBe('5');
  });

  it('mode « Par invités » : le nombre de tables découle des invités', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('button', { name: /Options avancées/ }));
    fireEvent.click(screen.getByRole('radio', { name: 'Invités' }));
    expect(stat('Invités placés')).toBe('120 / 120');
    expect(tables()).toHaveLength(15);
  });

  it('zones : une table VIP réservée, le total reste tables × places', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('button', { name: /Options avancées/ }));
    const vip = screen.getByRole('textbox', { name: 'VIP' });
    fireEvent.change(vip, { target: { value: '6' } });
    expect(seats()).toHaveLength(24);
    expect(document.querySelectorAll('svg [data-table^="round:vip"]')).toHaveLength(1);
  });

  it('un siège touché devient indisponible et réduit les disponibles', () => {
    render(<SeatingPlanner />);
    fireEvent.click(seats()[0]);
    expect(stat('Disponibles')).toBe('23');
    expect(seats()[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('modèle de lieu : Grand Théâtre National de Dakar', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('button', { name: /Options avancées/ }));
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'gtn' } });
    expect(screen.getByRole('radio', { name: "Théâtre à l'italienne" }).getAttribute('aria-checked')).toBe('true');
    expect(stat('Invités placés')).toBe('1 800 / 1 800');
  });

  it('le redimensionnement conserve la configuration', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('radio', { name: 'Table carrée' }));
    resize(360, 420);
    expect(seats()).toHaveLength(16);
    expect(screen.getByRole('radio', { name: 'Table carrée' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByTestId('geometry').textContent).toContain('Plan conforme');
  });

  it('interface simple par défaut : 6 dispositions, réglages avancés repliés', () => {
    render(<SeatingPlanner />);
    expect(within(screen.getByRole('radiogroup', { name: 'Disposition' })).getAllByRole('radio')).toHaveLength(6);
    expect(screen.queryByRole('radiogroup', { name: 'Autres dispositions' })).toBeNull();
    expect(screen.queryByRole('textbox', { name: 'VIP' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Autres/ }));
    fireEvent.click(screen.getByRole('radio', { name: 'Cabaret' }));
    expect(seats()).toHaveLength(36);
  });

  it('fonctionne sans fenêtre modale, réinitialisation comprise', () => {
    render(<SeatingPlanner />);
    fireEvent.click(screen.getByRole('radio', { name: 'Disposition en U' }));
    fireEvent.click(screen.getByRole('button', { name: 'Réinitialiser la configuration' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(seats()).toHaveLength(24);
    expect(within(screen.getByRole('radiogroup', { name: 'Disposition' })).getByRole('radio', { checked: true }).getAttribute('aria-label')).toBe('Table ronde');
  });
});
