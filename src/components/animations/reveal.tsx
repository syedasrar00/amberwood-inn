'use client';
import {useRef} from 'react';
import {motion,useInView,useReducedMotion} from 'motion/react';
export function Reveal({children,delay=0,className='',immediate=false,variant='text'}:{children:React.ReactNode;delay?:number;className?:string;immediate?:boolean;variant?:'text'|'image'|'stagger'}) {
 const reduced=useReducedMotion();
 const container=useRef<HTMLDivElement>(null);
 const inView=useInView(container,{once:true,amount:.16});
 const active=inView&&!immediate&&!reduced;
 return <motion.div ref={container} className={className} initial={false}
  animate={active&&variant==='text'?{opacity:[.15,1],y:[24,0]}:undefined}
  transition={{duration:.62,delay,ease:[.2,.65,.3,1]}}
  data-scroll-reveal={active&&variant!=='text'?variant:undefined} data-enter={immediate?'true':undefined}>{children}</motion.div>;
}

