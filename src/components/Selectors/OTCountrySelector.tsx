import { useEffect, useState } from "react";
import { getCountries } from "../../providers/apis.providers";
import type { Country } from "../../types/api.types";
import OTSelect from "../common/OTSelect";

const OTCountrySelector = ({ onChange, value, style }: { 
  onChange: (value: number) => void; 
  value?: number; 
  style?: React.CSSProperties; 
}) => {
    const [paises, setPaises] = useState<Country[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            try {
                const countries = await getCountries();
                setPaises(countries);
                if (value === undefined && countries.length > 0) {
                    onChange(countries[0].CounID);
                }
            } catch (error) {
                console.error("Error loading countries:", error);
            }
        }
        cargarData();
    }, [onChange, value]);

    return (
        <OTSelect 
          value={value !== undefined ? value : paises.length ? paises[0].CounID : undefined} 
          onChange={onChange} 
          style={style}
          placeholder="Cargando..."
        >
            {paises.map(c => (
                <OTSelect.Option key={c.CounID} value={c.CounID}>{c.CounName}</OTSelect.Option>
            ))}
        </OTSelect>
    );
}

export default OTCountrySelector;