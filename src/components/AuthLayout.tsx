import type { ReactNode } from 'react';
import { CarMark, Logo } from './Logo';

/** Telas de entrada: a frente do carro da marca com os faróis acesos. */
export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="auth">
      <div className="auth__scene">
        <Logo />
        <p>Do pátio ao anúncio, em um lugar só.</p>
        <div className="auth__car" aria-hidden>
          <CarMark lights="#fff7a8" />
          <i className="auth__beam auth__beam--left" />
          <i className="auth__beam auth__beam--right" />
        </div>
      </div>
      <main className="auth__form">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
