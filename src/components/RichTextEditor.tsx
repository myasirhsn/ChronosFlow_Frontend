import React, { useMemo } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { cn } from '../lib/utils';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder,
  className
}) => {
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      ['link', 'clean']
    ],
  }), []);

  const formats = useMemo(() => [
    'header',
    'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list',
    'link'
  ], []);

  return (
    <div className={cn("rich-text-editor", className)}>
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="bg-surface-container-low rounded-xl overflow-hidden border border-outline-variant/20 focus-within:border-primary/50 transition-all"
      />
      <style>{`
        .rich-text-editor .ql-toolbar {
          border: none !important;
          border-bottom: 1px solid rgba(var(--outline-variant), 0.2) !important;
          background: rgba(var(--surface-container-high), 0.5);
        }
        .rich-text-editor .ql-container {
          border: none !important;
          min-height: 120px;
          font-family: inherit;
        }
        .rich-text-editor .ql-editor {
          font-size: 0.875rem;
          color: var(--on-surface);
        }
        .rich-text-editor .ql-editor.ql-blank::before {
          color: var(--outline);
          font-style: normal;
        }
        .rich-text-editor .ql-snow.ql-toolbar button:hover,
        .rich-text-editor .ql-snow.ql-toolbar button:focus,
        .rich-text-editor .ql-snow.ql-toolbar button.ql-active,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-label:hover,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-label.ql-active,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-item:hover,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-item.ql-active {
          color: var(--primary) !important;
        }
        .rich-text-editor .ql-snow.ql-toolbar button:hover .ql-stroke,
        .rich-text-editor .ql-snow.ql-toolbar button:focus .ql-stroke,
        .rich-text-editor .ql-snow.ql-toolbar button.ql-active .ql-stroke,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-label:hover .ql-stroke,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-stroke,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-item:hover .ql-stroke,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-item.ql-active .ql-stroke {
          stroke: var(--primary) !important;
        }
        .rich-text-editor .ql-snow.ql-toolbar button:hover .ql-fill,
        .rich-text-editor .ql-snow.ql-toolbar button:focus .ql-fill,
        .rich-text-editor .ql-snow.ql-toolbar button.ql-active .ql-fill,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-label:hover .ql-fill,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-fill,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-item:hover .ql-fill,
        .rich-text-editor .ql-snow.ql-toolbar .ql-picker-item.ql-active .ql-fill {
          fill: var(--primary) !important;
        }
      `}</style>
    </div>
  );
};
