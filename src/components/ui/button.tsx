import type {ComponentProps} from 'react';
import {Slot} from '@radix-ui/react-slot';
import {cva,type VariantProps} from 'class-variance-authority';
import {cn} from '@/lib/utils';

const buttonVariants=cva('button',{variants:{variant:{default:'dark',outline:'outline'}},defaultVariants:{variant:'default'}});
type ButtonProps=ComponentProps<'button'>&VariantProps<typeof buttonVariants>&{asChild?:boolean};

export function Button({className,variant,type='button',asChild=false,...props}:ButtonProps){
 const Component=asChild?Slot:'button';
 return <Component type={asChild?undefined:type} className={cn(buttonVariants({variant}),className)} {...props}/>;
}

