"use client";

import { useEffect , useState } from "react";


export function useTrimmed(src : string) {
    const [t , setT] = useState<{ url : string , w : number , h : number} | null>(null);

    useEffect(() => {
        let dead = false;
        const img = new Image();
        img.onload = () => {
            const c = document.createElement("canvas");
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const g = c.getContext("2d")!;
            g.drawImage(img , 0 , 0);
            const { data , width , height } = g.getImageData(0,0,c.width , c.height);
            let x0 = width;
            let y0 = height;
            let x1 = -1;
            let y1 = -1;

            for ( let y = 0 ; y < height ; y++)
                for(let x = 0 ; x < width ; x++)
                    if (data[(y * width + x) * 4 + 3] > 60) {
                        if(x < x0) x0 = x;
                        if(x > x1) x1 = x;
                        if(y < y0) y0 = y;
                        if(y > y1) y1 = y;
                    }
            if(dead) return;

            if(x1 < 0) {
                setT({
                    url : src,
                    w : width,
                    h : height,
                });
                return;
            }

            const w = x1 - x0 + 1;
            const h = y1 - y0 + 1;
            const canvas =document.createElement("canvas");
            canvas.width = w , canvas.height = h;
            canvas.getContext("2d")!.drawImage(c, x0, y0, w, h, 0, 0, w, h);
            setT({ url : canvas.toDataURL("image/png") , w , h});

        } ;

        img.src = src;
        return () => {
            dead = true;
        };
    },[src]);
    return t;
}