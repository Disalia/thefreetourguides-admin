import { useEffect, useState } from "react";
import { getCategories } from "../../providers/apis.providers";
import type { Category } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTCategorySelector = ({ onChange, value, style }: {
  onChange: (value: number) => void;
  value?: number;
  style?: React.CSSProperties;
}) => {
    const [categories, setCategories] = useState<Category[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                const c = await getCategories();
                setCategories(c);
                if (value === undefined && c.length > 0) {
                    onChange(c[0].CateID);
                }
            } catch (error) {
                console.error("Error loading categories:", error);
            }
        }
        cargarData();
    }, [onChange, value]);

    return (
        <OTSelect
          value={value !== undefined ? value : categories.length ? categories[0].CateID : undefined}
          onChange={onChange}
          style={style}
          placeholder="Cargando..."
        >
            {categories.map(l => (
                <OTSelect.Option key={l.CateID} value={l.CateID}>{l.CateName}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTCategorySelector;