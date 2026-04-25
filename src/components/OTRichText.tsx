import { useEffect, useMemo, useRef, useState } from "react";
import JoditEditor from "jodit-react";

interface OTRichTextProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
}

const OTRichText = ({ value = "", onChange, label }: OTRichTextProps) => {
  const [isClient, setIsClient] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);
  const config = useMemo(
    () => ({
      placeholder: "",
      readonly: false,
      minHeight: 200,
      toolbarAdaptive: false,
      buttons: [
        "source",
        "|",
        "bold",
        "italic",
        "underline",
        "strikethrough",
        "eraser",
        "|",
        "font",
        "fontsize",
        "brush",
        "paragraph",
        "|",
        "image",
        "table",
        "link",
        "align",
        "undo",
        "redo",
        "|",
        "hr",
        "ol",
        "ul",
        "outdent",
        "indent",
        "|",
        "fullsize",
        "selectall",
        "print",
        "|",
        "dots",
      ],
      removeButtons: ["brush", "file", "video"], // Remove premium features
    }),
    []
  );

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleChange = (newContent: string) => {
    if (onChange) {
      onChange(newContent);
    }
  };

  if (!isClient) {
    return null;
  }

  return (
    <>
      {label ? (
        <div style={{ paddingBottom: 5 }}>
          <label
            style={{
              fontSize: 14.5,
              fontWeight: 450,
              color: "rgb(0,0,0,.4)",
            }}
          >
            {label}
          </label>
        </div>
      ) : null}
      <JoditEditor
        ref={editorRef}
        value={value}
        onBlur={handleChange}
        config={config}
      />
    </>
  );
};

export default OTRichText;
