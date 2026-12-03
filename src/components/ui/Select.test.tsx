import { describe, it, expect, vi } from 'vitest';
import { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Select } from './Select';

const OPTIONS = [
  { value: 'foundation', label: 'Foundation' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'bs', label: 'BS Degree' },
];

function Harness({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <Select
      id="level"
      label="Level"
      value={value}
      options={OPTIONS}
      placeholder="Select level"
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
    />
  );
}

describe('Select', () => {
  it('is labelled by its visible label', () => {
    render(<Harness onChange={() => {}} />);
    const combo = screen.getByLabelText('Level');
    expect(combo).toHaveAttribute('role', 'combobox');
    expect(combo).toHaveAttribute('aria-expanded', 'false');
    expect(combo).toHaveTextContent('Select level');
  });

  it('opens the listbox on click', () => {
    render(<Harness onChange={() => {}} />);
    const combo = screen.getByLabelText('Level');
    fireEvent.click(combo);
    expect(combo).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('selects the second option with ArrowDown then Enter', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const combo = screen.getByLabelText('Level');
    combo.focus();
    fireEvent.click(combo);
    fireEvent.keyDown(combo, { key: 'ArrowDown' });
    expect(combo).toHaveAttribute('aria-activedescendant', 'level-option-1');
    fireEvent.keyDown(combo, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('diploma');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(combo).toHaveTextContent('Diploma');
  });

  it('closes on Escape and returns focus to the trigger', () => {
    render(<Harness onChange={() => {}} />);
    const combo = screen.getByLabelText('Level');
    fireEvent.click(combo);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.keyDown(combo, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(combo).toHaveAttribute('aria-expanded', 'false');
    expect(combo).toHaveFocus();
  });

  it('supports type-ahead and outside pointerdown closes', () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    const combo = screen.getByLabelText('Level');
    fireEvent.keyDown(combo, { key: 'b' });
    expect(combo).toHaveAttribute('aria-activedescendant', 'level-option-2');
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('selects an option on click and shows error state', () => {
    const onChange = vi.fn();
    render(
      <Select
        id="house"
        label="House"
        value=""
        options={OPTIONS}
        onChange={onChange}
        error="Pick one."
      />
    );
    const combo = screen.getByRole('combobox', { name: 'House' });
    expect(combo).toHaveAttribute('aria-invalid', 'true');
    expect(combo).toHaveAccessibleDescription('Pick one.');
    fireEvent.click(combo);
    fireEvent.click(screen.getByRole('option', { name: 'BS Degree' }));
    expect(onChange).toHaveBeenCalledWith('bs');
  });
});
