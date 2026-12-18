import clsx from 'clsx';

const sizeMap = {
  xs: 'size-6',
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-12',
  xl: 'size-14',
  '2xl': 'size-16',
};

const dotPositionMap = {
  xs: 'bottom-0 right-0 size-2',
  sm: 'bottom-0 right-0 size-2.5',
  md: 'bottom-0 right-0 size-3',
  lg: 'bottom-0 right-0 size-3.5',
  xl: 'bottom-0 right-0 size-4',
  '2xl': 'bottom-0 right-0 size-4.5',
};

const companyIconMap = {
  xs: 'bottom-0 right-0 size-2',
  sm: 'bottom-0 right-0 size-2.5',
  md: 'bottom-0 right-0 size-3',
  lg: 'bottom-0 right-0 size-3.5',
  xl: 'bottom-0 right-0 size-4',
  '2xl': 'bottom-0 right-0 size-4.5',
};

const stateRing = {
  default: '',
  hover: 'hover:ring-2 hover:ring-blue-400',
  focused: 'focus:ring-2 focus:ring-blue-500 focus:outline-none',
};

const getInitials = (name) => {
  return name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase();
};

const Avatar = ({
  size = '',
  imageUrl = '',
  state = 'default',
  type = 'image', // 'image' | 'initials' | 'icon'
  userName = '',
  placeholderIcon = null,
  companyIcon = null,
  companyImageUrl = '',
  alt,
  companyAlt = '',
  showNotification = false,
  notificationColor = 'bg-green-500',

  showCompanyIcon = false,
  className,
  ...rest
}) => {
  const sizeClass = sizeMap[size] || 'size-4';
  const dotClass = dotPositionMap[size];
  const companyClass = companyIconMap[size] || companyIconMap['md'];
  const initials = userName ? getInitials(userName) : '';

  return (
    <span className={clsx('relative inline-block shrink-0', sizeClass, className)} {...rest}>
      {/* Avatar Content */}
      <span
        role={imageUrl ? undefined : 'img'}
        aria-label={imageUrl ? undefined : (alt ?? userName) || undefined}
        aria-hidden={!imageUrl && !(alt ?? userName) ? true : undefined}
        className={clsx(
          'block rounded-full overflow-hidden w-full h-full transition-all duration-200',
          stateRing[state]
        )}
      >
        {imageUrl ? (
          <img src={imageUrl} alt={alt ?? userName} className="object-cover w-full h-full" />
        ) : type === 'initials' && initials ? (
          <span aria-hidden="true" className="flex items-center justify-center w-full h-full bg-blue-50 text-blue-600 font-semibold text-sm uppercase">
            {initials}
          </span>
        ) : type === 'icon' && placeholderIcon ? (
          <span aria-hidden="true" className="flex items-center justify-center w-full h-full bg-blue-50 text-blue-600 text-2xl">
            {placeholderIcon}
          </span>
        ) : (
          <span aria-hidden="true" className="flex items-center justify-center w-full h-full bg-gray-100 text-gray-400 text-xl">
            ?
          </span>
        )}
      </span>

      {/* Notification Dot */}
      {showNotification && (
        <span
          aria-hidden="true"
          className={clsx(
            'absolute rounded-full border-2 border-white',
            notificationColor,
            dotClass
          )}
        />
      )}

      {/* Company Icon/Image */}
      {showCompanyIcon && (companyIcon || companyImageUrl) && (
        <span
          className={clsx(
            'absolute bg-white rounded-full shadow-sm flex items-center justify-center overflow-hidden',
            companyClass
          )}
        >
          {companyImageUrl ? (
            <img
              src={companyImageUrl}
              alt={companyAlt}
              className="object-cover w-full h-full rounded-full"
            />
          ) : (
            companyIcon
          )}
        </span>
      )}
    </span>
  );
};

export default Avatar;
