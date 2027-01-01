import { motion, useReducedMotion, type Transition } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import UseAnimations from 'react-useanimations';
import mail from 'react-useanimations/lib/mail';



const FOLDER_SPRING: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 18,
};

const BACK = "M0 54Q0 34 20 34H142C153 34 158 31 165 23L172 14C179 4 185 0 196 0H280Q300 0 300 20V192Q300 212 280 212H20Q0 212 0 192Z";
const FRONT = "M0 20Q0 0 20 0H118C128 0 133 4 140 12L148 21C155 29 160 32 171 32H280Q300 32 300 52V148Q300 168 280 168H20Q0 168 0 148Z";


const CARDS = [
    { 
        bg: "linear-gradient(135deg,#3b1238,#c2415a 55%,#f4976c)", 
        rest: { 
            x:  -12, 
            y:  0, 
            rotate: -3 
        }, 
        hover: { 
            x: -42, 
            y:  -46, 
            rotate: -9 
        } 
    },
    { 
        bg: "linear-gradient(135deg,#0f2e3d,#2f7f8f 55%,#9fd3c7)", 
        rest: { 
            x:  4, 
            y: 8, 
            rotate: 1 
        }, 
        hover: { 
            x: 2, 
            y: -58, 
            rotate: 1 
        } 
    },

    { 
        bg: "linear-gradient(135deg,#4a1d12,#c4531f 55%,#f6b04e)", 
        rest: { 
            x: 12, 
            y: 18, 
            rotate: 3 
        }, 
        hover: { 
            x: 44, 
            y:  -34, 
            rotate: 9 
        } 
    },
];




export function EmptyStateFolder() {
    const reduce = useReducedMotion();
    const [createHovered, setCreateHovered] = useState(false);

    const transition = reduce ? { duration : 0} : FOLDER_SPRING;

    return (
        <motion.div 
                className="flex w-fit mx-auto flex-col items-center px-4 pb-16 pt-20" 
                initial="rest"
                animate="rest"
                whileHover="hover"
        >
            <div
                
                className="relative h-53 w-75 max-w-full select-none perspective-[900px]"
            >
                <div className="absolute inset-x-4 bottom-0 h-24 rounded-3xl  shadow-[0_24px_40px_-8px_rgba(90,40,10,0.35)] " />

                <svg className="absolute inset-0" width="300" height="212" aria-hidden>
                    <path d={BACK} fill="rgba(120,50,40,0.28)" stroke="none" />
                </svg>

                {CARDS.map((card , i) => (
                    <motion.div
                        key={i}
                        aria-hidden
                        variants={{
                            rest:card.rest,
                            hover: card.hover,
                        }}
                        transition={transition}
                        className="absolute left-10 top-7 h-40 w-55 rounded-xl shadow-lg"
                        style={{
                            background : card.bg
                        }}
                    />
                ))}

                <motion.div
                    variants={{
                        rest : {
                            rotateX : 0,
                        },
                        hover : {
                            rotateX : -24,
                        }
                    }}
                    transition={transition}
                    className="absolute bottom-0 left-0 h-42 w-75 origin-bottom"
                >
                    <div 
                        className="absolute inset-0 bg-linear-to-b from-white/25 to-white/5 backdrop-blur-md backdrop-saturate-150"
                        style={{
                            clipPath : `path("${FRONT}")`
                        }}
                    />

                    <svg className="absolute inset-0 overflow-visible" width="300" height="168" aria-hidden>
                        <path d={FRONT} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.25" />
                    </svg>

                    <div className="absolute bottom-5 left-6 text-white [text-shadow:0_1px_6px_rgba(40,10,5,0.55)]">
                        <span aria-hidden className="block text-3xl font-light leading-tight tracking-tight">
                            @_@
                        </span>

                        <div className="mt-2">
                            <p className="text-lg font-semibold tracking-tight">No invitations yet</p>
                            <p className="font-sans text-sm opacity-85">0 items</p>
                        </div>
                    </div>
                </motion.div>
                
            </div>

            <Link
                href="/create"
                className="mt-15 inline-flex min-h-14 w-56 items-center justify-center gap-2 whitespace-nowrap rounded-xl  bg-[#442D20] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#DECAA9] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fff3d6] "
                onPointerEnter={() => setCreateHovered(true)}
                onPointerLeave={() => setCreateHovered(false)}
            >
                <UseAnimations animation={mail} interaction="click-toggle" active={createHovered} size={24} />
                Create invitation
            </Link>

        </motion.div>
    )
}
 