"use client";
import { ActionForm, Field, MediaField, Options, value } from "./admin-fields";
import { RichEditor } from "./rich-editor";
import {
  deleteContent,
  deleteProjectImage,
  saveContent,
  saveProjectImage,
} from "@/lib/admin-actions";
import type { Section } from "@/lib/admin-model";
type Row = Record<string, unknown>;
const publication: [string, string][] = [
  ["draft", "Rascunho"],
  ["published", "Publicado"],
];
const iconOptions: [string, string][] = [
  ["clipboard", "Prancheta"],
  ["search", "Pesquisa"],
  ["shield", "Escudo"],
  ["sprout", "Muda"],
  ["file", "Documento"],
  ["flower", "Flor"],
  ["building", "Edifício"],
  ["tree", "Árvore"],
  ["mountain", "Montanha"],
  ["map", "Mapa"],
];
export function ContentForm({
  section,
  row,
  services = [],
}: {
  section: Section;
  row: Row;
  services?: [string, string][];
}) {
  const editorial = section === "artigos" || section === "portfolio",
    service = section === "servicos",
    gallery = section === "galeria";
  return (
    <ActionForm action={saveContent} label="Salvar conteúdo">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="id" value={value(row, "id")} />
      {!gallery && (
        <>
          <div className="form-grid">
            <Field row={row} name="title" label="Título" required max={180} />
            <Field
              row={row}
              name="slug"
              label="Endereço (slug)"
              required
              max={100}
            />
          </div>
          <Field
            row={row}
            name="summary"
            label="Resumo"
            area
            required
            max={service ? 500 : 360}
          />
        </>
      )}
      {editorial && (
        <>
          <MediaField
            name="cover_url"
            label="Imagem de capa"
            initial={value(row, "cover_url")}
          />
          <Field
            row={row}
            name="cover_alt"
            label="Texto alternativo da capa"
            max={220}
          />
          <RichEditor initial={value(row, "body")} />
        </>
      )}
      {section === "portfolio" && (
        <>
          <Options
            name="service_slug"
            label="Tipo de serviço"
            options={[["", "Selecione, se aplicável"], ...services]}
            selected={value(row, "service_slug")}
          />
          <div className="form-grid">
            <Field
              row={row}
              name="location"
              label="Localização (opcional)"
              max={180}
            />
            <Field
              row={row}
              name="project_date"
              label="Data (opcional)"
              type="date"
            />
          </div>
        </>
      )}
      {service && (
        <>
          <Options
            name="icon"
            label="Ícone"
            options={iconOptions}
            selected={value(row, "icon") || "file"}
          />
          <Field
            row={row}
            name="purpose"
            label="Finalidade"
            area
            required
            max={3000}
          />
          <Field
            row={row}
            name="audience"
            label="Público"
            area
            required
            max={1500}
          />
          <Field
            row={row}
            name="benefits"
            label="Benefícios (um por linha)"
            area
            required
            max={2500}
          />
        </>
      )}
      {gallery && (
        <>
          <MediaField
            name="image_url"
            label="Imagem"
            initial={value(row, "image_url")}
            required
          />
          <Field
            row={row}
            name="alt"
            label="Texto alternativo"
            required
            max={220}
          />
          <Field row={row} name="caption" label="Legenda" max={350} />
        </>
      )}
      {(service || gallery) && (
        <Field
          row={{ sort_order: 0, ...row }}
          name="sort_order"
          label="Ordem"
          type="number"
          min={0}
          max={10000}
          required
        />
      )}
      {!gallery && (
        <div className="form-grid">
          <Field
            row={row}
            name="seo_title"
            label="Título SEO (opcional)"
            max={100}
          />
          <Field
            row={row}
            name="seo_description"
            label="Descrição SEO (opcional)"
            max={220}
          />
        </div>
      )}
      <Options
        name="status"
        label="Publicação"
        options={publication}
        selected={value(row, "status") || "draft"}
      />
    </ActionForm>
  );
}
export function DeleteForm({ section, id }: { section: Section; id: string }) {
  return (
    <details className="admin-item">
      <summary>Excluir registro</summary>
      <ActionForm action={deleteContent} label="Excluir" confirm compact>
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="id" value={id} />
      </ActionForm>
    </details>
  );
}
export function ProjectImageForm({
  projectId,
  row = {},
}: {
  projectId: string;
  row?: Row;
}) {
  const id = value(row, "id");
  return (
    <div className="admin-item">
      <ActionForm
        action={saveProjectImage}
        label={id ? "Salvar imagem" : "Adicionar imagem"}
      >
        <input type="hidden" name="project_id" value={projectId} />
        <input type="hidden" name="id" value={id} />
        <MediaField
          name="image_url"
          label="Imagem"
          initial={value(row, "image_url")}
          required
        />
        <Field
          row={row}
          name="alt"
          label="Texto alternativo"
          required
          max={220}
        />
        <Field row={row} name="caption" label="Legenda" max={350} />
        <Field
          row={{ sort_order: 0, ...row }}
          name="sort_order"
          label="Ordem"
          type="number"
          min={0}
          max={10000}
        />
      </ActionForm>
      {id && (
        <details>
          <summary>Remover imagem</summary>
          <ActionForm
            action={deleteProjectImage}
            label="Remover"
            confirm
            compact
          >
            <input type="hidden" name="id" value={id} />
          </ActionForm>
        </details>
      )}
    </div>
  );
}
