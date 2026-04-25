import { useState, useEffect } from 'react';
import type { InitialConfigType } from '@lexical/react/LexicalComposer';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $createParagraphNode, $createTextNode, $getRoot } from 'lexical';
import {
  FORMAT_TEXT_COMMAND,
  UNDO_COMMAND,
  REDO_COMMAND,
  INDENT_CONTENT_COMMAND,
  OUTDENT_CONTENT_COMMAND,
} from 'lexical';
import { $generateHtmlFromNodes } from '@lexical/html';
import { $generateNodesFromDOM } from '@lexical/html';
// Import additional plugins for toolbar features
import { ListNode, ListItemNode } from '@lexical/list';
import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND } from '@lexical/list';
import { LinkNode } from '@lexical/link';
import { TOGGLE_LINK_COMMAND } from '@lexical/link';
import { TRANSFORMERS } from '@lexical/markdown';
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin';
// Import additional nodes needed for markdown
import { HeadingNode } from '@lexical/rich-text';
import { QuoteNode } from '@lexical/rich-text';
import { CodeNode } from '@lexical/code';
import './LexicalEditor.css';

// Create a simple error boundary component
const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const [hasError] = useState(false);

  if (hasError) {
    return <div>Something went wrong.</div>;
  }

  return <>{children}</>;
};

// Plugin to handle initial content
const InitialValuePlugin = ({ initialValue }: { initialValue?: string }) => {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    if (initialValue) {
      try {
        editor.update(() => {
          const parser = new DOMParser();
          const dom = parser.parseFromString(initialValue, 'text/html');
          const nodes = $generateNodesFromDOM(editor, dom);
          
          const root = $getRoot();
          root.clear();
          root.append(...nodes);
        });
      } catch (error) {
        console.error('Error setting initial value:', error);
      }
    }
  }, [editor, initialValue]);

  return null;
};

// Plugin to handle converting editor state to HTML on change
const HtmlOnChangePlugin = ({ onChange }: { onChange?: (html: string) => void }) => {
  const [editor] = useLexicalComposerContext();

  const handleChange = () => {
    try {
      const htmlString = editor.getEditorState().read(() => {
        return $generateHtmlFromNodes(editor, null);
      });
      
      if (onChange) {
        onChange(htmlString);
      }
    } catch (error) {
      console.error('Error converting to HTML:', error);
    }
  };

  return <div onClick={handleChange} />;
};

// Define the toolbar plugin with more features
const ToolbarPlugin = () => {
  const [editor] = useLexicalComposerContext();
  const [linkUrl, setLinkUrl] = useState('');

  const formatBold = () => {
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold');
  };

  const formatItalic = () => {
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic');
  };

  const formatUnderline = () => {
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline');
  };

  const formatStrikethrough = () => {
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough');
  };

  const insertUnorderedList = () => {
    editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
  };

  const insertOrderedList = () => {
    editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
  };

  const indent = () => {
    editor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined);
  };

  const outdent = () => {
    editor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined);
  };

  const handleLink = () => {
    editor.dispatchCommand(TOGGLE_LINK_COMMAND, linkUrl || null);
  };

  const undo = () => {
    editor.dispatchCommand(UNDO_COMMAND, undefined);
  };

  const redo = () => {
    editor.dispatchCommand(REDO_COMMAND, undefined);
  };

  return (
    <div className="toolbar">
      <button onClick={undo} className="toolbar-item" title="Undo">
        <i className="format undo">⟲</i>
      </button>
      <button onClick={redo} className="toolbar-item" title="Redo">
        <i className="format redo">⟳</i>
      </button>
      <div className="divider"></div>
      <button onClick={formatBold} className="toolbar-item" title="Bold">
        <i className="format bold">B</i>
      </button>
      <button onClick={formatItalic} className="toolbar-item" title="Italic">
        <i className="format italic">I</i>
      </button>
      <button onClick={formatUnderline} className="toolbar-item" title="Underline">
        <i className="format underline">U</i>
      </button>
      <button onClick={formatStrikethrough} className="toolbar-item" title="Strikethrough">
        <i className="format strikethrough">S</i>
      </button>
      <div className="divider"></div>
      <button onClick={insertUnorderedList} className="toolbar-item" title="Bullet List">
        <i className="format list-ul">•</i>
      </button>
      <button onClick={insertOrderedList} className="toolbar-item" title="Numbered List">
        <i className="format list-ol">1.</i>
      </button>
      <div className="divider"></div>
      <button onClick={outdent} className="toolbar-item" title="Outdent">
        <i className="format outdent">⇤</i>
      </button>
      <button onClick={indent} className="toolbar-item" title="Indent">
        <i className="format indent">⇥</i>
      </button>
      <div className="divider"></div>
      <input
        type="text"
        placeholder="Enter link URL"
        value={linkUrl}
        onChange={(e) => setLinkUrl(e.target.value)}
        className="link-input"
      />
      <button onClick={handleLink} className="toolbar-item" title="Add Link">
        <i className="format link">🔗</i>
      </button>
    </div>
  );
};

// Define the initial content plugin
const InitialContentPlugin = () => {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    editor.update(() => {
      const root = $getRoot();
      if (root.isEmpty()) {
        const paragraph = $createParagraphNode();
        paragraph.append($createTextNode(''));
        root.append(paragraph);
      }
    });
  }, [editor]);

  return null;
};

// Define the initial configuration for the Lexical editor
const initialConfig: InitialConfigType = {
  namespace: 'AdminEditor',
  onError: (error: Error) => {
    console.error(error);
  },
  nodes: [
    // Register additional nodes for lists and links
    ListNode,
    ListItemNode,
    LinkNode,
    // Register nodes needed for markdown
    HeadingNode,
    QuoteNode,
    CodeNode,
  ],
  theme: {
    ltr: 'ltr',
    rtl: 'rtl',
    placeholder: 'editor-placeholder',
    paragraph: 'editor-paragraph',
    quote: 'editor-quote',
    heading: {
      h1: 'editor-heading-h1',
      h2: 'editor-heading-h2',
      h3: 'editor-heading-h3',
      h4: 'editor-heading-h4',
      h5: 'editor-heading-h5',
    },
    list: {
      nested: {
        listitem: 'editor-nested-listitem',
      },
      ol: 'editor-list-ol',
      ul: 'editor-list-ul',
      listitem: 'editor-listitem',
    },
    link: 'editor-link',
    text: {
      bold: 'editor-text-bold',
      italic: 'editor-text-italic',
      underline: 'editor-text-underline',
      strikethrough: 'editor-text-strikethrough',
      underlineStrikethrough: 'editor-text-underlineStrikethrough',
    },
  },
};

// Define the main LexicalEditor component
const LexicalEditor = ({ onChange, initialValue }: { onChange?: (html: string) => void; initialValue?: string }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null;
  }

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="editor-container">
        <ToolbarPlugin />
        <div className="editor-inner">
          <RichTextPlugin
            contentEditable={<ContentEditable className="editor-input" />}
            placeholder={<div className="editor-placeholder">Enter some text...</div>}
            ErrorBoundary={ErrorBoundary}
          />
          <HtmlOnChangePlugin onChange={onChange} />
          <HistoryPlugin />
          <InitialContentPlugin />
          <InitialValuePlugin initialValue={initialValue} />
          <MarkdownShortcutPlugin transformers={TRANSFORMERS} />
        </div>
      </div>
    </LexicalComposer>
  );
};

export default LexicalEditor;