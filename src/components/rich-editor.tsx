"use client";
import { useId, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import { ImageUploader } from "./admin-fields";
import { RichContent } from "./rich-content";
import { inspectDraft } from "@/lib/admin-actions";

export function RichEditor({ initial }: { initial: string }) {
  const id = useId();
  const [body, setBody] = useState(initial),
    [link, setLink] = useState(""),
    [video, setVideo] = useState(""),
    [alt, setAlt] = useState(""),
    [image, setImage] = useState(""),
    [message, setMessage] = useState(""),
    [preview, setPreview] = useState<{ html: string; minutes: number } | null>(
      null,
    );
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: { openOnClick: false },
      }),
      ImageExtension,
      Youtube.configure({ nocookie: true }),
    ],
    content: initial,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "copy",
        role: "textbox",
        "aria-labelledby": id,
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor }) => {
      setBody(editor.getHTML());
      setPreview(null);
    },
  });
  return (
    <fieldset>
      <legend className="field" id={id}>
        Conteúdo
      </legend>
      <input type="hidden" name="body" value={body} />
      <div className="editor-tools" aria-label="Formatação">
        <button
          type="button"
          aria-pressed={editor?.isActive("bold")}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          Negrito
        </button>
        <button
          type="button"
          aria-pressed={editor?.isActive("italic")}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          Itálico
        </button>
        <button
          type="button"
          aria-pressed={editor?.isActive("heading", { level: 2 })}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          Título
        </button>
        <button
          type="button"
          aria-pressed={editor?.isActive("heading", { level: 3 })}
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 3 }).run()
          }
        >
          Subtítulo
        </button>
        <button
          type="button"
          aria-pressed={editor?.isActive("bulletList")}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          Lista
        </button>
        <button
          type="button"
          aria-pressed={editor?.isActive("orderedList")}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          Lista numerada
        </button>
        <button
          type="button"
          onClick={() => editor?.chain().focus().unsetLink().run()}
        >
          Remover link
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              setPreview(await inspectDraft(body));
            } catch {
              setMessage("Não foi possível gerar a prévia.");
            }
          }}
        >
          Pré-visualizar alterações
        </button>
      </div>
      <EditorContent editor={editor} />
      <details className="admin-item">
        <summary>Inserir links, imagens ou vídeos</summary>
        <div className="admin-compact">
          <label className="field">
            Endereço do link
            <input
              type="url"
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder="https://"
            />
          </label>
          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              let url: URL;
              try {
                url = new URL(link);
              } catch {
                setMessage("Informe um endereço HTTPS válido.");
                return;
              }
              if (url.protocol !== "https:" || url.username || url.password) {
                setMessage("Informe um endereço HTTPS válido.");
                return;
              }
              if (editor?.state.selection.empty) {
                setMessage("Selecione no editor o texto do link.");
                return;
              }
              editor
                ?.chain()
                .focus()
                .extendMarkRange("link")
                .setLink({ href: url.href })
                .run();
              setLink("");
              setMessage("");
            }}
          >
            Inserir link
          </button>
        </div>
        <div className="admin-compact">
          <ImageUploader onUpload={setImage} />
          <label className="field">
            Endereço da imagem
            <input
              value={image}
              onChange={(event) => setImage(event.target.value)}
            />
          </label>
          <label className="field">
            Texto alternativo
            <input
              value={alt}
              onChange={(event) => setAlt(event.target.value)}
            />
          </label>
          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              if (
                !/^(?:\/media\/[\da-f-]{36}|https:\/\/[^\s]+)$/i.test(image) ||
                alt.trim().length < 2
              ) {
                setMessage("Informe a imagem e seu texto alternativo.");
                return;
              }
              editor
                ?.chain()
                .focus()
                .setImage({ src: image, alt: alt.trim() })
                .run();
              setImage("");
              setAlt("");
              setMessage("");
            }}
          >
            Inserir imagem
          </button>
        </div>
        <div className="admin-compact">
          <label className="field">
            Vídeo do YouTube
            <input
              type="url"
              value={video}
              onChange={(event) => setVideo(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </label>
          <button
            className="button button-outline"
            type="button"
            onClick={() => {
              let url: URL;
              try {
                url = new URL(video);
              } catch {
                setMessage("Informe um link válido do YouTube.");
                return;
              }
              const code =
                url.hostname === "youtu.be"
                  ? url.pathname.slice(1)
                  : ["www.youtube.com", "youtube.com"].includes(url.hostname)
                    ? url.searchParams.get("v")
                    : null;
              if (
                url.protocol !== "https:" ||
                !code ||
                !/^[-\w]{11}$/.test(code)
              ) {
                setMessage("Informe um link válido do YouTube.");
                return;
              }
              editor?.commands.setYoutubeVideo({
                src: "https://www.youtube.com/watch?v=" + code,
              });
              setVideo("");
              setMessage("");
            }}
          >
            Inserir vídeo
          </button>
        </div>
        {message && <p role="status">{message}</p>}
      </details>
      {preview && (
        <section className="admin-item" aria-label="Prévia">
          <h2>Prévia das alterações</h2>
          <p>{preview.minutes} min de leitura</p>
          <RichContent html={preview.html} />
        </section>
      )}
    </fieldset>
  );
}
