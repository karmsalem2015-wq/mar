import React from 'react';

interface SaudiRiyalSymbolProps {
  className?: string;
}

/**
 * Official Saudi Riyal (SAR) Currency Symbol introduced by the Saudi Central Bank (SAMA).
 * Vector geometry viewBox="0 0 1124.14 1256.39" with currentColor inheritance.
 */
export function SaudiRiyalSymbol({ className = '' }: SaudiRiyalSymbolProps) {
  return (
    <svg
      viewBox="0 0 1124.14 1256.39"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={`inline-block h-[0.88em] w-auto shrink-0 align-[-0.1em] ${className}`}
    >
      <path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z" />
      <path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z" />
    </svg>
  );
}

interface SarPriceProps {
  amount: number;
  fallback?: string;
  className?: string;
  symbolClassName?: string;
  suffix?: string;
}

/**
 * Formats a numeric SAR price with the official SAMA Saudi Riyal symbol positioned
 * cleanly to the left of the digits in RTL Arabic layouts.
 */
export function SarPrice({
  amount,
  fallback = 'السعر غير محدد',
  className = '',
  symbolClassName = '',
  suffix,
}: SarPriceProps) {
  if (!Number.isFinite(amount) || amount <= 0) {
    return <span className={className}>{fallback}</span>;
  }

  const formatted = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount);
  const accessibleLabel = suffix
    ? `${formatted} ريال سعودي ${suffix}`
    : `${formatted} ريال سعودي`;

  return (
    <span
      aria-label={accessibleLabel}
      className={`inline-flex items-center gap-1 tabular-nums whitespace-nowrap ${className}`}
    >
      <span aria-hidden="true">{formatted}</span>
      <SaudiRiyalSymbol className={symbolClassName} />
      {suffix ? (
        <span aria-hidden="true" className="text-[length:var(--pf-type-micro)] font-normal opacity-80">
          {suffix}
        </span>
      ) : null}
    </span>
  );
}
