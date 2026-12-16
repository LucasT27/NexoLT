import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getModule } from '@/content/modules';
import { problemAreas } from '@/content/problem-areas';
import { ProblemsSection } from './problems-section';

const panel = () => screen.getByRole('tabpanel');

describe('ProblemsSection', () => {
  it('is labelled by its heading', () => {
    const { container } = render(<ProblemsSection />);
    expect(container.querySelector('#problemas')).toHaveAttribute('aria-labelledby', 'problemas-title');
    expect(screen.getByRole('heading', { level: 2, name: '¿Te pasa algo de esto?' })).toHaveAttribute('id', 'problemas-title');
    expect(screen.getByText('Elegí un tema y mirá una posible solución.')).toBeInTheDocument();
  });

  it('shows the five tabs in order, with the first selected', () => {
    render(<ProblemsSection />);
    const tabs = within(screen.getByRole('tablist', { name: 'Temas' })).getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(['Datos', 'Stock', 'Ventas', 'Comunicación', 'Tiempos']);
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    tabs.slice(1).forEach((t) => expect(t).toHaveAttribute('aria-selected', 'false'));
    expect(tabs.map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1', '-1', '-1', '-1']);
  });

  it('shows the Datos problem and its solution link first', () => {
    render(<ProblemsSection />);
    expect(within(panel()).getByText(problemAreas[0].problem)).toBeInTheDocument();
    expect(within(panel()).getByText(problemAreas[0].solution)).toBeInTheDocument();
    expect(within(panel()).getByRole('link', { name: 'Ver sistemas de gestión' })).toHaveAttribute('href', '/soluciones/sistemas-de-gestion');
  });

  it('clicking Stock shows its problem and link', async () => {
    const user = userEvent.setup();
    render(<ProblemsSection />);
    const stock = screen.getByRole('tab', { name: 'Stock' });
    await user.click(stock);
    expect(stock).toHaveAttribute('aria-selected', 'true');
    expect(within(panel()).getByText('El stock nunca coincide con lo que hay.')).toBeInTheDocument();
    expect(within(panel()).getByRole('link')).toHaveAttribute('href', '/soluciones/integraciones');
    expect(panel()).toHaveAttribute('aria-labelledby', stock.id);
  });

  it('ArrowRight moves selection and focus; End goes to the last tab', async () => {
    const user = userEvent.setup();
    render(<ProblemsSection />);
    screen.getByRole('tab', { name: 'Datos' }).focus();
    await user.keyboard('{ArrowRight}');
    const stock = screen.getByRole('tab', { name: 'Stock' });
    expect(stock).toHaveAttribute('aria-selected', 'true');
    expect(stock).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Tiempos' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Datos' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Tiempos' })).toHaveFocus();
  });

  it('the chips show the modules of the selected area', async () => {
    const user = userEvent.setup();
    render(<ProblemsSection />);
    await user.click(screen.getByRole('tab', { name: 'Tiempos' }));
    const chips = within(panel()).getAllByRole('listitem').map((li) => li.textContent);
    expect(chips).toEqual(problemAreas[4].modules.map((id) => getModule(id).label));
  });
});
