import { useEffect, useId, useRef, useState } from 'react';
import { Bell, ChevronDown, Sun, Moon } from 'lucide-react';
import AvatarWithInfo from '../AvatarWithInfo/AvatarWithInfo';
import Dropdowns from '../Dropdown/Dropdown';
import Avatar from '../../atoms/Avatar/Avatar';
import { useLabels } from '../../../lib/labels';

/**
 * Top navigation bar.
 *
 * Theming is fully controlled by the host app: Navbar never reads or writes
 * the DOM (no document.body / documentElement class toggling). Pass the
 * current `theme` and an `onThemeToggle` handler wired to your own theming
 * method; the toggle button only renders when `onThemeToggle` is provided.
 *
 * All text (aria labels) comes from the `labels` prop so it can be translated.
 */
const Navbar = ({
  className = '',
  theme = 'light',
  onThemeToggle,
  user,
  menuItems = [],
  onMenuSelect,
  showNotificationDot = false,
  onNotificationsClick,
  showNotifications = true,
  labels: labelOverrides = {},
}) => {
  const labels = { ...useLabels(), ...labelOverrides };
  const [open, setOpen] = useState(false);
  const dropdownWrapperRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeMenu = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  };
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (dropdownWrapperRef.current && !dropdownWrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') closeMenu();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const isDark = theme === 'dark';

  return (
    <nav
      aria-label={labels.navigation}
      className={`${className} border-gray-200 dark:bg-gray-900 grid items-center p-4 w-full`}
    >
      <div className="flex items-center space-x-4 justify-self-end">
        {onThemeToggle && (
          <button
            type="button"
            onClick={() => onThemeToggle(isDark ? 'light' : 'dark')}
            aria-label={labels.themeToggle}
            aria-pressed={isDark}
            className="cursor-pointer text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
          >
            {isDark ? <Moon aria-hidden="true" className="size-5" /> : <Sun aria-hidden="true" className="size-5" />}
          </button>
        )}

        {showNotifications && (
          <button
            type="button"
            onClick={onNotificationsClick}
            aria-label={labels.notifications}
            className="relative text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
          >
            <Bell aria-hidden="true" className="size-5" />
            {showNotificationDot && (
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 block size-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-900"
              />
            )}
          </button>
        )}

        {user && (
          <div ref={dropdownWrapperRef} className="relative">
            <button
              ref={menuButtonRef}
              type="button"
              className="flex items-center space-x-2 cursor-pointer"
              aria-label={labels.userMenu}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={open ? menuId : undefined}
              onClick={() => setOpen((o) => !o)}
            >
              <Avatar size="md" imageUrl={user.imageUrl} userName={user.name} type={user.imageUrl ? 'image' : 'initials'} alt="" />
              <ChevronDown aria-hidden="true" className="size-4 text-gray-600 dark:text-gray-300" />
            </button>

            {open && menuItems.length > 0 && (
              <div id={menuId} className="absolute right-0 top-full">
                <Dropdowns
                  autoFocus
                  ariaLabel={labels.userMenu}
                  onClose={() => closeMenu()}
                  withHeader={
                    <AvatarWithInfo
                      size="sm"
                      type="notification"
                      imageUrl={user.imageUrl}
                      userName={user.name}
                      email={user.email}
                    />
                  }
                  items={menuItems}
                  withDivider
                  withIcons
                  withShortcuts
                  onSelect={(item) => {
                    onMenuSelect?.(item);
                    closeMenu();
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
