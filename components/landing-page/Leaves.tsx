const LEAVES = Array.from(
  { length: 7 },
  (_, i) => `/art/objects/leaves/leave%20${i + 1}.png`
);

const r = (i : number , s : number) => {
    const x = Math.sin( i * 127.1 + s * 311.7) * 43758.5453;
    return x- Math.floor(x);
};

const LEAF_KEYFRAMES_CSS = `
    @keyframes leaf-x { 
        from { 
            transform: translate3d(-15vw,0,0) 
        } 
        to { 
            transform: translate3d(115vw,14vh,0) 
        } 
    }
    @keyframes leaf-y {
        0%,100% { 
            transform: translateY(0) rotate(0deg) 
        } 25% { 
            transform: translateY(-6vh) 
            rotate(70deg) 
        } 50% { 
            transform: translateY(5vh) 
            rotate(160deg) 
        } 75% { 
            transform: translateY(-3vh) 
            rotate(250deg) 
        } 
    }
    @media (prefers-reduced-motion: reduce) { 
        .leaves > div,
        .leaves img {
            animation: none !important;
        }
    }
`;


export default function Leaves({ 
    count = 10,
    seed = 1,
} : {
    count?: number;
    seed?: number;
}) {
    return (
        <div aria-hidden className="leaves" style={{ position : "absolute" , inset : 0 , overflow : "hidden" , pointerEvents : "none" , zIndex: 1 }}>
            <style>{LEAF_KEYFRAMES_CSS}</style>
            {Array.from({ length : count } , (_, i) => {
                const dur = 18 + r(i , seed) * 16;
                const sway =  5 + r(i, seed + 7) * 5;
                

                return (
                    <div key={i} style={{ position : "absolute" , left : 0 , top : `${r(i, seed + 3) * 85}%` , animation : `leaf-x ${dur}s linear ${-r(i, seed + 9) * dur}s infinite` }}>
                        <img 
                            src={LEAVES[i % LEAVES.length]} 
                            alt="" 
                            loading="lazy"
                            decoding="async"
                            style={{ 
                                width : 22 + r(i,seed + 5) * 34 ,
                                display : "block" , 
                                animation : `leaf-y ${sway}s ease-in-out ${-r(i, seed + 2) * sway}s infinite` 
                            }} 
                        />
                    </div>
                );
            })}
        </div>
    );
}