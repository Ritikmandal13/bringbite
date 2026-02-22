import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';

interface ButtonProps extends HTMLMotionProps<'button'> {
    children: ReactNode;
    variant?: 'primary' | 'secondary' | 'success' | 'dark' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
    icon?: ReactNode;
    onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
    disabled?: boolean;
    className?: string;
}

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    icon,
    onClick,
    disabled = false,
    className = '',
    ...props
<<<<<<< HEAD:bringbite-customer/src/components/ui/component/Button.tsx
}: ButtonProps) => {
=======
}: any) => {
>>>>>>> ed4735328dd754c6e8c905d78cfe6e4b8f8005f2:bringbite-customer/src/shared/Button.tsx
    const baseStyles = 'font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
        primary: 'bg-[#FF8A00] text-white hover:bg-[#E67700] shadow-md hover:shadow-lg',
        secondary: 'bg-white text-[#FF8A00] border-2 border-[#FF8A00] hover:bg-[#FF8A00] hover:text-white',
        success: 'bg-[#00B14F] text-white hover:bg-[#009640] shadow-md hover:shadow-lg',
        dark: 'bg-[#1E1E1E] text-white hover:bg-[#2E2E2E] shadow-md',
        ghost: 'bg-transparent text-[#6B6B6B] hover:bg-gray-100',
    };

    const sizes = {
        sm: 'px-4 py-2 text-sm',
        md: 'px-6 py-3 text-base',
        lg: 'px-8 py-4 text-lg',
    };

    const widthClass = fullWidth ? 'w-full' : '';

    return (
        <motion.button
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
            onClick={onClick}
            disabled={disabled}
            {...props}
        >
            {icon && <span>{icon}</span>}
            {children}
        </motion.button>
    );
};

export default Button;
