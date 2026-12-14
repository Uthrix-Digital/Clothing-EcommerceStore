'use client';

import { useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Code,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  PilcrowLeft,
  PilcrowRight,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// Rich text field for admin forms. Produces HTML limited to what
// lib/rich-text.ts keeps (headings 2-4, marks, links, lists, quotes, rules).
// Every block gets dir="auto", so a right-to-left line aligns itself; the
// pilcrow buttons force a direction on the current block.
type Props = {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

const BLOCKS = [
  { value: 'p', label: 'Normal text' },
  { value: '2', label: 'Heading' },
  { value: '3', label: 'Subheading' },
  { value: '4', label: 'Small heading' },
] as const;

export default function RichTextEditor({
  id,
  value,
  onChange,
  onBlur,
  placeholder,
  ...aria
}: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          protocols: ['mailto', 'tel'],
        },
      }),
    ],
    content: value,
    textDirection: 'auto',
    immediatelyRender: false,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        role: 'textbox',
        'aria-multiline': 'true',
        ...(aria['aria-invalid'] ? { 'aria-invalid': 'true' } : {}),
        ...(aria['aria-describedby']
          ? { 'aria-describedby': aria['aria-describedby'] }
          : {}),
        ...(placeholder ? { 'aria-placeholder': placeholder } : {}),
        class:
          'rich-text min-h-[220px] px-4 py-3 text-sm focus-visible:outline-none',
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
    onBlur: () => onBlur?.(),
  });

  return (
    <div
      className={cn(
        'overflow-hidden rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring',
        aria['aria-invalid'] && 'border-destructive'
      )}
    >
      {editor ? (
        <Toolbar editor={editor} />
      ) : (
        <div className='h-11 border-b bg-muted/40' />
      )}
      <div className='relative'>
        {editor?.isEmpty && placeholder && (
          <p className='pointer-events-none absolute left-4 top-3 text-sm text-muted-foreground'>
            {placeholder}
          </p>
        )}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [href, setHref] = useState('');

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive('heading', { level: 2 })
        ? '2'
        : e.isActive('heading', { level: 3 })
          ? '3'
          : e.isActive('heading', { level: 4 })
            ? '4'
            : 'p',
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      strike: e.isActive('strike'),
      code: e.isActive('code'),
      link: e.isActive('link'),
      bulletList: e.isActive('bulletList'),
      orderedList: e.isActive('orderedList'),
      blockquote: e.isActive('blockquote'),
      rtl: e.isActive({ dir: 'rtl' }),
      ltr: e.isActive({ dir: 'ltr' }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const setBlock = (v: string) => {
    const chain = editor.chain().focus();
    if (v === 'p') chain.setParagraph().run();
    else chain.setHeading({ level: Number(v) as 2 | 3 | 4 }).run();
  };

  const openLink = () => {
    setHref(editor.getAttributes('link').href ?? '');
    setLinkOpen(true);
  };

  const applyLink = () => {
    const url = href.trim();
    const chain = editor.chain().focus().extendMarkRange('link');
    if (!url) chain.unsetLink().run();
    else if (editor.state.selection.empty && !editor.isActive('link')) {
      // Nothing selected: insert the address itself as the link text
      chain
        .insertContent({
          type: 'text',
          text: url,
          marks: [{ type: 'link', attrs: { href: url } }],
        })
        .unsetMark('link')
        .insertContent(' ')
        .run();
    } else chain.setLink({ href: url }).run();
    setLinkOpen(false);
  };

  const toggleDir = (dir: 'ltr' | 'rtl') => {
    const active = dir === 'rtl' ? state.rtl : state.ltr;
    editor
      .chain()
      .focus()
      .setTextDirection(active ? 'auto' : dir)
      .run();
  };

  return (
    <div className='border-b bg-muted/40'>
      <div
        role='toolbar'
        aria-label='Formatting'
        className='flex flex-wrap items-center gap-0.5 px-2 py-1.5'
      >
        <select
          aria-label='Text style'
          value={state.block}
          onChange={(e) => setBlock(e.target.value)}
          className='mr-1 h-8 rounded-md border border-input bg-background px-2 text-sm'
        >
          {BLOCKS.map((b) => (
            <option key={b.value} value={b.value}>
              {b.label}
            </option>
          ))}
        </select>
        <Divider />
        <ToolButton
          label='Bold'
          active={state.bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold />
        </ToolButton>
        <ToolButton
          label='Italic'
          active={state.italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic />
        </ToolButton>
        <ToolButton
          label='Underline'
          active={state.underline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline />
        </ToolButton>
        <ToolButton
          label='Strikethrough'
          active={state.strike}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough />
        </ToolButton>
        <ToolButton
          label='Code'
          active={state.code}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code />
        </ToolButton>
        <Divider />
        <ToolButton
          label='Link'
          active={state.link || linkOpen}
          onClick={openLink}
        >
          <Link2 />
        </ToolButton>
        <Divider />
        <ToolButton
          label='Bulleted list'
          active={state.bulletList}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List />
        </ToolButton>
        <ToolButton
          label='Numbered list'
          active={state.orderedList}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered />
        </ToolButton>
        <ToolButton
          label='Quote'
          active={state.blockquote}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote />
        </ToolButton>
        <ToolButton
          label='Divider line'
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus />
        </ToolButton>
        <Divider />
        <ToolButton
          label='Left to right'
          active={state.ltr}
          onClick={() => toggleDir('ltr')}
        >
          <PilcrowRight />
        </ToolButton>
        <ToolButton
          label='Right to left'
          active={state.rtl}
          onClick={() => toggleDir('rtl')}
        >
          <PilcrowLeft />
        </ToolButton>
        <div className='ml-auto flex gap-0.5'>
          <ToolButton
            label='Undo'
            disabled={!state.canUndo}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 />
          </ToolButton>
          <ToolButton
            label='Redo'
            disabled={!state.canRedo}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 />
          </ToolButton>
        </div>
      </div>

      {linkOpen && (
        <div className='flex flex-wrap items-center gap-2 border-t px-2 py-2'>
          <input
            type='url'
            autoFocus
            aria-label='Link address'
            placeholder='https://… or mailto:…'
            value={href}
            onChange={(e) => setHref(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyLink();
              }
              if (e.key === 'Escape') setLinkOpen(false);
            }}
            className='h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm'
          />
          <button
            type='button'
            onClick={applyLink}
            className='h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground'
          >
            {href.trim() ? 'Apply' : 'Remove link'}
          </button>
          <button
            type='button'
            onClick={() => setLinkOpen(false)}
            className='h-8 rounded-md px-3 text-sm text-muted-foreground hover:text-foreground'
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type='button'
      title={label}
      aria-label={label}
      aria-pressed={active ?? undefined}
      disabled={disabled}
      // Keep the selection in the editor while clicking the toolbar
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        'flex-center size-8 rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4',
        active && 'bg-background text-foreground shadow-sm'
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden='true' className='mx-1 h-5 w-px bg-border' />;
}
