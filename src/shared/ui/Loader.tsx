import React from 'react';
import styles from './Loader.module.css';

interface LoaderProps {
  text?: string;
  size?: 'small' | 'medium';
  overlay?: boolean;
}

export const Loader: React.FC<LoaderProps> = ({ 
  text = 'Загрузка...', 
  size = 'medium',
  overlay = false 
}) => {
  const containerClass = overlay ? styles.loaderOverlay : styles.loaderContainer;
  const spinnerClass = `${styles.loaderSpinner} ${size === 'small' ? styles.loaderSmall : ''}`;
  const textClass = `${styles.loaderText} ${size === 'small' ? styles.loaderSmall : ''}`;

  return (
    <div className={containerClass}>
      <div className={spinnerClass}></div>
      {text && <div className={textClass}>{text}</div>}
    </div>
  );
};