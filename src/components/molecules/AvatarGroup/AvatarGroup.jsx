import clsx from 'clsx';
import { Plus } from 'lucide-react';
import { useLabels } from '../../../lib/labels';

const sizeClasses = {
    sm: 'size-6 text-xs font-medium',
    md: 'size-10 text-sm font-medium',
    lg: 'size-14 text-base font-medium',
};

const borderSize = {
    sm: 'border-[1.5px]',
    md: 'border-2',
    lg: 'border-2',
};

const iconSize = {
    sm: 16,
    md: 16,
    lg: 16,
};

const URL_PATTERN = /^(https?:|data:|blob:|\/)/i;

const getInitials = (name = '') =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .map((part) => part.charAt(0))
        .join('')
        .slice(0, 2)
        .toUpperCase();

/** Accepts `{ name, imageUrl? }` objects, or (legacy) strings: a URL or a name. */
const normalizeAvatar = (avatar) => {
    if (avatar && typeof avatar === 'object') return { name: avatar.name ?? '', imageUrl: avatar.imageUrl };
    const value = String(avatar ?? '');
    return URL_PATTERN.test(value) ? { name: '', imageUrl: value } : { name: value, imageUrl: undefined };
};

/**
 * Overlapping avatar stack with an optional "+N" more button and an add button.
 * All buttons are type="button" with accessible names.
 */
const AvatarGroup = ({
    avatars = [],
    size = 'md',
    maxVisible = 5,
    showMoreButton = true,
    showAddButton = false,
    onAddClick,
    onMoreClick,
    addLabel,
    moreLabel,
    className,
}) => {
    const labels = useLabels();
    const items = avatars.map(normalizeAvatar);
    const visibleAvatars = items.slice(0, maxVisible);
    const remaining = items.length - maxVisible;
    const moreText = moreLabel ?? labels.morePeople(remaining);
    const moreClasses = clsx(
        'flex items-center justify-center font-medium text-blue-600 bg-blue-50 rounded-full border-white',
        sizeClasses[size],
        borderSize[size]
    );

    return (
        <div className={clsx('flex items-center gap-2', className)}>
            <div className="flex -space-x-2 rtl:space-x-reverse">
                {visibleAvatars.map(({ name, imageUrl }, index) =>
                    imageUrl ? (
                        <img
                            key={index}
                            className={clsx(
                                sizeClasses[size],
                                borderSize[size],
                                'border-white rounded-full dark:border-gray-800 object-cover'
                            )}
                            src={imageUrl}
                            alt={name}
                        />
                    ) : (
                        <span
                            key={index}
                            role="img"
                            aria-label={name}
                            className={clsx(
                                sizeClasses[size],
                                borderSize[size],
                                'flex items-center justify-center border-white rounded-full dark:border-gray-800 bg-blue-50 text-blue-600'
                            )}
                        >
                            <span aria-hidden="true">{getInitials(name)}</span>
                        </span>
                    )
                )}

                {showMoreButton && remaining > 0 && (
                    onMoreClick ? (
                        <button type="button" onClick={onMoreClick} aria-label={moreText} className={clsx(moreClasses, 'cursor-pointer')}>
                            <span aria-hidden="true">+{remaining}</span>
                        </button>
                    ) : (
                        <span role="img" aria-label={moreText} className={moreClasses}>
                            <span aria-hidden="true">+{remaining}</span>
                        </span>
                    )
                )}
            </div>

            {showAddButton && (
                <button
                    type="button"
                    onClick={onAddClick}
                    aria-label={addLabel ?? labels.add}
                    className={clsx(
                        'ml-2 flex items-center justify-center text-gray-700 bg-white hover:bg-gray-50',
                        sizeClasses[size],
                        'border border-dashed border-gray-300 rounded-full'
                    )}
                >
                    <Plus aria-hidden="true" size={iconSize[size]} />
                </button>
            )}
        </div>
    );
};

export default AvatarGroup;
