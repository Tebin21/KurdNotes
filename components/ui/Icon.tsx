import type { ReactElement } from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import {
  Sparkles,
  Target,
  Users,
  User,
  Folder,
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
  Pen,
  Highlighter,
  Eraser,
  Lasso,
  Type,
  Shapes,
  ImagePlus,
  Undo2,
  Redo2,
  BookOpen,
  Copy,
  CopyPlus,
  ClipboardPaste,
  BringToFront,
  SendToBack,
  Group,
  Ungroup,
  Bold,
  Italic,
  Underline,
  TextAlignStart,
  TextAlignCenter,
  TextAlignEnd,
  ListOrdered,
  Square,
  RectangleHorizontal,
  Triangle,
  Diamond,
  Hexagon,
  Cloud,
  MessageSquare,
  ArrowRight,
  Circle as CircleIcon,
  FlipHorizontal2,
  FlipVertical2,
  PanelBottom,
  PanelRight,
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
  | 'log-out'
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'lasso'
  | 'text'
  | 'shapes'
  | 'image'
  | 'undo'
  | 'redo'
  | 'book-open'
  | 'copy'
  | 'duplicate'
  | 'paste'
  | 'bring-forward'
  | 'send-back'
  | 'group'
  | 'ungroup'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'align-start'
  | 'align-center'
  | 'align-end'
  | 'list-numbered'
  | 'shape-rectangle'
  | 'shape-rounded-rectangle'
  | 'shape-circle'
  | 'shape-ellipse'
  | 'shape-triangle'
  | 'shape-arrow'
  | 'shape-diamond'
  | 'shape-polygon'
  | 'shape-star'
  | 'shape-heart'
  | 'shape-cloud'
  | 'shape-speech-bubble'
  | 'flip-horizontal'
  | 'flip-vertical'
  | 'dock-bottom'
  | 'dock-side';

interface IconProps {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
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

export function Icon({ name, size = 24, color, strokeWidth = STROKE_WIDTH }: IconProps): ReactElement {
  switch (name) {
    case 'sparkle':
      return <Sparkles size={size} color={color} strokeWidth={strokeWidth} />;
    case 'target':
      return <Target size={size} color={color} strokeWidth={strokeWidth} />;
    case 'users':
      return <Users size={size} color={color} strokeWidth={strokeWidth} />;
    case 'user':
      return <User size={size} color={color} strokeWidth={strokeWidth} />;
    case 'folder':
      return <Folder size={size} color={color} strokeWidth={strokeWidth} />;
    case 'folder-filled':
      return <Folder size={size} color={color} fill={color} strokeWidth={strokeWidth} />;
    case 'folder-plus':
      /**
       * Custom redesign (dashboard toolbar): the folder silhouette is Lucide's
       * proven FolderPlus outline, but the center "+" is replaced with a
       * confident solid accent badge — the same corner-badge motif as
       * `file-plus` — so the two "create" glyphs read as one family.
       */
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={18} cy={16.75} r={4.35} fill={color} />
          <Path
            d="M18 14.85v3.8M16.1 16.75h3.8"
            stroke="#FFFFFF"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'file-plus':
      /**
       * Custom redesign (dashboard toolbar): Lucide's proven FilePlus page +
       * fold outline, with the plain center "+" swapped for a solid accent
       * corner badge — the signature "add" motif shared with `folder-plus`.
       */
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M14 2v5a1 1 0 0 0 1 1h5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Circle cx={17.25} cy={17.25} r={4.35} fill={color} />
          <Path
            d="M17.25 15.35v3.8M15.35 17.25h3.8"
            stroke="#FFFFFF"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'settings':
      /**
       * Custom redesign (dashboard toolbar): the classic gear reads as the
       * more professional "settings" glyph than a slider row. Built on
       * Lucide's rounded-tooth gear outline, with the same soft accent-fill
       * two-tone treatment as `heart` — an evenodd path so the center hole
       * stays a true cutout rather than a filled dot.
       */
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0z"
            fill={color}
            fillOpacity={0.14}
            fillRule="evenodd"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'search':
      return <Search size={size} color={color} strokeWidth={strokeWidth} />;
    case 'upload-cloud':
      return <UploadCloud size={size} color={color} strokeWidth={strokeWidth} />;
    case 'more-horizontal':
      return <MoreHorizontal size={size} color={color} strokeWidth={strokeWidth} />;
    case 'more-vertical':
      return <MoreVertical size={size} color={color} strokeWidth={strokeWidth} />;
    case 'star':
      return <Star size={size} color={color} strokeWidth={strokeWidth} />;
    case 'star-filled':
      return <Star size={size} color={color} fill={color} strokeWidth={strokeWidth} />;
    case 'heart':
      /**
       * Custom redesign (dashboard toolbar): Lucide's proven Heart silhouette,
       * given a soft accent-tinted fill under the stroke — reads as a warm,
       * glassy "favorite" glyph instead of a flat outline.
       */
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
            fill={color}
            fillOpacity={0.18}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'heart-filled':
      return <Heart size={size} color={color} fill={color} strokeWidth={strokeWidth} />;
    case 'chevron-right':
      return <ChevronRight size={size} color={color} strokeWidth={strokeWidth} />;
    case 'chevron-down':
      return <ChevronDown size={size} color={color} strokeWidth={strokeWidth} />;
    case 'grid':
      return <LayoutGrid size={size} color={color} strokeWidth={strokeWidth} />;
    case 'list':
      return <List size={size} color={color} strokeWidth={strokeWidth} />;
    case 'sort':
      return <ArrowUpDown size={size} color={color} strokeWidth={strokeWidth} />;
    case 'close':
      return <X size={size} color={color} strokeWidth={strokeWidth} />;
    case 'check':
      return <Check size={size} color={color} strokeWidth={strokeWidth + 0.25} />;
    case 'trash':
      return <Trash2 size={size} color={color} strokeWidth={strokeWidth} />;
    case 'share':
      return <Share2 size={size} color={color} strokeWidth={strokeWidth} />;
    case 'pencil':
      return <Pencil size={size} color={color} strokeWidth={strokeWidth} />;
    case 'palette':
      return <Palette size={size} color={color} strokeWidth={strokeWidth} />;
    case 'home':
      return <Home size={size} color={color} strokeWidth={strokeWidth} />;
    case 'warning':
      return <AlertTriangle size={size} color={color} strokeWidth={strokeWidth} />;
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
      return <RefreshCw size={size} color={color} strokeWidth={strokeWidth} />;
    case 'globe':
      return <Globe size={size} color={color} strokeWidth={strokeWidth} />;
    case 'sun':
      return <Sun size={size} color={color} strokeWidth={strokeWidth} />;
    case 'moon':
      return <Moon size={size} color={color} fill={color} strokeWidth={strokeWidth} />;
    case 'monitor':
      return <Monitor size={size} color={color} strokeWidth={strokeWidth} />;
    case 'info':
      return <Info size={size} color={color} strokeWidth={strokeWidth} />;
    case 'log-out':
      return <LogOut size={size} color={color} strokeWidth={strokeWidth} />;
    case 'pen':
      return <Pen size={size} color={color} strokeWidth={strokeWidth} />;
    case 'highlighter':
      return <Highlighter size={size} color={color} strokeWidth={strokeWidth} />;
    case 'eraser':
      return <Eraser size={size} color={color} strokeWidth={strokeWidth} />;
    case 'lasso':
      return <Lasso size={size} color={color} strokeWidth={strokeWidth} />;
    case 'text':
      return <Type size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shapes':
      return <Shapes size={size} color={color} strokeWidth={strokeWidth} />;
    case 'image':
      return <ImagePlus size={size} color={color} strokeWidth={strokeWidth} />;
    case 'undo':
      return <Undo2 size={size} color={color} strokeWidth={strokeWidth} />;
    case 'redo':
      return <Redo2 size={size} color={color} strokeWidth={strokeWidth} />;
    case 'book-open':
      return <BookOpen size={size} color={color} strokeWidth={strokeWidth} />;
    case 'copy':
      return <Copy size={size} color={color} strokeWidth={strokeWidth} />;
    case 'duplicate':
      return <CopyPlus size={size} color={color} strokeWidth={strokeWidth} />;
    case 'paste':
      return <ClipboardPaste size={size} color={color} strokeWidth={strokeWidth} />;
    case 'bring-forward':
      return <BringToFront size={size} color={color} strokeWidth={strokeWidth} />;
    case 'send-back':
      return <SendToBack size={size} color={color} strokeWidth={strokeWidth} />;
    case 'group':
      return <Group size={size} color={color} strokeWidth={strokeWidth} />;
    case 'ungroup':
      return <Ungroup size={size} color={color} strokeWidth={strokeWidth} />;
    case 'bold':
      return <Bold size={size} color={color} strokeWidth={strokeWidth} />;
    case 'italic':
      return <Italic size={size} color={color} strokeWidth={strokeWidth} />;
    case 'underline':
      return <Underline size={size} color={color} strokeWidth={strokeWidth} />;
    case 'align-start':
      return <TextAlignStart size={size} color={color} strokeWidth={strokeWidth} />;
    case 'align-center':
      return <TextAlignCenter size={size} color={color} strokeWidth={strokeWidth} />;
    case 'align-end':
      return <TextAlignEnd size={size} color={color} strokeWidth={strokeWidth} />;
    case 'list-numbered':
      return <ListOrdered size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-rectangle':
      return <RectangleHorizontal size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-rounded-rectangle':
      return <Square size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-circle':
      return <CircleIcon size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-ellipse':
      return <CircleIcon size={size} color={color} strokeWidth={strokeWidth} style={{ transform: [{ scaleX: 1.3 }] }} />;
    case 'shape-triangle':
      return <Triangle size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-arrow':
      return <ArrowRight size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-diamond':
      return <Diamond size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-polygon':
      return <Hexagon size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-star':
      return <Star size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-heart':
      return <Heart size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-cloud':
      return <Cloud size={size} color={color} strokeWidth={strokeWidth} />;
    case 'shape-speech-bubble':
      return <MessageSquare size={size} color={color} strokeWidth={strokeWidth} />;
    case 'flip-horizontal':
      return <FlipHorizontal2 size={size} color={color} strokeWidth={strokeWidth} />;
    case 'flip-vertical':
      return <FlipVertical2 size={size} color={color} strokeWidth={strokeWidth} />;
    case 'dock-bottom':
      return <PanelBottom size={size} color={color} strokeWidth={strokeWidth} />;
    case 'dock-side':
      return <PanelRight size={size} color={color} strokeWidth={strokeWidth} />;
  }
}
