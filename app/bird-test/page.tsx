import Pigeon from "@/components/pigeon/Pigeon";
import { FLAP_CYCLE, frameSrc, PERCH_ID } from "@/src/lib/birdFrames";


export const metadata = { title : "Bird test" };
  
export default function BirdTest() {
    return (
        <main
            style={{
                background : "linear-gradient(#e7f1f2 0%, #fbf6ec 45%, #f6d9bf 100%)",
                color : "#2b2622",
                fontFamily: "system-ui , sans-serif",
            }}
        >
            <Pigeon />

            <section style={{ minHeight : "100vh" , padding: 32}}>
                <h1 style={{ fontSize : 28 , margin : 0}}>Bird Test</h1>
                <p style={{ maxWidth : 560 }}>
                    scroll the hell down bruhhh !
                    the asstes took my ass  to create !!!!!!!!!!
                </p>
                <div style={{ display : "flex" , gap : 10 , flexWrap : "wrap"}}>
                    {FLAP_CYCLE.map((n,i) => (
                        <figure key={i} style={{ margin : 0 , textAlign : "center" , fontSize: 12 }}>
                            <img src={frameSrc(n)} alt="" style={{ width : 80 , display : "block" }} />
                            step {i+1} · file {n}
                        </figure>
                    ))}
                </div>
            </section>

            <section style={{ height : "350vh" }} />

            <footer style={{ height : "100vh" , position : "relative" }} >
                <div
                    style={{ 
                        position: "absolute", 
                        right: "12%", 
                        bottom: "0", 
                        width: 180, 
                    }}
                >
                    <img
                        src="/art/objects/post-box/mail-box.webp"
                        alt=""
                        style={{ display: "block", width: "100%", height: "auto" }}
                    />
                    <div
                        id={PERCH_ID}
                        style={{ position : "absolute" , left : "65%" , top : "24%", height : 1 , width : 1 }}
                    />
                </div>
            </footer>
        </main>
    )
}