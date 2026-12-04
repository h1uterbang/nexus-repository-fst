import React from 'react';

export interface CardProps {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export function Card({ className = '', style, children }: CardProps) {
  return (
    <div className={`card ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}
