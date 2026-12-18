// Type declarations for react-atomic-design-system.
// Hand-maintained from the component sources and the README prop tables.
// Keep in sync when a component's props change. Contains no `any`.

import type {
  ButtonHTMLAttributes,
  ChangeEvent,
  ComponentType,
  ForwardRefExoticComponent,
  HTMLAttributes,
  InputHTMLAttributes,
  JSX,
  LabelHTMLAttributes,
  MouseEvent,
  ReactNode,
  RefAttributes,
} from 'react';
import type { ColumnDef, PaginationState, SortingState } from '@tanstack/react-table';
import type { Locale } from 'date-fns';

type Size3 = 'sm' | 'md' | 'lg';
type ColorVariant3 = 'primary' | 'secondary' | 'tertiary';
type InputVariant = 'default' | 'primary' | 'secondary' | 'destructive';
type InputSize = 'sm' | 'default' | 'lg';
type Side = 'left' | 'right';
type BadgeVariant =
  | 'primary' | 'success' | 'warning' | 'error' | 'gray' | 'blueGray'
  | 'sky' | 'blue' | 'indigo' | 'pink' | 'rose' | 'orange';

/* ------------------------------------------------------------------ */
/* Labels (i18n)                                                       */
/* ------------------------------------------------------------------ */

export interface PresetLabels {
  today: string;
  yesterday: string;
  thisWeek: string;
  lastWeek: string;
  last7Days: string;
  thisMonth: string;
  lastMonth: string;
  thisYear: string;
  lastYear: string;
}

/** Every built-in UI string. Pass translated values via <LabelsProvider>. */
export interface Labels {
  pagination: string;
  previous: string;
  next: string;
  goToPage: (page: number) => string;
  pageInfo: (page: number, total: number) => string;
  morePages: string;
  rowsPerPage: string;
  actions: string;
  rowActions: string;
  selectAllRows: string;
  selectRow: string;
  noResults: string;
  loading: string;
  filterBy: (columns: string[]) => string;
  filters: string;
  filterRecords: string;
  search: string;
  reset: string;
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  status: string;
  statusPlaceholder: string;
  date: string;
  searchPlaceholder: string;
  selectPlaceholder: string;
  messagePlaceholder: string;
  send: string;
  attach: string;
  emoji: string;
  selectDate: string;
  datePlaceholder: string;
  month: string;
  year: string;
  presets: PresetLabels;
  navigation: string;
  themeToggle: string;
  notifications: string;
  userMenu: string;
  close: string;
  tabs: string;
  progress: string;
  messages: string;
  participants: string;
  you: string;
}

export type LabelOverrides = Partial<Omit<Labels, 'presets'>> & { presets?: Partial<PresetLabels> };

export declare const DEFAULT_LABELS: Labels;
export declare function LabelsProvider(props: { labels?: LabelOverrides; children?: ReactNode }): JSX.Element;
export declare function useLabels(): Labels;

/* ------------------------------------------------------------------ */
/* Atoms                                                               */
/* ------------------------------------------------------------------ */

export interface AvatarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '';
  imageUrl?: string;
  state?: 'default' | 'hover' | 'focused';
  type?: 'image' | 'initials' | 'icon';
  userName?: string;
  placeholderIcon?: ReactNode;
  companyIcon?: ReactNode;
  companyImageUrl?: string;
  /** Alt text of the avatar image. Defaults to `userName`; pass `""` for decorative avatars. */
  alt?: string;
  /** Alt text of the company image. Defaults to `""` (decorative). */
  companyAlt?: string;
  showNotification?: boolean;
  notificationColor?: string;
  showCompanyIcon?: boolean;
}
export declare function Avatar(props: AvatarProps): JSX.Element;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  variant?: BadgeVariant;
  size?: Size3;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  dotLeft?: boolean;
  dotRight?: boolean;
  className?: string;
  image?: string;
  closable?: boolean;
}
export declare function Badge(props: BadgeProps): JSX.Element | null;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'primaryRed' | 'secondaryRed' | 'outlineRed' | 'ghostRed';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
  disabled?: boolean;
}
export declare function Button(props: ButtonProps): JSX.Element;

export interface ButtonGroupItem {
  label?: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}
export interface ButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  buttons?: ButtonGroupItem[];
  activeIndex?: number;
  variant?: ColorVariant3;
  size?: Size3;
  className?: string;
  onClick?: (index: number) => void;
}
export declare function ButtonGroup(props: ButtonGroupProps): JSX.Element;

export interface DatePickerProps {
  date?: Date;
  onDateChange: (date: Date) => void;
  /** Visible label above the field. */
  label?: ReactNode;
  /** Defaults to `labels.datePlaceholder`. */
  placeholder?: string;
  /** Accessible name of the calendar button. Defaults to `labels.selectDate`. */
  calendarButtonLabel?: string;
  /** BCP 47 locale used to display the chosen date. Default `"en-US"`. */
  locale?: string;
  id?: string;
}
export declare function DatePicker(props: DatePickerProps): JSX.Element;

export interface DateRange {
  from: Date;
  to: Date;
}
export interface CalendarDatePickerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect'> {
  id?: string;
  className?: string;
  date?: DateRange;
  closeOnSelect?: boolean;
  numberOfMonths?: 1 | 2;
  yearsRange?: number;
  onDateSelect: (range: DateRange) => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  /** date-fns locale: translates month names and the formatted range. */
  locale?: Locale;
  /** Overrides for preset / month / year labels. */
  labels?: LabelOverrides;
}
export declare const CalendarDatePicker: ForwardRefExoticComponent<CalendarDatePickerProps & RefAttributes<HTMLButtonElement>>;

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  type?: string;
  as?: 'input' | 'textarea';
  size?: InputSize;
  variant?: InputVariant;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  error?: string;
  fixedLeftText?: string;
  fixedRightText?: string;
  helperText?: string;
  className?: string;
}
export declare function Input(props: InputProps): JSX.Element;

export interface OTPInputProps {
  value?: string;
  onChange: (value: string) => void;
  length?: number;
  size?: Size3;
  label?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  name?: string;
}
export declare function OTPInput(props: OTPInputProps): JSX.Element;

export interface CircularProgressBarProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  percentage?: number;
  label?: string;
  variant?: string;
  bgColor?: string;
  className?: string;
}
export declare function CircularProgressBar(props: CircularProgressBarProps): JSX.Element;
export declare function SemiCircularProgressBar(props: CircularProgressBarProps): JSX.Element;

export interface ProgressBarProps {
  progress?: number;
  variant?: string;
  showPercentage?: 'none' | 'inline-right' | 'tooltip-top' | 'tooltip-bottom' | 'below-right';
  className?: string;
}
export declare function ProgressBar(props: ProgressBarProps): JSX.Element;

export interface TextareaProps {
  label?: string;
  name?: string;
  placeholder?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  variant?: 'primary' | 'danger';
  disabled?: boolean;
  error?: string;
  helperText?: string;
  rows?: number;
  className?: string;
}
export declare function Textarea(props: TextareaProps): JSX.Element;

/* ------------------------------------------------------------------ */
/* Molecules                                                           */
/* ------------------------------------------------------------------ */

export interface AvatarGroupProps {
  /** Image URLs, or names (rendered as initials). */
  avatars?: string[];
  size?: Size3;
  maxVisible?: number;
  showMoreButton?: boolean;
  showAddButton?: boolean;
  onAddClick?: (event: MouseEvent<HTMLButtonElement>) => void;
}
export declare function AvatarGroup(props: AvatarGroupProps): JSX.Element;

export interface AvatarWithInfoProps extends Omit<AvatarProps, 'size'> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  userName?: string;
  email?: string;
}
export declare function AvatarWithInfo(props: AvatarWithInfoProps): JSX.Element;

export interface BadgeGroupProps {
  label?: ReactNode;
  icon?: ReactNode;
  iconPosition?: Side;
  variant?: BadgeVariant;
  size?: Size3;
  showButton?: boolean;
  buttonPosition?: Side;
  buttonLabel?: ReactNode;
  buttonIcon?: ReactNode;
  buttonIconPosition?: Side;
}
export declare function BadgeGroup(props: BadgeGroupProps): JSX.Element;

export interface ChatAttachment {
  url: string;
  name: string;
  size?: string;
}
export interface ChatMessageItem {
  id: string | number;
  name: string;
  message?: ReactNode;
  time?: string;
  dateString?: string;
  avatar?: string;
  attachment?: ChatAttachment;
}
export interface ChatParticipant {
  name: string;
  email?: string;
  imageUrl?: string;
}
export interface ChatMessageProps extends HTMLAttributes<HTMLDivElement> {
  /** Name of the current user; messages with this `name` render as "own" messages. */
  currentUser?: string;
  messages?: ChatMessageItem[];
  onSend?: (message: string) => void;
  chatTitle?: ReactNode;
  chatSubtitle?: ReactNode;
  participants?: ChatParticipant[];
  showTabs?: boolean;
  onAttach?: () => void;
  onEmoji?: () => void;
  className?: string;
  labels?: LabelOverrides;
}
export declare function ChatMessage(props: ChatMessageProps): JSX.Element;

export interface CheckBoxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  type?: 'checkbox' | 'radio';
  label?: ReactNode;
  description?: ReactNode;
  indeterminate?: boolean;
  size?: 'sm' | 'md';
  variant?: ColorVariant3;
  className?: string;
}
export declare const CheckBox: ForwardRefExoticComponent<CheckBoxProps & RefAttributes<HTMLInputElement>>;

export interface CheckBoxGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  id?: string;
  type?: 'checkbox' | 'radio';
  label?: ReactNode;
  name?: string;
  helperLabel?: ReactNode;
  description?: ReactNode;
  iconholder?: ReactNode;
  image?: string;
  checkboxPosition?: Side;
  mediaPosition?: Side;
  checked?: boolean;
  indeterminate?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'secondary';
  squareCheckbox?: boolean;
  className?: string;
}
export declare function CheckBoxGroup(props: CheckBoxGroupProps): JSX.Element;

export interface CardCheckboxWithHeaderProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'onChange' | 'title'> {
  id?: string;
  name?: string;
  title?: ReactNode;
  label?: ReactNode;
  description?: ReactNode;
  helperLabel?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  badgeProps?: BadgeProps;
  checked?: boolean;
  indeterminate?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  shape?: string;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'secondary';
  className?: string;
}
export declare function CardCheckboxWithHeader(props: CardCheckboxWithHeaderProps): JSX.Element;

export interface PaymentCheckBoxCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'title'> {
  id?: string;
  name?: string;
  checked?: boolean;
  indeterminate?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
  variant?: 'primary';
  squareCheckbox?: boolean;
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  helperText?: ReactNode;
  /** Inline button text; the button is hidden when omitted. */
  buttonLabel?: ReactNode;
  onButtonClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}
export declare function PaymentCheckBoxCard(props: PaymentCheckBoxCardProps): JSX.Element;

export interface SelectItemData {
  name: string;
  tag?: string;
  disabled?: boolean;
  url?: string;
  statusColor?: string;
}

export interface ComboboxDropdownProps {
  label?: ReactNode;
  /** Defaults to `labels.selectPlaceholder`. */
  placeholder?: string;
  /** Defaults to `labels.searchPlaceholder`. */
  searchPlaceholder?: string;
  /** Defaults to `labels.noResults`. */
  noResultsText?: ReactNode;
  leftIcon?: ReactNode;
  showSecondaryText?: boolean;
  showRightAvatar?: boolean;
  items?: SelectItemData[];
  inputClassName?: string;
  variant?: 'simple' | 'avatar' | 'userIcon' | 'statusIndicator';
  hoverClass?: string;
  focusClass?: string;
  disabledClass?: string;
  disabled?: boolean;
  showTag?: boolean;
  defaultSelected?: SelectItemData | null;
  searchable?: boolean;
}
export declare function ComboboxDropdown(props: ComboboxDropdownProps): JSX.Element;

export interface DropdownMenuItemData {
  label: ReactNode;
  icon?: ReactNode;
  checked?: boolean;
  count?: number;
  shortcut?: string;
  disabled?: boolean;
}
export interface DropdownsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  items?: DropdownMenuItemData[];
  withDivider?: boolean;
  withIcons?: boolean;
  withCheckbox?: boolean;
  withHeader?: ReactNode;
  withShortcuts?: boolean;
  withCount?: boolean;
  onSelect?: (item: DropdownMenuItemData) => void;
  className?: string;
}
export declare function Dropdowns(props: DropdownsProps): JSX.Element;

export interface DropdownSelectProps {
  label?: ReactNode;
  items?: SelectItemData[];
  variant?: InputVariant;
  type?: 'avatar' | 'userIcon' | 'statusIndicator' | '';
  onChange?: (item: SelectItemData | null) => void;
  /** Defaults to `labels.selectPlaceholder`. */
  placeholder?: string;
  /** Defaults to `labels.searchPlaceholder`. */
  searchPlaceholder?: string;
  /** Defaults to `labels.noResults`. */
  noResultsText?: ReactNode;
  placeholderIcon?: ReactNode;
  showPlaceholderIcon?: boolean;
  defaultSelected?: SelectItemData | null;
  disabled?: boolean;
  disabledClass?: string;
  className?: string;
  showTag?: boolean;
  searchable?: boolean;
}
export declare function DropdownSelect(props: DropdownSelectProps): JSX.Element;

export interface InputWithDropDownProps {
  label?: ReactNode;
  name: string;
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  dropdown?: { name?: string; defaultValue?: string; options: string[] };
  error?: string;
  helperText?: string;
  className?: string;
  disabled?: boolean;
  size?: InputSize;
  variant?: InputVariant;
}
export declare function InputWithDropDown(props: InputWithDropDownProps): JSX.Element;

export interface ModalAction {
  label?: ReactNode;
  onClick?: () => void;
}
/** Accessible dialog (Radix): role="dialog", aria-modal, focus trap, Escape to close. */
export interface ModalProps {
  isOpen: boolean;
  /** Called on Escape, overlay click (if enabled) and as the secondary action fallback. */
  onClose?: () => void;
  /** Required for an accessible name (rendered as the dialog title). */
  title: ReactNode;
  description?: ReactNode;
  textAlign?: 'center' | 'left';
  variant?: 'primary' | 'warning' | 'danger';
  iconPosition?: 'center' | 'left';
  layout?: 'default' | 'inline';
  icon?: ReactNode;
  showCheckbox?: boolean;
  checkboxLabel?: ReactNode;
  onCheckboxChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  primaryAction?: ModalAction;
  secondaryAction?: ModalAction;
  /** Default true. */
  closeOnEscape?: boolean;
  /** Default false. */
  closeOnOverlayClick?: boolean;
  className?: string;
}
export declare function Modal(props: ModalProps): JSX.Element;

export interface NavbarUser {
  name: string;
  email?: string;
  imageUrl?: string;
}
export type NavbarLabels = Partial<Pick<Labels, 'navigation' | 'themeToggle' | 'notifications' | 'userMenu'>>;
/**
 * Navbar never touches the DOM for theming: pass `theme` and handle
 * `onThemeToggle` with your own theming method.
 */
export interface NavbarProps {
  className?: string;
  theme?: 'light' | 'dark';
  /** Called with the requested theme. The toggle is hidden when omitted. */
  onThemeToggle?: (nextTheme: 'light' | 'dark') => void;
  user?: NavbarUser;
  menuItems?: DropdownMenuItemData[];
  onMenuSelect?: (item: DropdownMenuItemData) => void;
  showNotifications?: boolean;
  showNotificationDot?: boolean;
  onNotificationsClick?: () => void;
  labels?: NavbarLabels;
}
export declare function Navbar(props: NavbarProps): JSX.Element;

export interface PaginationProps {
  totalPages?: number;
  currentPage?: number;
  onPageChange: (page: number) => void;
  color?: 'primary';
  arrowStyle?: 'ghost' | 'outline' | 'arrows-only';
  shape?: 'square' | 'circle';
  /** Defaults to `labels.previous`. */
  prevLabel?: string;
  /** Defaults to `labels.next`. */
  nextLabel?: string;
  /** Accessible name of the <nav>. Defaults to `labels.pagination`. */
  ariaLabel?: string;
  className?: string;
}
export declare function Pagination(props: PaginationProps): JSX.Element;

export interface PaginationGroupProps extends HTMLAttributes<HTMLElement> {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  alignment?: 'left' | 'center' | 'right';
  buttonStyle?: 'text' | 'arrow' | 'text+arrow';
  color?: ColorVariant3;
  prevLabel?: string;
  nextLabel?: string;
  ariaLabel?: string;
  className?: string;
}
export declare function PaginationGroup(props: PaginationGroupProps): JSX.Element;

export interface PaginationInfoBarProps extends HTMLAttributes<HTMLElement> {
  totalPages?: number;
  currentPage?: number;
  onPageChange: (page: number) => void;
  variant?: 'ghost' | 'outline' | 'arrows-only';
  layout?: 'top' | 'center' | 'split' | 'mobile';
  prevLabel?: string;
  nextLabel?: string;
  /** Builds the "Page X of Y" text. Defaults to `labels.pageInfo`. */
  pageInfoLabel?: (page: number, total: number) => string;
  ariaLabel?: string;
  className?: string;
}
export declare function PaginationInfoBar(props: PaginationInfoBarProps): JSX.Element;

export interface SocialMediaButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  label?: string;
  variant?: 'google' | 'facebook' | 'apple' | 'twitter' | 'figma' | 'dribble';
  showLabel?: boolean;
  className?: string;
}
export declare function SocialMediaButton(props: SocialMediaButtonProps): JSX.Element;

export interface StepperStep {
  id: number;
  label: ReactNode;
  description?: ReactNode;
  href?: string;
  status?: 'done' | 'active' | 'inactive';
}
export interface StepperProps {
  steps: StepperStep[];
  /** Defaults to `labels.progress`. */
  ariaLabel?: string;
}
export declare function Stepper(props: StepperProps): JSX.Element;

export interface TabItem {
  /** Unique value reported by `onChange`; also the visible text unless `label` is set. */
  name: string;
  /** Visible text (e.g. translated); defaults to `name`. */
  label?: ReactNode;
  current?: boolean;
  disabled?: boolean;
  badge?: ReactNode;
  badgeProps?: BadgeProps;
  /** DOM id of the tab button (otherwise generated). */
  id?: string;
  /** DOM id of the controlled TabPanel (sets aria-controls). */
  panelId?: string;
}
/** WAI-ARIA tabs: role="tablist"/"tab", aria-selected, roving tabindex, arrow keys. */
export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  tabs: TabItem[];
  onChange?: (name: string) => void;
  variant?: 'outline' | 'filled';
  size?: 'sm' | 'md';
  color?: 'primary' | 'secondary';
  className?: string;
  badgeComponent?: ComponentType<BadgeProps>;
  /** Accessible name of the tab list (or use ariaLabelledBy). */
  ariaLabel?: string;
  ariaLabelledBy?: string;
  /** Base id used to build tab ids (see getTabId). */
  id?: string;
}
export declare function Tabs(props: TabsProps): JSX.Element;

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  id: string;
  /** Id of the controlling tab. */
  tabId: string;
  hidden?: boolean;
}
export declare function TabPanel(props: TabPanelProps): JSX.Element;
export declare function getTabId(baseId: string, name: string): string;

export type ToastType = 'primary' | 'success' | 'warning' | 'error';
export interface ToastProps {
  type?: ToastType;
  title?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Shows / hides the toast. Default true. */
  open?: boolean;
  /** Auto-dismiss delay in ms (calls onClose); pauses on hover / focus. null = never. */
  duration?: number | null;
  onClose?: () => void;
  /** Accessible name of the close button. */
  closeLabel?: string;
  showClose?: boolean;
  className?: string;
}
export declare function Toast(props: ToastProps): JSX.Element | null;

export interface ToastOptions extends Omit<ToastProps, 'open'> {
  id?: string;
}
export interface ToastProviderProps {
  children?: ReactNode;
  /** Default auto-dismiss delay in ms. Default 5000. */
  duration?: number | null;
  /** Maximum toasts visible at once. Default 3. */
  maxToasts?: number;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  closeLabel?: string;
  /** Accessible name of the toast region. */
  regionLabel?: string;
  className?: string;
}
export declare function ToastProvider(props: ToastProviderProps): JSX.Element;
export interface ToastApi {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  /** Dismisses one toast, or all when no id is given. */
  dismiss: (id?: string) => void;
  toasts: ToastOptions[];
}
export declare function useToast(): ToastApi;

export interface ToggleProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: ReactNode;
  description?: ReactNode;
  color?: 'primary';
  size?: Size3;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
}
export declare function Toggle(props: ToggleProps): JSX.Element;

/** Accessible tooltip: role="tooltip", aria-describedby, opens on hover and focus, Escape closes. */
export interface TooltipProps {
  label: ReactNode;
  description?: ReactNode;
  arrow?: 'top-center' | 'bottom-center' | 'bottom-left' | 'bottom-right' | 'right' | 'left' | 'none' | 'auto';
  variant?: ColorVariant3;
  alwaysVisible?: boolean;
  className?: string;
  /** Id of the tooltip element (otherwise generated). */
  id?: string;
  /** The trigger. Should be focusable (e.g. a <button>). */
  children: ReactNode;
}
export declare function Tooltip(props: TooltipProps): JSX.Element;

/* ------------------------------------------------------------------ */
/* Data tables                                                         */
/* ------------------------------------------------------------------ */

export type RowId = string | number;

export interface DataTableColumn<T> {
  accessor: Extract<keyof T, string> | string;
  header: ReactNode;
  render?: (item: T) => ReactNode;
}
export interface DataTableAction {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
}
export interface DataTableActionColumn<T> {
  header?: ReactNode;
  variant?: 'icon' | 'ghost' | 'menu';
  /** Accessible name of the "⋮" menu button. Defaults to `labels.rowActions`. */
  menuLabel?: string;
  getActions: (item: T) => DataTableAction[];
}
/**
 * Client mode (default) paginates `items` in the browser — small data sets only.
 * Server mode (`serverSide`): `items` is the current page, `totalItems` the total,
 * and `onPageChange` asks you to fetch the next page.
 */
export interface DataTableProps<T extends object = Record<string, unknown>> {
  items?: T[];
  columns?: DataTableColumn<T>[];
  selectable?: boolean;
  pageSize?: number;
  title?: ReactNode;
  description?: ReactNode;
  actionColumn?: DataTableActionColumn<T> | null;
  striped?: boolean;
  serverSide?: boolean;
  totalItems?: number;
  /** Controlled 1-based page. */
  page?: number;
  onPageChange?: (page: number) => void;
  loading?: boolean;
  emptyMessage?: ReactNode;
  getRowId?: (item: T, index: number) => RowId;
  /** Controlled selection (row ids). */
  selectedRowIds?: RowId[];
  onSelectionChange?: (ids: RowId[]) => void;
  labels?: LabelOverrides;
}
export declare function DataTable<T extends object = Record<string, unknown>>(props: DataTableProps<T>): JSX.Element;

export interface FilterPanelValues {
  name?: string;
  email?: string;
  status?: string;
}
/**
 * Client mode (default) filters / sorts / paginates `data` in the browser — small sets only.
 * Server mode (`serverSide` or the `manual*` flags): `data` is the current page and
 * `rowCount` the total; changes are reported through the on*Change callbacks.
 */
export interface DataTableGridProps<T extends object = Record<string, unknown>> {
  title?: ReactNode;
  description?: ReactNode;
  columns: ColumnDef<T, unknown>[];
  data: T[];
  filterColumnKey?: string[];
  showFilterInput?: boolean;
  showFilteration?: boolean;
  stripedRows?: boolean;
  enableRowPinning?: boolean;
  leftpinnedColumnCount?: number;
  rightPinnedColumnCount?: number;
  topPinnedRowCount?: number;
  bottomPinnedRowCount?: number;
  serverSide?: boolean;
  manualPagination?: boolean;
  manualFiltering?: boolean;
  manualSorting?: boolean;
  /** Total rows on the server (server-side pagination). */
  rowCount?: number;
  /** Initial page size. Default 10. */
  pageSize?: number;
  pageSizeOptions?: number[];
  onPaginationChange?: (pagination: PaginationState) => void;
  onGlobalFilterChange?: (value: string) => void;
  onSortingChange?: (sorting: SortingState) => void;
  /** When set, the filter panel's values are sent here instead of filtering locally. */
  onFilterPanelSearch?: (filters: FilterPanelValues) => void;
  loading?: boolean;
  emptyMessage?: ReactNode;
  getRowId?: (row: T) => string;
  labels?: LabelOverrides;
}
export declare function DataTableGrid<T extends object = Record<string, unknown>>(props: DataTableGridProps<T>): JSX.Element;
