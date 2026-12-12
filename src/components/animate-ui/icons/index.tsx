'use client';

import React from 'react';
import {
  AlertCircle as LucideAlertCircle,
  AlertTriangle as LucideAlertTriangle,
  AlignLeft as LucideAlignLeft,
  Archive as LucideArchive,
  ArchiveRestore as LucideArchiveRestore,
  ArrowLeft as LucideArrowLeft,
  ArrowRight as LucideArrowRight,
  ArrowUpLeft as LucideArrowUpLeft,
  BarChart3 as LucideBarChart3,
  BookOpen as LucideBookOpen,
  CheckCircle2 as LucideCheckCircle2,
  ChevronDown as LucideChevronDown,
  Clock as LucideClock,
  EyeOff as LucideEyeOff,
  FileCheck as LucideFileCheck,
  FolderArchive as LucideFolderArchive,
  FolderCog as LucideFolderCog,
  FolderUp as LucideFolderUp,
  Globe as LucideGlobe,
  Home as LucideHome,
  Inbox as LucideInbox,
  Instagram as LucideInstagram,
  Loader2 as LucideLoader2,
  Lock as LucideLock,
  LogOut as LucideLogOut,
  Mail as LucideMail,
  MoreVertical as LucideMoreVertical,
  Pencil as LucidePencil,
  ShieldCheck as LucideShieldCheck,
  Star as LucideStar,
  UploadCloud as LucideUploadCloud,
  UserCheck as LucideUserCheck,
  UserCog as LucideUserCog,
  Users as LucideUsers,
  type LucideProps,
} from 'lucide-react';

export { AnimateIcon } from '@animate-ui/react/icons';

// Official Animate UI path-animated icon components (strokeWidth={2})
export { ArrowUpRight } from './arrow-up-right';
export { Bookmark } from './bookmark';
export { Check } from './check';
export { ChevronLeft } from './chevron-left';
export { ChevronRight } from './chevron-right';
export { Copy } from './copy';
export { Download } from './download';
export { ExternalLink } from './external-link';
export { Eye } from './eye';
export { FileText } from './file-text';
export { Folder } from './folder';
export { GraduationCap } from './graduation-cap';
export { LogIn } from './log-in';
export { Menu } from './menu';
export { Notification01 } from './notification-01';
export { Search } from './search';
export { Send } from './send';
export { SendHorizontal } from './send-horizontal';
export { SlidersHorizontal } from './sliders-horizontal';
export { Trash2 } from './trash-2';
export { TrendingUp } from './trending-up';
export { Upload } from './upload';
export { X } from './x';

export interface AnimatedIconProps extends Omit<LucideProps, 'strokeWidth'> {
  animateOnHover?: boolean;
  strokeWidth?: 2;
}

function wrapLucideIcon(
  IconComponent: React.ComponentType<LucideProps>,
  displayName: string
) {
  const Wrapped = React.forwardRef<SVGSVGElement, AnimatedIconProps>(
    ({ animateOnHover: _aoh, size = 16, strokeWidth: _sw, ...props }, ref) => (
      <IconComponent ref={ref} size={size} strokeWidth={2} {...props} />
    )
  );
  Wrapped.displayName = displayName;
  return Wrapped;
}

export const AlertCircle = wrapLucideIcon(LucideAlertCircle, 'AlertCircle');
export const AlertTriangle = wrapLucideIcon(LucideAlertTriangle, 'AlertTriangle');
export const AlignLeft = wrapLucideIcon(LucideAlignLeft, 'AlignLeft');
export const Archive = wrapLucideIcon(LucideArchive, 'Archive');
export const ArchiveRestore = wrapLucideIcon(LucideArchiveRestore, 'ArchiveRestore');
export const ArrowLeft = wrapLucideIcon(LucideArrowLeft, 'ArrowLeft');
export const ArrowRight = wrapLucideIcon(LucideArrowRight, 'ArrowRight');
export const ArrowUpLeft = wrapLucideIcon(LucideArrowUpLeft, 'ArrowUpLeft');
export const BarChart3 = wrapLucideIcon(LucideBarChart3, 'BarChart3');
export const BookOpen = wrapLucideIcon(LucideBookOpen, 'BookOpen');
export const CheckCircle2 = wrapLucideIcon(LucideCheckCircle2, 'CheckCircle2');
export const ChevronDown = wrapLucideIcon(LucideChevronDown, 'ChevronDown');
export const Clock = wrapLucideIcon(LucideClock, 'Clock');
export const EyeOff = wrapLucideIcon(LucideEyeOff, 'EyeOff');
export const FileCheck = wrapLucideIcon(LucideFileCheck, 'FileCheck');
export const FolderArchive = wrapLucideIcon(LucideFolderArchive, 'FolderArchive');
export const FolderCog = wrapLucideIcon(LucideFolderCog, 'FolderCog');
export const FolderUp = wrapLucideIcon(LucideFolderUp, 'FolderUp');
export const Globe = wrapLucideIcon(LucideGlobe, 'Globe');
export const Home = wrapLucideIcon(LucideHome, 'Home');
export const Inbox = wrapLucideIcon(LucideInbox, 'Inbox');
export const Instagram = wrapLucideIcon(LucideInstagram, 'Instagram');
export const Loader2 = wrapLucideIcon(LucideLoader2, 'Loader2');
export const Lock = wrapLucideIcon(LucideLock, 'Lock');
export const LogOut = wrapLucideIcon(LucideLogOut, 'LogOut');
export const Mail = wrapLucideIcon(LucideMail, 'Mail');
export const MoreVertical = wrapLucideIcon(LucideMoreVertical, 'MoreVertical');
export const Pencil = wrapLucideIcon(LucidePencil, 'Pencil');
export const ShieldCheck = wrapLucideIcon(LucideShieldCheck, 'ShieldCheck');
export const Star = wrapLucideIcon(LucideStar, 'Star');
export const UploadCloud = wrapLucideIcon(LucideUploadCloud, 'UploadCloud');
export const UserCheck = wrapLucideIcon(LucideUserCheck, 'UserCheck');
export const UserCog = wrapLucideIcon(LucideUserCog, 'UserCog');
export const Users = wrapLucideIcon(LucideUsers, 'Users');

export function GoogleIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}
