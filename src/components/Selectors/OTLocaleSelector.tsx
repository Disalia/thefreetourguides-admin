import { useEffect, useState } from "react";
import { getLocales } from "../../providers/apis.providers";
import type { Locale } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTLocaleSelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
}) => {
    const [idiomas, setIdiomas] = useState<Locale[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                const locales = await getLocales();
                setIdiomas(locales);
                if (value === undefined && locales.length > 0) {
                    onChange(locales[0].LocaID);
                }
            } catch (error) {
                console.error("Error loading locales:", error);
            }
        }
        cargarData();
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : idiomas.length ? idiomas[0].LocaID : undefined} 
          onChange={onChange} 
          style={style}
          placeholder="Cargando..."
        >
            {idiomas.map(l => (
                <OTSelect.Option key={l.LocaID} value={l.LocaID}>{l.LocaName}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTLocaleSelector;