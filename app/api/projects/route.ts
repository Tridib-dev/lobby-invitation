import { NextResponse } from "next/server";
import { sql } from "@/src/server/db";
import { CreateSchema } from "@/src/server/projectSchema"; 
import { newId , hashPassword } from "@/src/server/secrets";


export async function POST(req:Request) {
    let body : unknown;
    try{
        body = await req.json();
    } catch {
        return NextResponse.json({ error : "Invalid JSON" }, {status : 400});
    }
    const parsed = CreateSchema.safeParse(body);
    if(!parsed.success) {
            const issue = parsed.error.issues[0];
            return NextResponse.json({ error: `${issue?.path.join(".") || "body"}: ${issue?.message ?? "Invalid input"}` }, { status: 400 });
    }
    const d = parsed.data;
    const viewHash = d.visibility ==="private" ? await hashPassword(d.password!) : null;
    const manageHash = d.manageAccess === "password" ? await hashPassword(d.managePassword!) : null;
    for (let attempt = 0 ; attempt < 3 ; attempt++) {
        const id = newId();
        try{
            await sql`
                insert into projects (id, title, location, host_name, message, starts_at, design, visibility, password_hash, manage_access, manage_password_hash)
                values (${id}, ${d.title}, ${d.location}, ${d.hostName}, ${d.message}, ${d.startsAt}, ${JSON.stringify(d.design)}::jsonb, ${d.visibility}, ${viewHash}, ${d.manageAccess}, ${manageHash})`;

            return NextResponse.json ( { id },{status : 201});
        } catch(e) {
            if((e as { code?: string }).code !== "23505"){
                console.error(e);
                return NextResponse.json({error : "Couldn't be saved"} , { status : 500 });
            }
        }
    }
    return NextResponse.json({error : "Could not create id , try again !"} , { status : 500 });
}


export async function GET(req : Request) {

    const url = new URL(req.url);
    if(url.searchParams.has("ids")){
        const ids = (url.searchParams.get("ids") ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter((s) => /^[A-Za-z0-9_-]{6,12}$/.test(s))
            .slice(0,50);

        if (ids.length === 0) return NextResponse.json({ ids : [] });
        const rows = await sql`select id from projects where id = any(${ids})`;
        return NextResponse.json(
            { ids : rows.map((r) => r.id) },
            { headers : { "Cache-Control" : "no-store" } },
        );
    }

    const pageSize = 8;
    const pageValue = Number(url.searchParams.get("page") ?? "1");
    const page = Number.isInteger(pageValue) && pageValue > 0
        ? Math.min(pageValue, 1_000_000)
        : 1;
    const visibility = url.searchParams.get("visibility") ?? "all";
    const sort = url.searchParams.get("sort") ?? "newest";

    if (!(["all", "public", "private"] as const).includes(visibility as "all" | "public" | "private")) {
        return NextResponse.json({ error: "Invalid visibility filter" }, { status: 400 });
    }
    if (sort !== "newest" && sort !== "oldest") {
        return NextResponse.json({ error: "Invalid sort order" }, { status: 400 });
    }

    const q = (url.searchParams.get("q") ?? "").trim().slice(0,80);
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    const offset = (page - 1) * pageSize;

    const [rows, countRows] = await Promise.all([
        sql`
        select id, title, visibility, manage_access, created_at
        from projects
        where title ilike ${like}
          and (${visibility === "all"} or visibility = ${visibility})
        order by
          case when ${sort === "newest"} then created_at end desc,
          case when ${sort === "oldest"} then created_at end asc,
          id asc
        limit ${pageSize}
        offset ${offset}
        `,
        sql`
        select count(*)::int as total
        from projects
        where title ilike ${like}
          and (${visibility === "all"} or visibility = ${visibility})
        `,
    ]);
    return NextResponse.json(
        {
            items : rows.map((r) => ({
                id : r.id,
                title : r.title,
                visibility : r.visibility,
                manageAccess: r.manage_access,
                createdAt : r.created_at,
            })),
            total: Number(countRows[0]?.total ?? 0),
            page,
            pageSize,
        },
        { headers : { "cache-control" : "no-store" } },
    );
}
