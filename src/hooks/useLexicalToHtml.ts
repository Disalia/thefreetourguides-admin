const useLexicalToHtml = () => {
  const convertToHtml = (): string => {
    // Note: This is a simplified implementation
    // In a real implementation, you would use $generateHtmlFromNodes
    // For now, we'll just return a placeholder
    return '<p>Content from Lexical editor</p>';
  };

  return { convertToHtml };
};

export default useLexicalToHtml;