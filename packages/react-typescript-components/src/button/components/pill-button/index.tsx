import type { FC } from 'react'
import clsx from 'clsx'
// text
import { P1, P2 } from '../../../text/paragraph'
// constants
import {
  SIZE,
  type Size,
  STYLE,
  type Style,
  TYPE,
  type Type,
} from '../../constants'
import { THEME, type Theme } from '../../../constants/theme'
// theme
import { getFilledPillButtonTheme, getOutlinePillButtonTheme } from './theme'

type PillButtonProps = {
  'aria-controls'?: string
  text?: string
  /** Render as an anchor instead of a button, e.g. for navigation. */
  href?: string
  target?: React.HTMLAttributeAnchorTarget
  rel?: string
  leftIconComponent?: React.ReactElement
  rightIconComponent?: React.ReactElement
  size?: Size
  theme?: Theme
  type?: Type
  style?: Style
  disabled?: boolean
  loading?: boolean
  className?: string
  onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void
}
const PillButton: FC<PillButtonProps> & {
  Theme: typeof THEME
  Type: typeof TYPE
  Size: typeof SIZE
  Style: typeof STYLE
} = ({
  'aria-controls': ariaControls,
  text = '',
  href,
  target,
  rel,
  leftIconComponent = null,
  rightIconComponent = null,
  size = SIZE.s,
  theme = THEME.normal,
  type = TYPE.primary,
  style = STYLE.brand,
  disabled = false,
  loading = false,
  className = '',
  onClick,
}) => {
  const themeFunc =
    type === TYPE.primary ? getFilledPillButtonTheme : getOutlinePillButtonTheme
  const {
    color,
    bgColor,
    hoverColor,
    hoverBgColor,
    borderColor,
    svgBgColor,
    borderHoverColor,
    svgHoverBgColor,
  } = themeFunc(theme, disabled, style)

  const padding = size === SIZE.s ? 'py-[4px] px-[12px]' : 'py-[8px] px-[16px]'
  const iconSize =
    size === SIZE.s
      ? '[&_svg]:h-[18px] [&_svg]:w-[18px]'
      : '[&_svg]:h-[24px] [&_svg]:w-[24px]'

  // No hooks here on purpose: without an onClick, the `href` variant renders
  // as a plain anchor, so it works inside a server component and needs no JS.
  const TextJSX =
    size === SIZE.s ? (
      <P2 text={text} weight={P2.Weight.bold} />
    ) : (
      <P1 text={text} weight={P1.Weight.bold} />
    )

  const inactive = disabled || loading

  const handleClick = (
    e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  ) => {
    if (inactive) {
      e.preventDefault()
      return
    }
    e.stopPropagation()
    onClick?.(e)
  }

  const pillClassName = clsx(
    'w-fit flex items-center rounded-[40px] border-solid border-[1.5px]',
    borderColor,
    color,
    padding,
    inactive ? 'cursor-not-allowed' : 'cursor-pointer',
    type === TYPE.primary ? bgColor : 'bg-transparent',
    iconSize,
    svgBgColor,
    hoverColor,
    type === TYPE.primary ? hoverBgColor : 'bg-transparent',
    borderHoverColor,
    svgHoverBgColor,
    className
  )

  const contentJSX = (
    <div className="relative flex justify-center items-center">
      <div
        className={clsx('flex justify-center items-center', {
          'opacity-0': loading,
          'opacity-100': !loading,
        })}
      >
        {leftIconComponent ? (
          <div className="flex items-center mr-[4px]">{leftIconComponent}</div>
        ) : null}
        {TextJSX}
        {rightIconComponent ? (
          <div className="flex items-center ml-[4px]">{rightIconComponent}</div>
        ) : null}
      </div>
      <span
        className={clsx(
          'inline-block absolute box-border animate-spin',
          'border-2 border-solid border-gray-400 border-t-gray-600 rounded-[50%]',
          {
            'size-[18px]': size === SIZE.s,
            'size-[24px]': size === SIZE.l,
          },
          {
            'opacity-0': !loading,
            'opacity-100': loading,
          }
        )}
      />
    </div>
  )

  if (href !== undefined) {
    // An inactive link gets no href, so it is neither clickable nor focusable.
    return (
      <a
        href={inactive ? undefined : href}
        target={target}
        rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
        onClick={onClick ? handleClick : undefined}
        aria-label={text || undefined}
        aria-controls={ariaControls}
        aria-disabled={inactive || undefined}
        className={clsx(pillClassName, 'no-underline')}
      >
        {contentJSX}
      </a>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={text}
      aria-controls={ariaControls}
      className={pillClassName}
    >
      {contentJSX}
    </button>
  )
}
PillButton.Theme = THEME
PillButton.Type = TYPE
PillButton.Size = SIZE
PillButton.Style = STYLE

export default PillButton
