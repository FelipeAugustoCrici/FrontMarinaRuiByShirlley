import { useState, useEffect, useRef } from 'react';
import { maskBRL, parseBRL } from '../../hooks/useCurrency';

interface Props {
  value: number | string;
  onChange: (value: number) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export default function CurrencyInput({ value, onChange, placeholder = 'R$ 0,00', required, className }: Props) {
  const [display, setDisplay] = useState('');
  const focused = useRef(false);

  // Sincroniza display quando value muda externamente (ex: carregamento do produto)
  useEffect(() => {
    if (focused.current) return; // não sobrescreve enquanto usuário digita
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (!isNaN(num) && num > 0) {
      setDisplay(num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
    } else {
      setDisplay('');
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const masked = maskBRL(e.target.value);
    setDisplay(masked);
    onChange(parseBRL(masked));
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={display}
      onChange={handleChange}
      onFocus={() => { focused.current = true; }}
      onBlur={() => { focused.current = false; }}
      placeholder={placeholder}
      required={required}
      className={className}
    />
  );
}
