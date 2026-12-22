import { readFile } from "node:fs/promises";

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const migrationUrl = new URL(
  "../../supabase/migrations/20261208153316_plataforma_ambiental.sql",
  import.meta.url,
);
const admin = "11111111-1111-4111-8111-111111111111";
const visitor = "22222222-2222-4222-8222-222222222222";
const media = "33333333-3333-4333-8333-333333333333";
let db: PGlite;
beforeAll(async () => {
  db = await PGlite.create();
  await db.exec(`
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  grant usage on schema auth to authenticated, anon;
  create schema storage;
  create table storage.buckets (id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(),bucket_id text,name text);
  alter table storage.objects enable row level security;
  grant usage on schema storage to authenticated,anon;
  grant select,insert,update,delete on storage.objects to authenticated;
  grant select on storage.objects to anon;
 `);
  try {
    await db.exec(await readFile(migrationUrl, "utf8"));
  } catch (error) {
    const position = Number((error as { position?: string }).position);
    if (position) {
      const sql = await readFile(migrationUrl, "utf8");
      throw new Error(
        "Falha na migration, linha " +
          sql.slice(0, position).split("\n").length,
        { cause: error },
      );
    }
    throw error;
  }
  await db.exec(`insert into auth.users values ('${admin}'),('${visitor}');insert into roles values ('${admin}','admin');
  insert into posts(slug,title,summary,body,status,published_at) values
  ('artigo-publico','Artigo público','Resumo','<p>Texto</p>','published',now()),
  ('artigo-futuro','Artigo futuro','Resumo','<p>Texto</p>','published',now()+interval '1 day');
  update posts set cover_url='/media/${media}',cover_alt='Imagem de teste' where slug='rascunho-car';
  insert into comments(post_id,name,message,status,consent_at)
   select id,'Pessoa teste','Comentário pendente','pending',now() from posts where slug='artigo-publico';
  insert into comments(post_id,name,message,status,consent_at)
   select id,'Pessoa teste','Comentário aprovado','approved',now() from posts where slug='artigo-publico';`);
});
afterAll(async () => {
  await db?.close();
});
async function access(
  role: "anon" | "authenticated" | "service_role",
  statement: string,
  user = "",
) {
  return db.transaction(async (trx) => {
    await trx.exec("set local role " + role);
    if (user)
      await trx.query("select set_config('request.jwt.claim.sub',$1,true)", [
        user,
      ]);
    const result = await trx.query(statement);
    return result.rows;
  });
}

describe("migrations e permissões PostgreSQL", () => {
  it("semeia dez serviços públicos e oculta rascunhos e publicações futuras", async () => {
    expect(
      await access("anon", "select count(*)::int as count from services"),
    ).toEqual([{ count: 10 }]);
    expect(await access("anon", "select slug from posts")).toEqual([
      { slug: "artigo-publico" },
    ]);
  });
  it("limita a dados públicos os comentários anônimos e aplica a moderação", async () => {
    expect(await access("anon", "select message from comments")).toEqual([
      { message: "Comentário aprovado" },
    ]);
    await expect(
      access("anon", "select consent_at from comments"),
    ).rejects.toThrow(/permission denied/);
    await expect(
      access("anon", "select * from quote_requests"),
    ).rejects.toThrow(/permission denied/);
  });
  it("autoriza escrita editorial apenas com vínculo de administradora e gera auditoria", async () => {
    expect(
      await access("authenticated", "select * from posts", visitor),
    ).toEqual([]);
    await expect(
      access(
        "authenticated",
        "insert into posts(slug,title,summary) values ('sem-permissao','Teste','Resumo')",
        visitor,
      ),
    ).rejects.toThrow(/row-level security/);
    expect(
      await access(
        "authenticated",
        "insert into posts(slug,title,summary) values ('teste-admin','Teste','Resumo') returning slug",
        admin,
      ),
    ).toEqual([{ slug: "teste-admin" }]);
    expect(
      await access(
        "authenticated",
        "select entity,operation from audit_logs",
        admin,
      ),
    ).toEqual([{ entity: "posts", operation: "INSERT" }]);
    expect(
      await access("anon", "select slug from posts where slug='teste-admin'"),
    ).toEqual([]);
    await access(
      "authenticated",
      "update posts set status='published',published_at=now() where slug='teste-admin'",
      admin,
    );
    expect(
      await access("anon", "select slug from posts where slug='teste-admin'"),
    ).toEqual([{ slug: "teste-admin" }]);
  });
  it("protege mídia associada a rascunhos até a publicação", async () => {
    expect(
      await access("anon", `select media_is_public('${media}') as visible`),
    ).toEqual([{ visible: false }]);
    await access(
      "authenticated",
      "update posts set status='published',published_at=now() where slug='rascunho-car'",
      admin,
    );
    expect(
      await access("anon", `select media_is_public('${media}') as visible`),
    ).toEqual([{ visible: true }]);
    expect(await access("anon", "select * from storage.objects")).toEqual([]);
  });
  it("registra orçamentos e os mantém privados após reabrir o banco", async () => {
    await access(
      "service_role",
      "insert into quote_requests (name,email,phone,city,state,service_slug,description,consent_at) values ('Pessoa teste','equipe@example.com','11999999999','São Paulo','SP','prad','Solicitação de teste',now())",
    );
    const backup = await db.dumpDataDir("none");
    await db.close();
    db = await PGlite.create({ loadDataDir: backup });
    expect(
      await access(
        "authenticated",
        "select status,service_slug from quote_requests",
        admin,
      ),
    ).toEqual([{ status: "novo", service_slug: "prad" }]);
    expect(
      await access("authenticated", "select id from quote_requests", visitor),
    ).toEqual([]);
  });
  it("aplica limite transacional e mantém a função fora do acesso público", async () => {
    const statement =
      "select take_submission_slot(repeat('a',64),'quote') as accepted";
    await expect(access("anon", statement)).rejects.toThrow(
      /permission denied/,
    );
    for (let attempt = 1; attempt <= 7; attempt++)
      expect(await access("service_role", statement)).toEqual([
        { accepted: attempt <= 5 },
      ]);
  });
});
