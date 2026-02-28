import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                default: "bg-[#2E7D32] text-white hover:bg-[#1b5e20] shadow-md",
                destructive: "bg-red-500 text-white hover:bg-red-600",
                outline: "border-2 border-[#2E7D32] bg-transparent text-[#2E7D32] hover:bg-[#2E7D32]/10",
                secondary: "bg-[#FF8F00] text-white hover:bg-[#f57c00] shadow-sm",
                ghost: "hover:bg-[#2E7D32]/10 hover:text-[#2E7D32]",
                link: "text-[#2E7D32] underline-offset-4 hover:underline",
            },
            size: {
                default: "h-12 px-8 py-3 w-full sm:w-auto text-lg",
                sm: "h-9 rounded-md px-3 text-sm",
                lg: "h-14 rounded-md px-10 text-xl",
                icon: "h-12 w-12",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"
        return (
            <Comp
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button, buttonVariants }
