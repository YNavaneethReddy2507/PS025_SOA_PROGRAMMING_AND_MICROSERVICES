import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, helperText, id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5 text-black">
        {label && (
          <label htmlFor={inputId} className="block text-xs font-semibold text-black">
            {label}
            {props.required && <span className="text-cherry ml-1">*</span>}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          className={`w-full px-3.5 py-2.5 rounded-lg bg-white border ${
            error ? 'border-red-600 focus:border-red-600' : 'border-box-border focus:border-cherry'
          } text-black text-sm placeholder:text-neutral-500 transition-colors focus:outline-none focus:ring-1 focus:ring-cherry disabled:opacity-50 ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-red-600 mt-1 font-medium">{error}</p>}
        {helperText && !error && <p className="text-xs text-neutral-600 mt-1">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
