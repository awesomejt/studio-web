import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { OrgProvider } from '../contexts/OrgContext';
import { OrgSwitcher } from '../components/OrgSwitcher';

function Wrapped() {
  return (
    <OrgProvider>
      <OrgSwitcher />
    </OrgProvider>
  );
}

describe('OrgSwitcher', () => {
  it('shows current org', () => {
    render(<Wrapped />);
    expect(screen.getByText('default')).toBeTruthy();
  });

  it('enters edit mode on click', () => {
    render(<Wrapped />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('textbox')).toBeTruthy();
  });
});
