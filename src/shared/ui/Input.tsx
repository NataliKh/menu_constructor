import React from 'react';
import styles from './Input.module.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const inputClassName = `${styles.input} ${fullWidth ? styles.fullWidth : ''} ${error ? styles.error : ''} ${className}`.trim();

  return (
    <div className={styles.inputContainer}>
      {label && <label className={styles.label}>{label}</label>}
      <input className={inputClassName} {...props} />
      {error && <span className={styles.errorMessage}>{error}</span>}
    </div>
  );
};