import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';

const useHtmlToLexical = () => {
  const [editor] = useLexicalComposerContext();

  const loadHtmlContent = (html: string) => {
    editor.update(() => {
      // Note: This is a simplified implementation
      // In a real implementation, you would use $generateNodesFromDOM
      // For now, we'll just log the HTML
      console.log('Loading HTML content:', html);
    });
  };

  return { loadHtmlContent };
};

export default useHtmlToLexical;