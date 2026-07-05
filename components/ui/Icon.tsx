import type { ReactElement } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import {
  Sparkles,
  Target,
  Users,
  User,
  Folder,
  FolderPlus,
  FilePlus,
  Settings2,
  Search,
  UploadCloud,
  MoreHorizontal,
  MoreVertical,
  Star,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  List,
  ArrowUpDown,
  X,
  Check,
  Trash2,
  Share2,
  Pencil,
  Palette,
  Home,
  AlertTriangle,
  RefreshCw,
  Globe,
  Sun,
  Moon,
  Monitor,
  Info,
  LogOut,
  Heart,
} from 'lucide-react-native';

export type IconName =
  | 'sparkle'
  | 'target'
  | 'users'
  | 'user'
  | 'folder'
  | 'folder-filled'
  | 'folder-plus'
  | 'file-plus'
  | 'settings'
  | 'search'
  | 'upload-cloud'
  | 'more-horizontal'
  | 'more-vertical'
  | 'star'
  | 'star-filled'
  | 'heart'
  | 'heart-filled'
  | 'chevron-right'
  | 'chevron-down'
  | 'grid'
  | 'list'
  | 'sort'
  | 'close'
  | 'check'
  | 'trash'
  | 'share'
  | 'pencil'
  | 'palette'
  | 'home'
  | 'warning'
  | 'pdf-file'
  | 'refresh'
  | 'globe'
  | 'sun'
  | 'moon'
  | 'monitor'
  | 'info'
  | 'log-out';

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
}

/** Uniform stroke weight across every glyph in the set (Lucide's own default is 2). */
const STROKE_WIDTH = 1.75;

/**
 * Fixed "paper" neutrals for the two-tone pdf-file glyph — the only custom-drawn
 * icon in this otherwise all-Lucide set. A plain outline can't read as the bold,
 * dominant PDF icon the premium card redesign calls for; white page + red accent
 * is the universal PDF-glyph convention (Dropbox/Drive/Adobe), independent of
 * the app's light/dark theme, so it's hardcoded rather than theme-sourced.
 */
const PDF_PAGE_FILL = '#FFFFFF';
const PDF_FOLD_FILL = '#E7E7EA';

export function Icon({ name, size = 24, color }: IconProps): ReactElement {
  switch (name) {
    case 'sparkle':
      return <Sparkles size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'target':
      return <Target size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'users':
      return <Users size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'user':
      return <User size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'folder':
      return <Folder size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'folder-filled':
      return <Folder size={size} color={color} fill={color} strokeWidth={STROKE_WIDTH} />;
    case 'folder-plus':
      return <FolderPlus size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'file-plus':
      return <FilePlus size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'settings':
      return <Settings2 size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'search':
      return <Search size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'upload-cloud':
      return <UploadCloud size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'more-horizontal':
      return <MoreHorizontal size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'more-vertical':
      return <MoreVertical size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'star':
      return <Star size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'star-filled':
      return <Star size={size} color={color} fill={color} strokeWidth={STROKE_WIDTH} />;
    case 'heart':
      return <Heart size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'heart-filled':
      return <Heart size={size} color={color} fill={color} strokeWidth={STROKE_WIDTH} />;
    case 'chevron-right':
      return <ChevronRight size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'chevron-down':
      return <ChevronDown size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'grid':
      return <LayoutGrid size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'list':
      return <List size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'sort':
      return <ArrowUpDown size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'close':
      return <X size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'check':
      return <Check size={size} color={color} strokeWidth={STROKE_WIDTH + 0.25} />;
    case 'trash':
      return <Trash2 size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'share':
      return <Share2 size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'pencil':
      return <Pencil size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'palette':
      return <Palette size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'home':
      return <Home size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'warning':
      return <AlertTriangle size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'pdf-file':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7 3h7l4 4v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z"
            fill={PDF_PAGE_FILL}
            stroke={color}
            strokeWidth={1.25}
            strokeLinejoin="round"
          />
          <Path d="M14 3l4 4h-4V3z" fill={PDF_FOLD_FILL} />
          <Rect x={6.5} y={14} width={11} height={6} rx={1.2} fill={color} />
        </Svg>
      );
    case 'refresh':
      return <RefreshCw size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'globe':
      return <Globe size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'sun':
      return <Sun size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'moon':
      return <Moon size={size} color={color} fill={color} strokeWidth={STROKE_WIDTH} />;
    case 'monitor':
      return <Monitor size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'info':
      return <Info size={size} color={color} strokeWidth={STROKE_WIDTH} />;
    case 'log-out':
      return <LogOut size={size} color={color} strokeWidth={STROKE_WIDTH} />;
  }
}
