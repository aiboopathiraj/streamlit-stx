import { cva, type VariantProps } from "class-variance-authority"
import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Icon } from "@/lib/icons"

export const buttonVariants = cva(
  "stx-focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-field,calc(var(--radius)-2px))] text-sm font-medium transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 select-none cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-[0.985]",
        secondary:
          "bg-secondary text-secondary-foreground border border-border hover:bg-secondary/70 active:scale-[0.985]",
        destructive:
          "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 active:scale-[0.985]",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground active:scale-[0.985]",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        success: "bg-success text-success-foreground hover:bg-success/90 shadow-sm",
      },
      size: {
        sm: "h-8 px-3 text-xs rounded-[calc(var(--radius)-4px)]",
        default: "h-9 px-4 py-2",
        lg: "h-10 px-6 text-[15px]",
        icon: "size-9",
        "icon-sm": "size-8 rounded-[calc(var(--radius)-4px)]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  daisy?: boolean
  loading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, daisy, loading, disabled, children, ...props },
  ref,
) {
  if (daisy) {
    const daisyVariant =
      variant === "destructive"
        ? "btn-error"
        : variant === "secondary"
          ? "btn-secondary"
          : variant === "outline"
            ? "btn-outline"
            : variant === "ghost"
              ? "btn-ghost"
              : variant === "link"
                ? "btn-link"
                : variant === "success"
                  ? "btn-success"
                  : "btn-primary"
    return (
      <button
        ref={ref}
        className={cn(
          "btn",
          daisyVariant,
          size === "sm" ? "btn-sm" : size === "lg" ? "btn-lg" : size === "icon" ? "btn-square" : size === "icon-sm" ? "btn-sm btn-square" : "",
          className,
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? <span className="loading loading-spinner loading-xs" /> : null}
        {children}
      </button>
    )
  }
  return (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner className="size-4" /> : null}
      {children}
    </button>
  )
})

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn(
        "inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
    />
  )
}

export const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-4 tracking-wide transition-colors [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        outline: "border-border text-foreground",
        success:
          "border-transparent bg-[color-mix(in_oklab,var(--success)_18%,transparent)] text-[color-mix(in_oklab,var(--success)_75%,var(--foreground))]",
        warning:
          "border-transparent bg-[color-mix(in_oklab,var(--warning)_20%,transparent)] text-[color-mix(in_oklab,var(--warning)_65%,var(--foreground))]",
        destructive:
          "border-transparent bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] text-destructive",
        info: "border-transparent bg-[color-mix(in_oklab,var(--info)_18%,transparent)] text-[color-mix(in_oklab,var(--info)_75%,var(--foreground))]",
        muted: "border-transparent bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  icon?: string
}

export function Badge({ className, variant, icon, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </span>
  )
}

export function Card({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex flex-col gap-1.5 p-5 pb-3", className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("stx-heading text-base font-semibold leading-tight tracking-tight", className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-[13px] text-muted-foreground", className)} {...props}>
      {children}
    </p>
  )
}

export function CardContent({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 pt-2", className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-2 p-5 pt-0", className)} {...props}>
      {children}
    </div>
  )
}

export function Separator({
  className,
  orientation = "horizontal",
  label,
}: {
  className?: string
  orientation?: "horizontal" | "vertical"
  label?: ReactNode
}) {
  if (orientation === "vertical") {
    return <div role="separator" aria-orientation="vertical" className={cn("mx-1 h-5 w-px shrink-0 bg-border", className)} />
  }
  if (label) {
    return (
      <div role="separator" className={cn("flex items-center gap-3 text-xs text-muted-foreground", className)}>
        <span className="h-px flex-1 bg-border" />
        <span>{label}</span>
        <span className="h-px flex-1 bg-border" />
      </div>
    )
  }
  return <div role="separator" className={cn("h-px w-full bg-border", className)} />
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cn("kbd kbd-sm", className)}>{children}</kbd>
}

export function Field({
  label,
  helper,
  error,
  htmlFor,
  required,
  className,
  children,
  action,
}: {
  label?: ReactNode
  helper?: ReactNode
  error?: ReactNode
  htmlFor?: string
  required?: boolean
  className?: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label ? (
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={htmlFor}
            className="text-[13px] font-medium leading-none text-foreground"
          >
            {label}
            {required ? <span className="ml-0.5 text-destructive">*</span> : null}
          </label>
          {action}
        </div>
      ) : null}
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : helper ? (
        <p className="text-xs text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  )
}

export function EmptyBlock({
  icon,
  title,
  description,
}: {
  icon?: string
  title: string
  description?: string
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      {icon ? (
        <div className="mb-1 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon name={icon} className="size-5" />
        </div>
      ) : null}
      <p className="text-sm font-medium">{title}</p>
      {description ? <p className="max-w-xs text-xs text-muted-foreground">{description}</p> : null}
    </div>
  )
}
