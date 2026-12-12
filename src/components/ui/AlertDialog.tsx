'use client';

import React from 'react';
import { AlertDialog as AlertDialogPrimitive } from '@animate-ui/react/primitives/base-ui/alert-dialog';
import styles from './AlertDialog.module.css';

export type AlertDialogProps = AlertDialogPrimitive.Root.Props;

export function AlertDialog(props: AlertDialogProps) {
  return <AlertDialogPrimitive.Root {...props} />;
}

export type AlertDialogTriggerProps = AlertDialogPrimitive.Trigger.Props;

export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <AlertDialogPrimitive.Trigger {...props} />;
}

export type AlertDialogPortalProps = AlertDialogPrimitive.Portal.Props;

export function AlertDialogPortal(props: AlertDialogPortalProps) {
  return <AlertDialogPrimitive.Portal {...props} />;
}

const MODAL_ENTER_TRANSITION = {
  duration: 0.15,
  ease: [0.16, 1, 0.3, 1] as const,
};

const MODAL_EXIT_TRANSITION = {
  duration: 0.11,
  ease: [0.4, 0, 1, 1] as const,
};

export type AlertDialogOverlayProps = AlertDialogPrimitive.Backdrop.Props;

export function AlertDialogOverlay({
  className = '',
  transition = MODAL_ENTER_TRANSITION,
  exitTransition = MODAL_EXIT_TRANSITION,
  ...props
}: AlertDialogOverlayProps) {
  return (
    <AlertDialogPrimitive.Backdrop
      className={`${styles.overlay} ${className}`.trim()}
      transition={transition}
      exitTransition={exitTransition}
      {...props}
    />
  );
}

export type AlertDialogContentProps = AlertDialogPrimitive.Popup.Props;

export function AlertDialogContent({
  from = 'top',
  className = '',
  transition = MODAL_ENTER_TRANSITION,
  exitTransition = MODAL_EXIT_TRANSITION,
  children,
  ...props
}: AlertDialogContentProps) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Viewport className={styles.viewport}>
        <AlertDialogPrimitive.Popup
          from={from}
          className={`${styles.content} ${className}`.trim()}
          transition={transition}
          exitTransition={exitTransition}
          {...props}
        >
          {children}
        </AlertDialogPrimitive.Popup>
      </AlertDialogPrimitive.Viewport>
    </AlertDialogPortal>
  );
}

export type AlertDialogHeaderProps = React.HTMLAttributes<HTMLDivElement>;

export function AlertDialogHeader({ className = '', ...props }: AlertDialogHeaderProps) {
  return <div className={`${styles.header} ${className}`.trim()} {...props} />;
}

export type AlertDialogTitleProps = AlertDialogPrimitive.Title.Props;

export function AlertDialogTitle({ className = '', ...props }: AlertDialogTitleProps) {
  return (
    <AlertDialogPrimitive.Title
      className={`${styles.title} ${className}`.trim()}
      {...props}
    />
  );
}

export type AlertDialogDescriptionProps = AlertDialogPrimitive.Description.Props;

export function AlertDialogDescription({
  className = '',
  ...props
}: AlertDialogDescriptionProps) {
  return (
    <AlertDialogPrimitive.Description
      className={`${styles.description} ${className}`.trim()}
      {...props}
    />
  );
}

export type AlertDialogFooterProps = React.HTMLAttributes<HTMLDivElement>;

export function AlertDialogFooter({ className = '', ...props }: AlertDialogFooterProps) {
  return <div className={`${styles.footer} ${className}`.trim()} {...props} />;
}

export type AlertDialogActionProps = AlertDialogPrimitive.Close.Props;

export function AlertDialogAction({ className = '', ...props }: AlertDialogActionProps) {
  return (
    <AlertDialogPrimitive.Close
      className={`${styles.actionBtn} ${className}`.trim()}
      {...props}
    />
  );
}

export type AlertDialogCancelProps = AlertDialogPrimitive.Close.Props;

export function AlertDialogCancel({ className = '', ...props }: AlertDialogCancelProps) {
  return (
    <AlertDialogPrimitive.Close
      className={`${styles.cancelBtn} ${className}`.trim()}
      {...props}
    />
  );
}
